// Live smile: normal studio look below the scan line, simulated radiograph above it.
import * as THREE from './three.module.min.js';

const BONE = 1, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// Absorption per millimetre for each tissue. Negative values carve out the tissue around them.
const MU = { enamel: .15, dentin: -.104, root: .050, pulp: -.060, gum: .010, bone: .0112 };

const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export async function createSmile(canvas, onProgress) {
  const res = await fetch('/clinic-demo/model.json');
  if (!res.ok) throw new Error('model ' + res.status);
  const chunks = []; let got = 0; const reader = res.body.getReader();
  for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); got += value.length; onProgress?.(got); }
  const parts = JSON.parse(await new Blob(chunks).text());

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.autoClear = false;

  // ---------- studio: the reflections of a dental macro photo — two tall soft strips and a dim top panel ----------
  const room = new THREE.Scene(); room.background = new THREE.Color(0x030302);
  const box = (x, y, z, w, h, c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  box(-7.4, 2.2, 11, 1.7, 9.5, 0xfff9f0, 30); box(7.8, 1.8, 10.4, 1.4, 9, 0xfff7ee, 24); box(0, 9.6, 9, 8.5, 3.6, 0xfffaf4, 5); box(-2.6, 5.4, 11.5, 3.6, 2.4, 0xfffaf4, 5.5); box(-12, 2, -2, 1.4, 11, 0xffe9d6, 5); box(12, 2, -2, 1.4, 11, 0xffe9d6, 6);
  const env = new THREE.PMREMGenerator(renderer).fromScene(room, 0, .1, 100, { size: 512 }).texture;
  const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = 1;

  // ---------- materials: light inside the tissue is precomputed (stored per vertex); the wet surface reflects live ----------
  const noise = `float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  // Noise with its exact slope, faded out when finer than a pixel, so reflections stay clean on every screen.
  const slope = `vec4 nd(vec3 x){vec3 i=floor(x),w=fract(x),u=w*w*w*(w*(w*6.-15.)+10.),du=30.*w*w*(w*(w-2.)+1.);
    float a=h3(i),b=h3(i+vec3(1,0,0)),c=h3(i+vec3(0,1,0)),d=h3(i+vec3(1,1,0)),e=h3(i+vec3(0,0,1)),f=h3(i+vec3(1,0,1)),g=h3(i+vec3(0,1,1)),h=h3(i+vec3(1,1,1));
    float k1=b-a,k2=c-a,k3=e-a,k4=a-b-c+d,k5=a-c-e+g,k6=a-b-e+f,k7=-a+b+c-d+e-f-g+h;
    return vec4(a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z,du*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y));}
    vec3 lay(vec3 q,float amp,float px){float f=max(q.x,max(q.y,q.z));return nd(vP*q).yzw*q*amp*(1.-smoothstep(.22,.75,px*f));}
    vec3 pits(vec3 q,float amp,float px){vec4 n=nd(vP*q);float v=n.x*2.-1.;return -sign(v)*2.*n.yzw*q*amp*(1.-exp(-v*v*40.))*(1.-smoothstep(.22,.75,px*q.x));}`;
  const live = { scanY: { value: 99 }, scanI: { value: 0 }, lamp: { value: new THREE.Vector3() }, sel: { value: -9 }, pick: { value: 0 } };
  const tissue = (o, relief, extra) => {
    const m = new THREE.MeshPhysicalMaterial({ color: 0x000000, vertexColors: true, metalness: 0, ...o });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, live);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aid;varying float vId;varying vec3 vP,vO;varying vec2 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;vO=normal;vId=aid;vW=(modelMatrix*vec4(position,1.)).xy;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP,vO;varying vec2 vW;varying float vId;uniform vec3 lamp;uniform float sel,pick;uniform float scanY,scanI;uniform mat3 normalMatrix;float relief,deep;' + noise + slope)
        .replace('#include <color_fragment>', 'deep=1.-.86*smoothstep(-8.,19.,-vP.z);{vec2 q=vW-lamp.xy;pool=exp(-dot(q,q)/190.);}same=step(abs(vId-sel),.5);' + extra.color)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=roughness;' + extra.rough)
        .replace('#include <clearcoat_normal_fragment_begin>', '')
        .replace('#include <normal_fragment_maps>', `
          { float px=length(fwidth(vP)); vec3 g=${relief}, n0=normalize(vO); g-=dot(g,n0)*n0; normal=normalize(normalMatrix*normalize(n0-g)); }
          #ifdef USE_CLEARCOAT
          vec3 clearcoatNormal=normal;
          #endif`)
        .replace('#include <aomap_fragment>', `{ float w=wet*deep*deep*mix(1.,.30+1.35*pool,lamp.z)*mix(1.,mix(.30,1.25,same),pick); reflectedLight.indirectSpecular*=w; clearcoatSpecularIndirect*=w; }`)
        .replace('#include <opaque_fragment>', `
          { vec3 lit=vColor.rgb*vColor.rgb*SCALE; lit*=tone*mix(1.,.40+1.08*pool,lamp.z)*mix(1.,mix(.26,1.16,same),pick); lit+=lit*vec3(1.6,1.05,.6)*scanI*exp(-abs(scanY-vW.y)*.32); outgoingLight+=lit; }
          diffuseColor.a=fade;
          #include <opaque_fragment>`);
      s.fragmentShader = s.fragmentShader.replace('float relief,deep;', 'float relief,deep,wet,fade,pool,same;vec3 tone;').replaceAll('SCALE', parts.s.toFixed(3));
    };
    return m;
  };
  const enamel = tissue({ roughness: .2, ior: 1.6, clearcoat: .55, clearcoatRoughness: .07 },
    'lay(vec3(3.6,.42,3.6),.032,px)+lay(vec3(8.5,.9,8.5),.007,px)+lay(vec3(.7,6.5,.7),.0065,px)+lay(vec3(.95),.075,px)+lay(vec3(12.),.0022,px)',
    { color: 'wet=vColor.a;fade=1.;{float a=n3(vP*vec3(2.3,.7,2.3)),b=n3(vP*3.7);tone=vec3(1.34,1.29,1.24)*(1.+vec3(.05,.045,.03)*(a-.5)*2.+.035*(b-.5));}', rough: 'roughnessFactor+=(n3(vP*vec3(2.1,.9,2.1))-.5)*.14;' });
  const gum = tissue({ roughness: .36, ior: 1.42, clearcoat: .8, clearcoatRoughness: .17, transparent: true },
    'lay(vec3(.55),.20,px)+pits(vec3(1.9),.029,px)+lay(vec3(4.2),.026,px)+lay(vec3(9.),.0065,px)',
    { color: 'fade=smoothstep(.06,1.,vColor.a+(n3(vP*.42)-.5)*.26*vColor.a*(1.-vColor.a)*4.);fade*=smoothstep(.10,.55,deep);wet=.72*smoothstep(.25,.95,vColor.a);{float a=n3(vP*1.7),b=n3(vP*vec3(4.5,2.2,4.5));tone=vec3(1.12,1.10,1.12)*(1.+vec3(.05,.12,.11)*(a-.5)*2.+vec3(.03,.07,.07)*(b-.5)*2.)*mix(.30,1.,smoothstep(.2,.95,vColor.a));}', rough: 'roughnessFactor+=(n3(vP*1.3)-.5)*.16;' });

  // Each surface adds or subtracts its distance to the eye, so what is left is the thickness the ray crossed.
  const ray = (mu, bone) => new THREE.ShaderMaterial({
    uniforms: { mu: { value: mu }, D0: { value: 230 } }, side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: 'varying vec3 v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);v=p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader: `uniform float mu,D0;varying vec3 v;void main(){float d=(length(v)-D0)*(gl_FrontFacing?-1.:1.);gl_FragColor=vec4(${bone ? '0.,d,0.,0.' : 'd*mu,0.,0.,0.'});}`
  });

  const surf = [], touch = [], solid = new THREE.Group(), inner = new THREE.Group();
  const jaws = { u: [new THREE.Group(), new THREE.Group()], l: [new THREE.Group(), new THREE.Group()] };
  for (const k of ['u', 'l']) { solid.add(jaws[k][0]); inner.add(jaws[k][1]); }
  // Teeth and gums are stored as rings; the triangles follow from the ring counts.
  const joined = {};
  for (const p of parts.g) (joined[p.j + p.k] ||= []).push(p);
  for (const [key, list] of Object.entries(joined)) {
    const nv = list.reduce((a, p) => a + p.m * p.n + 2, 0), nt = list.reduce((a, p) => a + (p.m - 1) * p.n * 6 + p.n * 6, 0), v = new Float32Array(nv * 3), c = new Uint8Array(nv * 4), ix = new Uint32Array(nt); let o = 0, k = 0;
    const ids = new Float32Array(nv), ends = []; let nth = key === 'le' ? 14 : 0;
    for (const p of list) {
      const q = new Int16Array(bytes(p.p).buffer), n = q.length / 3, tri = (a, b, d) => { ix[k++] = o + a; ix[k++] = o + (p.f ? d : b); ix[k++] = o + (p.f ? b : d); };
      for (let i = 0; i < n; i++) { v[(o + i) * 3] = q[i * 3] / 700; v[(o + i) * 3 + 1] = q[i * 3 + 2] / 700; v[(o + i) * 3 + 2] = -q[i * 3 + 1] / 700; }
      c.set(bytes(p.c), o * 4);
      for (let i = 0; i < p.m - 1; i++) for (let j = 0; j < p.n; j++) { const j2 = (j + 1) % p.n, a = i * p.n + j, b = (i + 1) * p.n + j, d = (i + 1) * p.n + j2, e = i * p.n + j2; tri(a, b, d); tri(a, d, e); }
      const A = p.m * p.n, z = (p.m - 1) * p.n; for (let j = 0; j < p.n; j++) { const j2 = (j + 1) % p.n; tri(j, j2, A); tri(z + j2, z + j, A + 1); }
      ids.fill(p.k === 'e' ? nth : -1, o, o + n); ends.push([k / 3, nth++]); o += n;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(v, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 4, true)); g.setAttribute('aid', new THREE.BufferAttribute(ids, 1)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, key[1] === 'e' ? enamel : gum); m.frustumCulled = false; m.renderOrder = key[1] === 'e' ? 0 : 1; jaws[key[0]][0].add(m); surf.push({ g, gum: key[1] === 'g' }); if (key[1] === 'e') touch.push({ m, ends });
    if (key[1] === 'e') { const x = new THREE.Mesh(g, ray(MU.enamel, false)); x.frustumCulled = false; jaws[key[0]][1].add(x); }
  }
  for (const p of parts.x) {
    const g = new THREE.BufferGeometry(), q = new Int16Array(bytes(p.p).buffer), n = q.length / 3, v = new Float32Array(q.length);
    for (let i = 0; i < n; i++) { v[i * 3] = q[i * 3] / 700; v[i * 3 + 1] = q[i * 3 + 2] / 700; v[i * 3 + 2] = -q[i * 3 + 1] / 700; }
    g.setAttribute('position', new THREE.BufferAttribute(v, 3)); g.setIndex(new THREE.BufferAttribute(p.w === 4 ? new Uint32Array(bytes(p.i).buffer) : new Uint16Array(bytes(p.i).buffer), 1));
    const [j, kind] = p.n.split('_'), x = new THREE.Mesh(g, ray(MU[kind], kind === 'bone')); x.frustumCulled = false; jaws[j][1].add(x);
  }
  scene.add(solid);
  const xscene = new THREE.Scene(); xscene.add(inner);

  // ---------- film: thickness -> grey X-ray with a gum-pink tint ----------
  const gl = renderer.getContext(), full = gl.getExtension('EXT_color_buffer_float') && gl.getExtension('EXT_float_blend');
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: full ? THREE.FloatType : THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
  const film = new THREE.ShaderMaterial({
    uniforms: { t: { value: rt.texture }, res: { value: new THREE.Vector2() }, line: { value: 0 }, ppm: { value: 10 }, mid: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false, transparent: true,
    vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D t;uniform vec2 res,mid;uniform float line,ppm;${noise}
    vec3 ramp(float v){vec3 a=vec3(.055,.051,.043),b=vec3(.20,.155,.12),c=vec3(.545,.44,.355),d=vec3(.85,.78,.71),e=vec3(1.,.98,.94);
      return v<.18?mix(a,b,v/.18):v<.45?mix(b,c,(v-.18)/.27):v<.75?mix(c,d,(v-.45)/.3):mix(d,e,(v-.75)/.25);}
    void main(){ if(gl_FragCoord.y<line)discard; vec2 uv=gl_FragCoord.xy/res; vec4 s=texture2D(t,uv);
      vec2 w=(gl_FragCoord.xy-mid)/ppm; vec2 k=w+.5*vec2(n3(vec3(w*.7,9.)),n3(vec3(w*.7,2.)));float tr=1.-abs(n3(vec3(k*1.25,1.))*2.-1.);tr=.55*tr+.45*(1.-abs(n3(vec3(k*2.7,5.))*2.-1.));tr=smoothstep(.25,.95,tr);
      float bone=max(s.g,0.); float od=max(s.r,0.)+bone*${MU.bone.toFixed(4)}*mix(.72,1.30,tr);
      float v=1.-exp(-od*1.12); v+=(h3(vec3(gl_FragCoord.xy,3.))-.5)*.022*step(.02,v);
      float near=exp(-(gl_FragCoord.y-line)/(ppm*2.2)); vec3 col=ramp(clamp(v,0.,1.)); col+=vec3(1.,.66,.36)*near*v*.8;
      gl_FragColor=vec4(col,smoothstep(.004,.06,v)); }`
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), film); quad.frustumCulled = false;
  const qs = new THREE.Scene(); qs.add(quad); const qc = new THREE.Camera();

  const cam = new THREE.PerspectiveCamera(14, 1, 60, 420), D = 230, el = .115;
  let W = 1, H = 1, dpr = 1, fine = 1;
  const api = {
    resize(w, h) { W = w; H = h; dpr = Math.min(devicePixelRatio || 1, w < 760 ? 1.75 : 2) * fine; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); rt.setSize(Math.round(w * dpr), Math.round(h * dpr)); film.uniforms.res.value.set(w * dpr, h * dpr); },
    // cx, cy: centre in CSS px · ppm: px per millimetre · line: scan line in CSS px from the top (<= 0 = no scan)
    surf,
    draw({ cx, cy, ppm, yaw, pitch = 0, open = 0, line = 0, glow = 0, lamp = null, sel = -9, pick = 0 }) {
      cam.aspect = W / H; cam.fov = 2 * Math.atan(H / ppm / 2 / D) * 180 / Math.PI; cam.position.set(0, D * Math.sin(el), D * Math.cos(el)); cam.lookAt(0, 0, 0);
      cam.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H); cam.updateMatrixWorld();
      for (const g of [solid, inner]) g.rotation.set(pitch, yaw, 0);
      for (const i of [0, 1]) { jaws.u[i].position.y = open; jaws.l[i].position.y = -open; }
      live.scanY.value = (cy - line) / ppm; live.scanI.value = glow; live.sel.value = sel; live.pick.value = pick;
      if (lamp) { live.lamp.value.set(lamp.x, lamp.y, lamp.i); scene.environmentRotation.set(-lamp.y / 22 * .30 * lamp.i, lamp.x / 32 * .85 * lamp.i, 0); }
      const y = clamp(line, 0, H), px = Math.round(y * dpr);
      renderer.setRenderTarget(null); renderer.setScissorTest(false); renderer.setClearColor(0, 0); renderer.clear();
      if (y < H) { renderer.setScissorTest(true); renderer.setScissor(0, 0, W, H - y); renderer.render(scene, cam); renderer.setScissorTest(false); }
      if (y > 0) {
        renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(xscene, cam); renderer.setRenderTarget(null);
        const u = film.uniforms; u.line.value = H * dpr - px; u.ppm.value = ppm * dpr; u.mid.value.set(cx * dpr, (H - cy) * dpr);
        renderer.render(qs, qc);
      }
    },
    // Which tooth is under this point of the screen? 0-13 upper, 14-27 lower, -1 none.
    toothAt(px, py) {
      const rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(px / W * 2 - 1, 1 - py / H * 2), cam); let best = null;
      for (const { m, ends } of touch) { const h = rc.intersectObject(m, false)[0]; if (h && (!best || h.distance < best.d)) best = { d: h.distance, id: ends.find((e) => h.faceIndex < e[0])[1] }; }
      return best ? best.id : -1;
    },
    coarser() { if (fine > .5) { fine *= .78; api.resize(W, H); return true; } return false; },
    project(x, y, z) { const v = new THREE.Vector3(x, z, -(y - 17)).applyEuler(solid.rotation).project(cam); return [(v.x * .5 + .5) * W, (-v.y * .5 + .5) * H]; }
  };
  return api;
}
