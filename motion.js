(() => {
  'use strict';
  const {gsap,ScrollTrigger}=window;
  if(!gsap||!ScrollTrigger)return;
  gsap.registerPlugin(ScrollTrigger);
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  const toggle=document.getElementById('motion-toggle');
  let media,manualOff=false;
  try{manualOff=localStorage.getItem('portfolio-motion')==='off';}catch{}
  function build(){
    media?.revert();
    const off=manualOff||preference.matches;
    document.documentElement.dataset.motion=off?'off':'on';
    toggle.hidden=false;toggle.setAttribute('aria-pressed',String(off));
    toggle.textContent=preference.matches?'Movimiento reducido por tu sistema':off?'Activar animaciones':'Reducir movimiento';
    toggle.disabled=preference.matches;
    if(off){gsap.killTweensOf('.studio-panel,.relation-wire');gsap.set('.studio-panel,.relation-wire',{clearProps:'transform,opacity,strokeDasharray,strokeDashoffset'});ScrollTrigger.refresh();return;}
    media=gsap.matchMedia();
    media.add({desktop:'(min-width: 900px) and (min-height: 740px)',mobile:'(max-width: 899px), (max-height: 739px)'},context=>{
      const desktop=context.conditions.desktop;
      const intro=gsap.timeline({defaults:{ease:'power4.out'}});
      intro.from('.hero-name',{yPercent:65,opacity:.3,rotate:3,duration:.9,stagger:.12,clearProps:'transform,opacity'})
        .from('.hero-layer',{y:90,rotate:0,scale:.85,opacity:.3,duration:1.1,stagger:.13,clearProps:'opacity'},.12);
      // Each project leaves the stack in a different direction as the work opens up.
      gsap.timeline({scrollTrigger:{trigger:'.presentacion',start:'top top',end:desktop?'+=520':'bottom top',pin:desktop&&innerHeight>=740,pinSpacing:true,scrub:.8}})
        .to('.hero-layer-toyota',{y:-95,x:desktop?-45:-12,rotation:-12,ease:'none'},0)
        .to('.hero-layer-excel',{y:-35,x:desktop?35:10,rotation:9,ease:'none'},0)
        .to('.hero-layer-flowy',{y:45,rotation:-7,ease:'none'},0);
      gsap.from('.encabezado-seccion h2',{x:desktop?-65:-20,opacity:.3,duration:.9,ease:'power4.out',clearProps:'transform,opacity',scrollTrigger:{trigger:'.encabezado-seccion',start:'top 90%',once:true}});
      document.querySelectorAll('.case-stage').forEach(stage=>{
        const studio=stage.querySelector('.studio');
        gsap.from(studio,{rotationX:desktop?12:0,y:desktop?90:35,scale:desktop?.9:.97,clipPath:'inset(0 0 16% 0 round 12px)',opacity:.45,duration:1.2,ease:'power4.out',clearProps:'transform,opacity,clipPath',scrollTrigger:{trigger:stage,start:'clamp(top 88%)',once:true}});
      });
      gsap.from('.activity-list li',{x:30,opacity:.2,duration:.6,stagger:.12,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:{trigger:'.activity-list',start:'clamp(top 88%)',once:true}});
      document.querySelectorAll('.data-wire').forEach(wire=>{
        const length=wire.getTotalLength();
        gsap.fromTo(wire,{strokeDasharray:length,strokeDashoffset:length},{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:'.data-journey',start:'clamp(top 85%)',end:'clamp(top 48%)',scrub:.45}});
      });
      const track=document.querySelector('.mds-recorrido');
      gsap.fromTo(track.querySelector('span'),{scaleX:0},{scaleX:1,ease:'none',scrollTrigger:{trigger:track,start:'clamp(top 80%)',end:'clamp(top 40%)',scrub:.35}});
      document.querySelectorAll('.proyecto .galeria').forEach((gallery,i)=>{
        gsap.from(gallery,{y:55,rotation:i?3:-3,scale:.94,opacity:.45,duration:1,ease:'power4.out',clearProps:'transform,opacity',scrollTrigger:{trigger:gallery,start:'clamp(top 90%)',once:true}});
      });
      if(desktop) {
        gsap.timeline({scrollTrigger:{trigger:'.foody-stage',start:'clamp(top 90%)',end:'clamp(center 55%)',scrub:.7}})
          .from('.food-recipe',{x:95,y:55,rotation:-9,ease:'none'},0)
          .from('.food-social',{x:-70,y:100,rotation:9,ease:'none'},0);
      }
      gsap.from('.contacto h2',{yPercent:30,opacity:.3,duration:.9,ease:'power4.out',clearProps:'transform,opacity',scrollTrigger:{trigger:'.contacto',start:'clamp(top 88%)',once:true}});
    });
  }
  toggle.addEventListener('click',()=>{manualOff=!manualOff;try{localStorage.setItem('portfolio-motion',manualOff?'off':'on');}catch{}build();});
  preference.addEventListener('change',build);
  build();
  let frame;
  const refresh=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>ScrollTrigger.refresh());};
  if('ResizeObserver'in window){const observer=new ResizeObserver(refresh);document.querySelectorAll('.mds-feature,.studio-content').forEach(element=>observer.observe(element));}
  document.fonts?.ready.then(refresh);window.addEventListener('load',refresh,{once:true});
})();
