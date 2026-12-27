// A car meets a wall. The thin-walled tube behind its bumper folds up and brings the car to rest.
// Units are roughly metres, the wall stands at x = 0. The crushing force is constant, so energy grows in step with crushed length.
function tube(cv,again){
 const c=cv.getContext('2d'),R=.15,K=6,F=5,L=.12,B=16,M=44,e=.27,ce=Math.cos(e),se=Math.sin(e),XR=3.5,LEN=K*L,HIT=2.2,STOP=5.6,END=7.6;
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=t=>Math.min(1,Math.max(0,t)),sm=(a,b,t)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)},LINE='rgba(143,193,242,.85)';
 let s,W,H,k,cx,cy,now=still?3.9:0,run=0;
 // wall profile of the tube when P folds have formed, counted from the front
 function wall(P){const r=[R],a=[0],f=[0],ds=L/B;for(let i=0;i<K*B;i++){const n=K-1-Math.floor(i/B),g=n<F?2.05*sm(0,1.3,P-n)*Math.sin(2*Math.PI*(i%B+.5)/B):0;f.push(g);r.push(r[i]+Math.sin(g)*ds);a.push(a[i]+Math.cos(g)*ds)}return{r,a,f,len:a[K*B]}}
 const PM=F-1+1.3,tab=[...Array(161)].map((_,i)=>wall(PM*i/160).len),min=tab[160];
 const folds=len=>{let i=0;while(i<159&&tab[i+1]>len)i++;return PM*(i+cl((tab[i]-len)/(tab[i]-tab[i+1]||1)))/160};
 const sx=x=>(x-cx)*k+W/2,sy=y=>H/2-(y-cy)*k;
 function draw(){const t=now,q=cl((t-HIT)/(STOP-HIT)),en=1-(1-q)**2,len=LEN-(LEN-min)*en,P=folds(len),v=2*(LEN-min)/(STOP-HIT);
  const h=cl(t/HIT),D=5.3*(2*h**3-3*h*h+1)-3.9*HIT*(h**3-2*h*h+h)-v*HIT*(h**3-h*h);
  const z=sm(1.45,2.5,t)*(1-sm(5.9,7.2,t)),V=W/H<1.5?5.3:6.6,k0=W/V,k1=W/2.05;k=Math.exp(Math.log(k0)*(1-z)+Math.log(k1)*z);const w=(1/k-1/k0)/(1/k1-1/k0);cx=(.6-V/2)*(1-w)-.74*w;cy=.3*H/k0*(1-w)+.66*w;
  const X=-(XR+len+.11)-D,sq=1-len/LEN,bx=x=>x<=XR?x:XR+Math.min(x-XR,LEN)*len/LEN+Math.max(0,x-XR-LEN),px=x=>sx(X+bx(x)),py=(y,x=0)=>sy(y+(x>3.45&&x<4.2&&y>.78?sq*.15:0));
  const path=a=>{c.beginPath();for(const p of a)p.length==2?c.moveTo(px(p[0]),py(p[1],p[0])):c.bezierCurveTo(px(p[0]),py(p[1],p[0]),px(p[2]),py(p[3],p[2]),px(p[4]),py(p[5],p[4]))};
  const ink=(f,l,n=1.2)=>{if(f){c.fillStyle=f;c.fill()}if(l){c.strokeStyle=l;c.lineWidth=n*s*(1+.35*z);c.stroke()}};
  const box=(x,y,x1,y1,r)=>{c.beginPath();c.roundRect(px(x),sy(y1),px(x1)-px(x),sy(y)-sy(y1),r*k)};
  c.clearRect(0,0,W,H);c.lineJoin=c.lineCap='round';
  // ground and wall
  c.beginPath();c.moveTo(0,sy(0));c.lineTo(W,sy(0));ink(0,'rgba(143,193,242,.55)');
  c.beginPath();for(let x=-7;x<.6;x+=.35){c.moveTo(sx(x),sy(-.05));c.lineTo(sx(x-.1),sy(-.15))}ink(0,'rgba(143,193,242,.25)');
  c.beginPath();c.rect(sx(0),sy(1.75),W,sy(0)-sy(1.75));ink('#0f406f',LINE);
  c.save();c.clip();c.beginPath();for(let y=-1;y<2;y+=.16){c.moveTo(sx(0),sy(y));c.lineTo(sx(1),sy(y+1))}ink(0,'rgba(143,193,242,.22)');c.restore();
  // body
  const body=[[.1,.3],[.02,.3,.0,.45,.02,.6],[.03,.8,.06,.93,.2,.95],[.4,.98,.5,.98,.62,1.02],[.95,1.32,1.15,1.44,1.6,1.46],[2.0,1.47,2.25,1.32,2.68,1.0],[3.1,.99,3.5,.95,3.85,.88],[4.1,.83,4.26,.76,4.31,.62],[4.34,.5,4.34,.4,4.28,.32],[4.0,.27,3.6,.27,3.4,.27],[2.4,.25,1.2,.25,.1,.3]];
  path(body);const g=c.createLinearGradient(0,sy(1.45),0,sy(.25));g.addColorStop(0,'#1b568f');g.addColorStop(.55,'#114275');g.addColorStop(1,'#0a2f56');ink(g,LINE,1.5);
  path([[.8,1.02],[1.05,1.25,1.2,1.35,1.5,1.36],[1.51,1.25,1.51,1.1,1.51,1.02],[1.3,1.02,1.0,1.02,.8,1.02]]);ink('#052242',LINE);
  path([[1.6,1.02],[1.6,1.1,1.6,1.25,1.6,1.37],[1.95,1.38,2.15,1.26,2.48,1.02],[2.2,1.02,1.9,1.02,1.6,1.02]]);ink('#052242',LINE);
  path([[1.55,1.02],[1.55,.8,1.55,.5,1.55,.34]]);ink(0,'rgba(143,193,242,.5)');path([[2.55,1.0],[2.6,.8,2.56,.5,2.5,.34]]);ink(0,'rgba(143,193,242,.5)');path([[1.68,.9],[1.72,.9,1.8,.9,1.84,.9]]);ink(0,LINE);
  // opened front: rail, tube and bumper
  box(3.4,.345,4.27,.765,.03);ink('#031a33','rgba(143,193,242,.45)');box(3.36,.45,XR,.67,.01);ink('#1b568f',LINE);
  const T=wall(P),A0=X+XR,Q=[],n=K*B;
  for(let i=0;i<n;i++)for(let j=0;j<M;j++){const t=(j+.5)/M*2*Math.PI,g=T.f[i+1],na=-Math.sin(g),nh=Math.cos(g)*Math.cos(t),nd=Math.cos(g)*Math.sin(t);if(na*se+nd*ce>0)Q.push([T.a[i]*se+T.r[i]*Math.sin(t)*ce,i,j,Math.max(0,-.35*na+.72*nh+.5*nd)])}
  Q.sort((a,b)=>a[0]-b[0]);const pt=(i,j)=>{const t=j/M*2*Math.PI;return[sx(A0+T.a[i]-T.r[i]*Math.sin(t)*se*.6),sy(.56+T.r[i]*Math.cos(t))]},hot=q>0&&q<1?K-1-Math.min(F-1,Math.floor(P)):-1;
  for(const[,i,j,l]of Q){const a=pt(i,j),b=pt(i,j+1),d=pt(i+1,j+1),f=pt(i+1,j),m=.12+l*l*.95,o=Math.floor(i/B)==hot,u=o?[60,28,-30]:[0,0,0];c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.lineTo(...f);c.closePath();c.fillStyle=c.strokeStyle=`rgb(${14+m*105+u[0]*m*2|0},${46+m*130+u[1]*m|0},${80+m*150+u[2]*m*3|0})`;c.lineWidth=.8*s;c.fill();c.stroke();
   if(i%4==0){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=o?'#ffae1a':'rgba(175,212,250,.55)';c.lineWidth=(o?1.4:.8)*s*(.6+.6*z);c.stroke()}}
  box(XR+LEN,.38,XR+LEN+.075,.74,.025);ink('#2a6cab',LINE);
  // wheels
  for(const x of[.82,2.98]){const a=X+x,rot=-a/.33;c.beginPath();c.arc(sx(a),sy(.33),.4*k,0,7);ink('#041c36');c.beginPath();c.arc(sx(a),sy(.33),.33*k,0,7);ink('#0a2a4b',LINE,1.5);c.beginPath();c.arc(sx(a),sy(.33),.21*k,0,7);ink('#114275',LINE);
   c.beginPath();for(let i=0;i<5;i++){const t=i*1.2566-rot;c.moveTo(sx(a+.05*Math.cos(t)),sy(.33+.05*Math.sin(t)));c.lineTo(sx(a+.2*Math.cos(t)),sy(.33+.2*Math.sin(t)))}ink(0,LINE)}
  // words and energy bar
  const f=Math.max(12*s,Math.min(16*s,W*.019)),m=Math.max(18*s,W*.04),say=(x,y,w,a,col='#fff',al='left')=>{if(a<=0)return;c.globalAlpha=a;c.font=`${f}px "Spline Sans Mono",monospace`;c.textAlign=al;c.fillStyle=col;c.fillText(w,x,y);c.globalAlpha=1};
  const on=sm(1.9,2.4,t),bw=Math.min(W*.4,260*s);const back=(x,w,h,a)=>{c.globalAlpha=a*.82;c.fillStyle='#032746';c.beginPath();c.roundRect(x-f*.8,m-f*.9,w+f*1.6,h,4*s);c.fill();c.globalAlpha=1};if(on){back(m,bw-4*s,f*3.6,on);say(m,m+f*.7,'Energy absorbed',on,'#ffae1a');c.globalAlpha=on;for(let i=0;i<F;i++){const x=m+i*bw/F,w1=bw/F-4*s;c.fillStyle='#0f406f';c.fillRect(x,m+f*1.25,w1,9*s);c.fillStyle='#ffae1a';c.fillRect(x,m+f*1.25,w1*cl(en*F-i),9*s)}c.globalAlpha=1}
  const sl=sm(2.1,2.5,t)*(1-sm(5.6,6,t));back(W-m-f*6.6,f*6.6,f*2.4,sl);say(W-m,m+f*.7,'Slow motion',sl,'#b9d0e8','right');
  const lb=sm(2.3,2.7,t)*(1-sm(5.6,6,t));if(lb){const x=sx(A0+len*.4),y=sy(.56-R-.02);c.globalAlpha=lb;c.beginPath();c.moveTo(x,y);c.lineTo(x,sy(.25));ink(0,'#fff',1);c.globalAlpha=1;say(x,sy(.25)+f*1.1,'Thin-walled tube',lb,'#fff','center')}
  say(sx(X+1.6),sy(1.62),'The cabin keeps its shape',sm(6.9,7.4,t),'#fff','center')}
 function size(){s=Math.min(devicePixelRatio||1,2);const w=Math.round(cv.clientWidth*s),h=Math.round(cv.clientHeight*s);if(!w)return;cv.width=W=w;cv.height=H=h;draw()}
 function play(){const id=++run;let t0;const go=t=>{if(id!=run)return;t0??=t;now=Math.min(END,(t-t0)/1000);draw();if(now<END)requestAnimationFrame(go)};requestAnimationFrame(go)}
 size();addEventListener('resize',size);document.fonts.ready.then(draw);again.onclick=play;
 if(!still)new IntersectionObserver(([v],o)=>{if(v.isIntersecting){o.disconnect();play()}},{threshold:.5}).observe(cv);
}
