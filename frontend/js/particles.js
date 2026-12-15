/* Animated green network background */
(function(){
  const c=document.getElementById('bg'); if(!c) return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const x=c.getContext('2d'); let w,h,pts=[]; const mouse={x:-999,y:-999};
  function size(){
    const dpr=Math.min(window.devicePixelRatio||1,2);
    w=c.width=innerWidth*dpr; h=c.height=innerHeight*dpr;
    c.style.width=innerWidth+'px'; c.style.height=innerHeight+'px';
    const n=Math.min(70,Math.floor(innerWidth/innerHeight>1?innerWidth/22:innerWidth/12));
    pts=Array.from({length:n},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.35*dpr,vy:(Math.random()-.5)*.35*dpr,r:(Math.random()*1.6+.8)*dpr}));
    c.dpr=dpr;
  }
  addEventListener('resize',size); size();
  addEventListener('pointermove',e=>{mouse.x=e.clientX*c.dpr;mouse.y=e.clientY*c.dpr});
  function draw(){
    x.clearRect(0,0,w,h); const d=c.dpr, max=140*d;
    for(let i=0;i<pts.length;i++){
      const p=pts[i]; p.x+=p.vx; p.y+=p.vy;
      if(p.x<0||p.x>w)p.vx*=-1; if(p.y<0||p.y>h)p.vy*=-1;
      x.beginPath(); x.arc(p.x,p.y,p.r,0,6.283); x.fillStyle='rgba(0,230,118,.7)'; x.fill();
      for(let j=i+1;j<pts.length;j++){
        const q=pts[j],dx=p.x-q.x,dy=p.y-q.y,dist=Math.hypot(dx,dy);
        if(dist<max){x.strokeStyle='rgba(0,201,167,'+(.22*(1-dist/max))+')';x.lineWidth=d;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q.x,q.y);x.stroke();}
      }
      const mx=p.x-mouse.x,my=p.y-mouse.y,md=Math.hypot(mx,my);
      if(md<160*d){x.strokeStyle='rgba(184,249,74,'+(.35*(1-md/(160*d)))+')';x.beginPath();x.moveTo(p.x,p.y);x.lineTo(mouse.x,mouse.y);x.stroke();}
    }
    requestAnimationFrame(draw);
  }
  draw();
})();
