// The newest layer stays in place and everything below sinks, as a build plate does.
function lattice(cv,{x,y,animate}){
 const N=LAY.length,c=cv.getContext('2d'),off=document.createElement('canvas'),o=off.getContext('2d');let u,n,s,pad; // pad: hidden headroom, so parts above the view are kept as they sink into it
 function draw(g,k,col,w,dy=0){g.beginPath();for(const p of LAY[k]){for(let i=0;i<p.length;i+=2){const a=p[i]/200,b=p[i+1]/200,X=cv.width*x+(a-b)*.866*u,Y=dy+cv.height*y+(a+b-10)*.5*u;i?g.lineTo(X,Y):g.moveTo(X,Y)}g.closePath()}
  g.fillStyle='#062748';g.fill('evenodd');g.strokeStyle=col;g.lineWidth=w*s;g.stroke()}
 const h=k=>Math.round(k/(N-1)*5*u);
 function to(m){while(n<m){if(n){draw(o,n-1,`rgba(143,193,242,${.5+.4*n/N})`,1,pad);o.globalCompositeOperation='copy';o.drawImage(off,0,h(n)-h(n-1));o.globalCompositeOperation='source-over'}n++}
  c.clearRect(0,0,cv.width,cv.height);c.drawImage(off,0,-pad);draw(c,n-1,'#ffae1a',1.8)}
 function size(){s=Math.min(devicePixelRatio||1,2);const w=Math.round(cv.clientWidth*s),H=Math.round(cv.clientHeight*s);if(!w||w===cv.width&&H===cv.height&&n)return;u=Math.max(w*.135,H*.3);pad=Math.ceil(5*u);cv.width=off.width=w;cv.height=H;off.height=H+pad;n=0;return 1}
 let done=!animate||matchMedia('(prefers-reduced-motion:reduce)').matches,t0;const first=Math.round(N*.3);
 size();to(done?N:first);
 if(!done){const f=t=>{if(done)return;t0??=t;const m=Math.min(N,first+Math.floor((t-t0)/4600*(N-first)));if(m>n)to(m);m<N?requestAnimationFrame(f):done=true};requestAnimationFrame(f);setTimeout(()=>{if(!done){done=true;to(N)}},6500)}
 addEventListener('resize',()=>{const m=n;if(size())to(done?N:m)});
}
