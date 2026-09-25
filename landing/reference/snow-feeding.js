"use strict";
(() => {
 const hero=document.querySelector('#top'),face=document.querySelector('#giant-face');
 const canvas=document.createElement('canvas');canvas.className='hero-snow';canvas.setAttribute('aria-hidden','true');hero.append(canvas);
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 let width=1,height=1,raf=0,last=0,visible=true,settled=0,melted=0,openedAt=0;
 const bank=Array.from({length:65},(_,i)=>18+5*Math.sin(i*.24)+3*Math.cos(i*.57));
 const flakes=Array.from({length:innerWidth<600?38:68},()=>({x:Math.random(),y:Math.random(),r:1.2+Math.random()*2,v:18+Math.random()*26,phase:Math.random()*6.28}));
 const melts=[];
 const paused=()=>document.hidden||!visible||document.documentElement.classList.contains('motion-paused');
 function bankHeight(x){const pos=clamp(x/width,0,1)*(bank.length-1),i=Math.min(bank.length-2,Math.floor(pos));return bank[i]+(bank[i+1]-bank[i])*(pos-i);}
 function deposit(x,r){const center=Math.round(clamp(x/width,0,1)*(bank.length-1)),limit=width<600?48:68;for(let j=-3;j<=3;j++){const i=center+j;if(i>=0&&i<bank.length)bank[i]+=Math.exp(-j*j/3)*r*.45*Math.max(0,1-bank[i]/limit);}canvas.dataset.settled=String(++settled);}
 function paintBank(){ctx.save();ctx.beginPath();ctx.moveTo(0,height);ctx.lineTo(0,height-bank[0]);for(let i=0;i<bank.length-1;i++){const x=i*width/(bank.length-1),nx=(i+1)*width/(bank.length-1);ctx.quadraticCurveTo(x,height-bank[i],(x+nx)/2,height-(bank[i]+bank[i+1])/2);}ctx.lineTo(width,height-bank.at(-1));ctx.lineTo(width,height);ctx.closePath();const gradient=ctx.createLinearGradient(0,height-70,0,height);gradient.addColorStop(0,'#fff');gradient.addColorStop(.65,'#f5faff');gradient.addColorStop(1,'#d9e8f2');ctx.fillStyle=gradient;ctx.shadowColor='rgba(147,175,195,.22)';ctx.shadowBlur=7;ctx.shadowOffsetY=-2;ctx.fill();ctx.restore();}
 function resize(){width=hero.clientWidth;height=hero.clientHeight;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=width*dpr;canvas.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);paintBank();reconcile();}
 function reset(f){f.y=-.02;f.x=Math.random();}
 // Both the SVG tongue and snowfall share section-local coordinates.
 function tongueGeometry(){const h=hero.getBoundingClientRect(),r=face.getBoundingClientRect();return {left:r.left-h.left,top:r.top-h.top,sx:r.width/800,sy:r.height/620};}
 function tongueSurface(x,g){const localX=(x-g.left)/g.sx;if(localX<16||localX>784)return null;const ellipse=640-210*Math.sqrt(Math.max(0,1-((localX-400)/460)**2));const zig=(localX%200)/100,tooth=zig<=1?zig:2-zig;if(ellipse>522+60*tooth-8)return null;return g.top+ellipse*g.sy;}
 function frame(t){raf=0;if(paused())return;const dt=Math.min((t-last)/1000||0,.035);last=t;ctx.clearRect(0,0,width,height);
  if(!reduced.matches){const open=face.classList.contains('mouth-open')&&t-openedAt>800;const g=open?tongueGeometry():null;
   flakes.forEach(f=>{const previous=f.y*height;f.y+=f.v*dt/height;let x=f.x*width+Math.sin(t*.00035+f.phase)*14;const y=f.y*height,surface=g?tongueSurface(x,g):null;
    if(surface!==null&&previous-f.r<=surface&&y+f.r>=surface){melts.push({x,y:surface,r:f.r,age:0});canvas.dataset.melted=String(++melted);reset(f);return;}
    if(y>=height-bankHeight(x)-f.r){deposit(x,f.r);reset(f);return;}
    ctx.beginPath();ctx.arc(x,y,f.r,0,Math.PI*2);ctx.fillStyle='rgba(168,191,209,.5)';ctx.fill();ctx.beginPath();ctx.arc(x-.35,y-.35,f.r*.7,0,Math.PI*2);ctx.fillStyle='rgba(255,255,255,.92)';ctx.fill();
   });
   for(let i=melts.length-1;i>=0;i--){const m=melts[i];m.age+=dt;const progress=m.age/.85;if(progress>=1){melts.splice(i,1);continue;}ctx.save();ctx.globalAlpha=(1-progress)*.85;ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(m.x,m.y+progress*2,m.r*(1+progress*1.7),Math.max(.2,m.r*(1-progress)),0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=(1-progress)*.3;ctx.strokeStyle='#fff';ctx.lineWidth=.7;ctx.beginPath();ctx.ellipse(m.x,m.y+1,m.r+progress*7,1+progress*2,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
  }
  paintBank();if(!reduced.matches)raf=requestAnimationFrame(frame);
 }
 function reconcile(){cancelAnimationFrame(raf);raf=0;if(paused())return;last=performance.now();raf=requestAnimationFrame(frame);}
 const faceObserver=new MutationObserver(()=>{if(face.classList.contains('mouth-open'))openedAt=performance.now();else melts.length=0;});faceObserver.observe(face,{attributes:true,attributeFilter:['class']});
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;reconcile();},{threshold:0}).observe(hero);
 new ResizeObserver(resize).observe(hero);
 document.addEventListener('visibilitychange',reconcile);document.addEventListener('site-motion-change',reconcile);reduced.addEventListener('change',reconcile);
 window.addEventListener('pagehide',()=>cancelAnimationFrame(raf));window.addEventListener('pageshow',reconcile);
 resize();
})();
