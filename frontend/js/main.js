(function(){
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];

  /* mobile menu */
  const burger=$('.burger'), menu=$('.menu');
  if(burger){
    burger.addEventListener('click',()=>{burger.classList.toggle('open');menu.classList.toggle('open');burger.setAttribute('aria-expanded',menu.classList.contains('open'))});
    $$('.menu a').forEach(a=>a.addEventListener('click',()=>{burger.classList.remove('open');menu.classList.remove('open')}));
  }

  /* scroll progress */
  const bar=$('.progress');
  addEventListener('scroll',()=>{
    const h=document.documentElement; const p=h.scrollTop/(h.scrollHeight-h.clientHeight||1);
    if(bar) bar.style.width=(p*100)+'%';
  },{passive:true});

  /* reveal on scroll + skill bars + counters */
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting) return; const el=e.target; el.classList.add('in');
    $$('.bar i',el).forEach(b=>b.style.width=b.dataset.w+'%');
    if(el.matches('.bar')) el.firstElementChild.style.width=el.firstElementChild.dataset.w+'%';
    $$('[data-count]',el).forEach(count); if(el.dataset.count) count(el);
    io.unobserve(el);
  }),{threshold:.15});
  $$('.reveal,.bar').forEach(el=>io.observe(el));

  function count(el){
    if(el.done) return; el.done=true;
    const end=parseFloat(el.dataset.count), dec=(el.dataset.count.split('.')[1]||'').length, suf=el.dataset.suffix||'';
    let t0=null; const dur=1600;
    (function step(t){ if(!t0)t0=t; const k=Math.min((t-t0)/dur,1), e=1-Math.pow(1-k,3);
      el.textContent=(end*e).toFixed(dec)+suf; if(k<1)requestAnimationFrame(step); })(performance.now());
  }

  /* typing effect */
  const typer=$('#typer');
  if(typer){
    const words=JSON.parse(typer.dataset.words); let w=0,i=0,del=false;
    (function tick(){
      const word=words[w]; typer.textContent=word.slice(0,i);
      if(!del&&i===word.length){del=true;return setTimeout(tick,1400)}
      if(del&&i===0){del=false;w=(w+1)%words.length}
      i+=del?-1:1; setTimeout(tick,del?40:85);
    })();
  }

  /* 3D tilt on desktop */
  if(matchMedia('(hover:hover)').matches){
    $$('.tilt').forEach(c=>{
      c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
        c.style.transform=`perspective(800px) rotateY(${x*7}deg) rotateX(${-y*7}deg) translateY(-6px)`});
      c.addEventListener('pointerleave',()=>c.style.transform='');
    });
  }

  /* contact form -> /api/contact */
  const form=$('#contact-form');
  if(form){
    const note=$('.note',form), btn=$('button',form);
    form.addEventListener('submit',async e=>{
      e.preventDefault(); note.className='note'; note.textContent='Sending...'; btn.disabled=true;
      const data=Object.fromEntries(new FormData(form));
      try{
        const r=await fetch((window.PORTFOLIO_API_BASE || '') + '/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
        const j=await r.json().catch(()=>({}));
        if(!r.ok) throw new Error(j.error||'Something went wrong');
        note.className='note ok'; note.textContent='Thank you! Your message has been sent.'; form.reset();
      }catch(err){
        note.className='note err';
        note.textContent=(err.message||'Could not send.')+' You can also email me directly at naveenparthipan07@gmail.com';
      }finally{btn.disabled=false}
    });
  }
  const y=$('#year'); if(y) y.textContent=new Date().getFullYear();
})();
