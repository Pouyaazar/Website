const bar=document.querySelector('header'),btn=bar.querySelector('.menu'),nav=bar.querySelector('nav');
const menu=open=>{nav.hidden=!open;btn.setAttribute('aria-expanded',open);btn.textContent=open?'Close':'Menu'};
btn.onclick=()=>menu(nav.hidden);
nav.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
document.addEventListener('click',e=>{if(!nav.hidden&&!bar.contains(e.target))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden){menu(false);btn.focus()}});
bar.addEventListener('focusout',e=>{if(e.relatedTarget&&!bar.contains(e.relatedTarget))menu(false)});
