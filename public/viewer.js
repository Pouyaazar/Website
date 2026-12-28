// Turn and slice the CAD parts. Meshes come from the SolidWorks files (assets/parts), nothing is loaded until the viewer is near.
(()=>{
const root=document.querySelector('.viewer'),canvas=root.querySelector('canvas'),tabs=[...root.querySelectorAll('[data-part]')],slider=root.querySelector('input'),info=root.querySelector('.about'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl=canvas.getContext('webgl2',{antialias:true,alpha:false});if(!gl){root.classList.add('off');return}
// yaw, pitch, turn (radians about x, y, z to stand the part up), cut direction in part axes, size
const VIEW={'universal-joint':[.75,.32,[0,0,0],[0,0,1],1],'ventilated-guard':[.6,.18,[0,0,0],[0,0,1],1],'rocker-arm':[.55,.35,[0,0,0],[0,0,1],1.12],'round-cover':[.6,.55,[0,0,0],[0,0,1],1.05],'spiral-guide':[.7,.45,[0,0,0],[0,0,1],.95],'fan-guard':[.5,.2,[0,0,0],[0,0,1],1]};
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;'+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(h);gl.attachShader(p,h)}gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
const BG=`vec3 bg(vec2 q){float r=clamp(length((q-vec2(.5,.52))/vec2(.62,.7)),0.,1.);r=r*r*(3.-2.*r);return mix(vec3(.036,.157,.275),vec3(.012,.075,.133),r);}`;
const solid=prog(`layout(location=0)in vec4 a;layout(location=1)in vec4 n;uniform mat4 M,P;uniform vec4 cut;uniform float k;out vec3 w,m,o;out float d;flat out int c;void main(){vec3 q=a.xyz/30000.*k;o=q;d=dot(q,cut.xyz)-cut.w;vec4 e=M*vec4(q,1.);w=e.xyz;m=mat3(M)*n.xyz;c=int(a.w);gl_Position=P*e;}`,
`in vec3 w,m,o;in float d;flat in int c;uniform vec3 res;uniform float on;out vec4 f;
float lobe(vec3 r,vec3 d,float a,float b){float x=clamp((dot(r,normalize(d))-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
void main(){if(on>0.&&d>0.)discard;
if(!gl_FrontFacing&&on>0.){float h=fract((gl_FragCoord.x+gl_FragCoord.y)/(9.*res.z));float t=smoothstep(.0,.08,h)*(1.-smoothstep(.16,.24,h));f=vec4(mix(vec3(.93,.52,.10),vec3(.45,.20,.02),t*.85),1.);return;}
vec3 v=normalize(-w),n=normalize(gl_FrontFacing?m:-m),r=reflect(-v,n);
vec3 tint=c==0?vec3(.80,.85,.92):c==1?vec3(.60,.70,.84):c==2?vec3(.72,.80,.90):c==4?vec3(1.,.62,.20):c==5?vec3(1.,.62,.20):vec3(.55,.60,.68);
vec3 e=vec3(.045,.085,.15)+vec3(.50,.58,.68)*lobe(r,vec3(-.15,.25,1.),.0,1.)+vec3(1.15,1.2,1.25)*lobe(r,vec3(-.45,.85,.35),.62,.99)+vec3(.35,.55,.9)*lobe(r,vec3(.95,.15,-.15),.55,.98)+vec3(.02,.09,.17)*max(0.,-r.y);
float fr=pow(1.-max(dot(n,v),0.),4.),l=.10+.22*max(dot(n,normalize(vec3(-.4,.8,.5))),0.);vec3 x=tint*(e+l*vec3(.75,.85,1.))+fr*vec3(.10,.17,.27);x=x/(1.+x*.32);f=vec4(pow(x,vec3(1./1.75)),1.);}`);
const line=prog(`layout(location=0)in vec4 a;uniform mat4 M,P;uniform vec4 cut;uniform float k,near;out float d;void main(){vec3 q=a.xyz/30000.*k;d=dot(q,cut.xyz)-cut.w;gl_Position=P*M*vec4(q,1.);gl_Position.z-=near*gl_Position.w;}`,`in float d;uniform vec4 col;uniform float on;out vec4 f;void main(){if(on>0.&&d>.002)discard;f=col;}`);
const floor=prog(`layout(location=0)in vec2 a;uniform mat4 M,P;uniform float y;out vec2 g;void main(){g=a*5.;gl_Position=P*M*vec4(g.x,y,g.y,1.);}`,
`in vec2 g;uniform vec2 foot;out vec4 f;float gr(float s,float w){vec2 q=g/s,u=fwidth(q),a=abs(fract(q-.5)-.5)/u;return max(1.-smoothstep(w-.5,w+.5,a.x),1.-smoothstep(w-.5,w+.5,a.y))*clamp(1.4-2.5*max(u.x,u.y),0.,1.);}
void main(){float r=length(g),a=1.-smoothstep(1.2,4.2,r),s=.62*exp(-2.2*dot(g/foot,g/foot));float l=max(gr(.2,.5)*.28,gr(1.,.8)*.6);f=vec4(mix(vec3(.0,.02,.05),vec3(.17,.43,.74),l*(1.-s)),max(s,l)*a);}`);
const back=prog(`layout(location=0)in vec2 a;out vec2 q;void main(){q=a*.5+.5;gl_Position=vec4(a,1.,1.);}`,`in vec2 q;out vec4 f;${BG}float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){f=vec4(bg(q)+(h(gl_FragCoord.xy)-.5)/255.,1.);}`);
const quad=gl.createVertexArray();gl.bindVertexArray(quad);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
// matrices, column first
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let i=0;i<4;i++)o[c*4+r]+=a[i*4+r]*b[c*4+i];return o};
const rx=a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},ry=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},rz=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]},mv=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];
const cache={};let cur=null,wanted='',yaw=0,pitch=0,grown=1,spin=!still,seen=false,raf=0,last=0;
const buf=(t,d)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW)};
async function load(name){if(cache[name])return cache[name];const r=await fetch('/assets/parts/'+name+'.bin');if(!r.ok)throw r.status;const b=await r.arrayBuffer(),[nv,ni,nl]=new Uint32Array(b,0,3);let o=12;
const pos=new Int16Array(b,o,nv*4);o+=nv*8;const nrm=new Int8Array(b,o,nv*4);o+=nv*4;const idx=new Uint32Array(b,o,ni);o+=ni*4;const lin=new Int16Array(b,o,nl*4);
const va=gl.createVertexArray();gl.bindVertexArray(va);buf(gl.ARRAY_BUFFER,pos);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.SHORT,false,0,0);buf(gl.ARRAY_BUFFER,nrm);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.BYTE,true,0,0);buf(gl.ELEMENT_ARRAY_BUFFER,idx);
const vl=gl.createVertexArray();gl.bindVertexArray(vl);buf(gl.ARRAY_BUFFER,lin);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.SHORT,false,0,0);gl.bindVertexArray(null);
const V=VIEW[name],k=V[4],T=mul(mul(rz(V[2][2]),ry(V[2][1])),rx(V[2][0]));let low=9,fx=0,fz=0,c0=9,c1=-9;
for(let i=0;i<nv*4;i+=4){const x=pos[i]/3e4*k,y=pos[i+1]/3e4*k,z=pos[i+2]/3e4*k;low=Math.min(low,T[1]*x+T[5]*y+T[9]*z);fx=Math.max(fx,Math.abs(T[0]*x+T[4]*y+T[8]*z));fz=Math.max(fz,Math.abs(T[2]*x+T[6]*y+T[10]*z));const d=x*V[3][0]+y*V[3][1]+z*V[3][2];c0=Math.min(c0,d);c1=Math.max(c1,d)}
return cache[name]={va,vl,ni,nl,k,T,low,foot:[fx*1.25+.12,fz*1.25+.12],axis:V[3],c0,c1,V}}
function draw(t){raf=0;const dt=Math.min(50,t-last)/1000;last=t;const W=canvas.clientWidth,H=canvas.clientHeight,D=Math.min(2,devicePixelRatio||1);if(canvas.width!==Math.round(W*D)||canvas.height!==Math.round(H*D)){canvas.width=Math.round(W*D);canvas.height=Math.round(H*D)}
if(spin&&!held)yaw+=dt*.32;gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(back.p);gl.bindVertexArray(quad);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
if(cur){grown=Math.min(1,grown+dt*2.4);const e=1-(1-grown)**3,asp=W/H,fy=1/Math.tan(.24),n=2,far=20,dist=Math.max(6.1,6.6/Math.min(asp,1.5))*(1.12-.12*e);
const P=new Float32Array([fy/asp,0,0,0,0,fy,0,0,0,0,-(far+n)/(far-n),-1,0,0,-2*far*n/(far-n),0]),C=mul(mv(0,.04,-dist),mul(rx(pitch),ry(yaw))),M=mul(C,cur.T),s=+slider.value/100,on=s>0?1:0,cut=[...cur.axis,cur.c1-(cur.c1-cur.c0)*(.02+.96*s)*(s>0?1:0)];
gl.enable(gl.DEPTH_TEST);gl.useProgram(solid.p);let u=solid.u;gl.uniformMatrix4fv(u.M,false,M);gl.uniformMatrix4fv(u.P,false,P);gl.uniform4fv(u.cut,cut);gl.uniform1f(u.k,cur.k);gl.uniform1f(u.on,on);gl.uniform3f(u.res,W,H,D);gl.bindVertexArray(cur.va);gl.drawElements(gl.TRIANGLES,cur.ni,gl.UNSIGNED_INT,0);
gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(line.p);u=line.u;gl.uniformMatrix4fv(u.M,false,M);gl.uniformMatrix4fv(u.P,false,P);gl.uniform4fv(u.cut,cut);gl.uniform1f(u.k,cur.k);gl.uniform1f(u.near,.0006);gl.uniform1f(u.on,on);gl.uniform4f(u.col,.02,.08,.16,.75);gl.bindVertexArray(cur.vl);gl.drawArrays(gl.LINES,0,cur.nl);
gl.depthMask(false);gl.useProgram(floor.p);u=floor.u;gl.uniformMatrix4fv(u.M,false,C);gl.uniformMatrix4fv(u.P,false,P);gl.uniform1f(u.y,cur.low-.02);gl.uniform2fv(u.foot,cur.foot);gl.bindVertexArray(quad);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.depthMask(true);
if(grown<1||(spin&&!held))ask()}}
const ask=()=>{if(!raf&&seen)raf=requestAnimationFrame(draw)};
async function pick(name){wanted=name;for(const b of tabs){const on=b.dataset.part===name;b.setAttribute('aria-pressed',on);if(on){info.textContent=b.dataset.about;canvas.setAttribute('aria-label',b.textContent+', 3D model. Use the arrow keys to turn it')}}
try{const p=await load(name);if(wanted!==name)return;cur=p;yaw=p.V[0];pitch=p.V[1];grown=still?1:0;slider.value=0;spin=!still;ask()}catch(e){if(wanted===name)info.textContent='This part could not be loaded.'}}
let held=null;
canvas.addEventListener('pointerdown',e=>{held=[e.clientX,e.clientY];spin=false;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!held)return;yaw+=(e.clientX-held[0])*.009;pitch=Math.max(-.5,Math.min(1.45,pitch+(e.clientY-held[1])*.007));held=[e.clientX,e.clientY];ask()});
for(const n of['pointerup','pointercancel'])canvas.addEventListener(n,()=>{held=null});
canvas.addEventListener('keydown',e=>{const d={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key];if(!d)return;e.preventDefault();spin=false;yaw+=d[0];pitch=Math.max(-.5,Math.min(1.45,pitch+d[1]));ask()});
slider.addEventListener('input',()=>{spin=false;ask()});tabs.forEach(b=>b.addEventListener('click',()=>pick(b.dataset.part)));new ResizeObserver(ask).observe(canvas);
new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen){if(!wanted)pick(tabs[0].dataset.part);last=performance.now();ask()}},{rootMargin:'300px'}).observe(canvas);
})();
