// Gold dust: writes the word, then flies to the surface of the smile and becomes its X-ray. Everything is driven by numbers from the scroll.
import * as THREE from './three.module.min.js';
import { WORD } from './word.js';
const D = 230, EL = .115;

export async function createDust(canvas, phone) {
  const N = phone ? 34000 : 76000;
  let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const A = new Float32Array(N * 3), B = new Float32Array(N * 3), Q = new Float32Array(N * 3), C = new Float32Array(N * 3), R = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) R.set([rnd(), rnd(), rnd(), rnd()], i * 4);
  const write = (word) => { // sample points inside the letters; units are millimetres, 74 wide or 45 tall at most
    const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), z = 800 / word.w;
    c.width = 820; c.height = Math.ceil(word.h * z) + 20; x.setTransform(z, 0, 0, z, 10, 10); x.fillStyle = '#fff'; x.fill(new Path2D(word.d));
    const px = x.getImageData(0, 0, c.width, c.height).data, ink = []; let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0;
    for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (px[(j * c.width + i) * 4 + 3] > 120) { ink.push(i, j); x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
    if (!ink.length) return false;
    const sc = Math.min(66 / (x1 - x0), 45 / (y1 - y0));
    for (let i = 0; i < N; i++) { const k = Math.floor(rnd() * ink.length / 2) * 2; A[i * 3] = (ink[k] + rnd() - (x0 + x1) / 2) * sc; A[i * 3 + 1] = -(ink[k + 1] + rnd() - (y0 + y1) / 2) * sc; A[i * 3 + 2] = (rnd() - .5) * 2.2; }
    return true;
  };
  write(WORD);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(14, 1, 20, 700), g = new THREE.BufferGeometry();
  for (const [n, a, z] of [['position', A, 3], ['b', B, 3], ['n', Q, 3], ['c', C, 3], ['r', R, 4]]) g.setAttribute(n, new THREE.BufferAttribute(a, z));
  const U = { t: { value: 0 }, born: { value: 0 }, m: { value: 0 }, yaw: { value: 0 }, sz: { value: 1 }, gain: { value: phone ? 1.35 : 1 } };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthTest: false, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec3 b,n,c;attribute vec4 r;uniform float t,born,m,yaw,sz,gain;varying vec4 k;
    vec3 rot(vec3 p){float C=cos(yaw),S=sin(yaw);return vec3(C*p.x+S*p.z,p.y,-S*p.x+C*p.z);}
    vec3 flow(vec3 p,float s){return vec3(sin(p.y*.11+s*1.1+r.x*2.)+sin(p.z*.17-s*.8),sin(p.x*.09-s*.9+r.y*2.)+cos(p.z*.13+s),cos(p.x*.10+s*.7+r.z*2.)+sin(p.y*.15+s*.6));}
    void main(){float bo=clamp(born*1.55-.42*((position.x+37.)/74.)-.13*r.x,0.,1.);bo=1.-pow(1.-bo,3.);
      vec3 a=position+flow(position,t)*.16;a=mix(vec3(position.x*1.25+(r.y-.5)*18.,-26.+r.z*2.,(r.x-.5)*46.)+flow(position,t*1.4)*3.,a,bo);
      float d=clamp(m*1.6-.38*r.w-.22*(.5+position.x/74.),0.,1.);float e=d*d*d*(d*(d*6.-15.)+10.);vec3 q=rot(b);float bell=sin(3.14159*e);
      vec3 p=mix(a,q,e);float an=bell*(1.7+r.x*1.3);p.xz=mat2(cos(an),-sin(an),sin(an),cos(an))*p.xz;p+=flow(p*.8,t*.5+m*5.)*bell*6.5;
      vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;vec3 nn=rot(n);float f=dot(nn,normalize(cameraPosition-q)),li=clamp(dot(nn,normalize(vec3(-.45,.45,.8))),0.,1.);
      float vis=mix(1.,smoothstep(-.02,.22,f)*(.30+1.1*pow(li,1.3)+.35*pow(1.-clamp(f,0.,1.),3.)),e),tw=.72+.28*sin(t*4.+r.w*40.),big=step(.985,r.w);
      vec3 cu=mix(vec3(.95,.52,.24),vec3(1.,.88,.66),pow(r.y,3.));k=vec4(mix(cu,c,e*.92),bo*mix(.95,1.55,e)*vis*tw*gain*mix(1.,.30,big)*mix(1.,.26,bell));
      gl_PointSize=sz*(mix(1.25,1.75,r.x)+big*7.*(1.+bell))*230./-v.z*(1.+bell*.5);}`,
    fragmentShader: 'varying vec4 k;void main(){vec2 u=gl_PointCoord*2.-1.;float d=dot(u,u);if(d>1.)discard;gl_FragColor=vec4(k.rgb*k.a*(1.-d),k.a*(1.-d));}'
  });
  const pts = new THREE.Points(g, mat); pts.frustumCulled = false; scene.add(pts);
  let W = 1, H = 1;
  return {
    points: A,
    write(word, font) { const ok = write(word, font); g.attributes.position.needsUpdate = true; return ok; },
    // Spread the dust over the teeth and gums once the model has arrived.
    land(surf) {
      const src = surf.map(({ g, gum }) => {
        const q = g.attributes.position.array, col = g.attributes.color.array, idx = g.index.array, cum = new Float64Array(idx.length / 3); let acc = 0;
        for (let t = 0; t < cum.length; t++) {
          const a = idx[t * 3] * 3, b = idx[t * 3 + 1] * 3, d = idx[t * 3 + 2] * 3, u0 = q[b] - q[a], u1 = q[b + 1] - q[a + 1], u2 = q[b + 2] - q[a + 2], v0 = q[d] - q[a], v1 = q[d + 1] - q[a + 1], v2 = q[d + 2] - q[a + 2];
          if (!gum || col[idx[t * 3] * 4 + 3] > 90) acc += Math.hypot(u1 * v2 - u2 * v1, u2 * v0 - u0 * v2, u0 * v1 - u1 * v0); cum[t] = acc;
        }
        return { q, idx, cum, acc, gum };
      });
      const get = (s, i) => [s.q[i], s.q[i + 1], s.q[i + 2]], gum = src.filter((s) => s.gum), teeth = src.filter((s) => !s.gum);
      for (let i = 0; i < N; i++) for (let tr = 0; tr < 9; tr++) {
        const s = (rnd() < .36 ? gum : teeth)[rnd() < .55 ? 0 : 1], r = rnd() * s.acc; let lo = 0, hi = s.cum.length - 1;
        while (lo < hi) { const m = (lo + hi) >> 1; if (s.cum[m] < r) lo = m + 1; else hi = m; }
        const a = get(s, s.idx[lo * 3] * 3), b = get(s, s.idx[lo * 3 + 1] * 3), d = get(s, s.idx[lo * 3 + 2] * 3); let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
        const e0 = b[0] - a[0], e1 = b[1] - a[1], e2 = b[2] - a[2], f0 = d[0] - a[0], f1 = d[1] - a[1], f2 = d[2] - a[2], n0 = e1 * f2 - e2 * f1, n1 = e2 * f0 - e0 * f2, n2 = e0 * f1 - e1 * f0, l = Math.hypot(n0, n1, n2) || 1;
        B[i * 3] = a[0] + e0 * u + f0 * v; B[i * 3 + 1] = a[1] + e1 * u + f1 * v; B[i * 3 + 2] = a[2] + e2 * u + f2 * v; Q[i * 3] = n0 / l; Q[i * 3 + 1] = n1 / l; Q[i * 3 + 2] = n2 / l;
        C[i * 3] = 1; C[i * 3 + 1] = s.gum ? .74 : .88; C[i * 3 + 2] = s.gum ? .46 : .70; if (n2 / l > -.05) break;
      }
      for (const n of ['b', 'n', 'c']) g.attributes[n].needsUpdate = true;
    },
    resize(w, h) { W = w; H = h; const dpr = Math.min(devicePixelRatio || 1, w < 760 ? 1.75 : 2); renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); U.sz.value = dpr * (w < 760 ? .82 : 1); },
    draw({ cx, cy, ppm, yaw, t, born, m }) {
      cam.aspect = W / H; cam.fov = 2 * Math.atan(H / ppm / 2 / D) * 180 / Math.PI; cam.position.set(0, D * Math.sin(EL), D * Math.cos(EL)); cam.lookAt(0, 0, 0);
      cam.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H); cam.updateMatrixWorld();
      U.t.value = t; U.born.value = born; U.m.value = m; U.yaw.value = yaw; U.gain.value = (phone ? 1.05 : .95) * Math.min(1.1, Math.max(.62, ppm / 11.5) + m * .25); renderer.render(scene, cam);
    }
  };
}
