(() => {
  'use strict';
  const {gsap,ScrollTrigger}=window;
  if(!gsap||!ScrollTrigger)return;
  gsap.registerPlugin(ScrollTrigger);
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  const toggle=document.getElementById('motion-toggle');
  let media,manualOff=false;
  const opening=document.getElementById('opening');
  let openingTimeline,finishOpening;
  try{manualOff=localStorage.getItem('portfolio-motion')==='off';}catch{}
  function build(){
    media?.revert();
    const off=manualOff||preference.matches;
    if(off && finishOpening)finishOpening(false);
    document.documentElement.dataset.motion=off?'off':'on';
    toggle.hidden=false;toggle.setAttribute('aria-pressed',String(off));
    toggle.textContent=preference.matches?'Movimiento reducido por tu sistema':off?'Activar animaciones':'Reducir movimiento';
    toggle.disabled=preference.matches;
    if(off){gsap.killTweensOf('.studio-panel,.relation-wire');gsap.set('.studio-panel,.relation-wire',{clearProps:'transform,opacity,strokeDasharray,strokeDashoffset'});ScrollTrigger.refresh();return;}
    media=gsap.matchMedia();
    media.add({desktop:'(min-width: 900px) and (min-height: 740px)',mobile:'(max-width: 899px), (max-height: 739px)',finePointer:'(hover: hover) and (pointer: fine)'},context=>{
      const desktop=context.conditions.desktop;
      const intro=gsap.timeline({defaults:{ease:'power4.out'}});
      intro.from('.hero-name',{yPercent:65,opacity:.3,rotate:3,duration:.9,stagger:.12,clearProps:'transform,opacity'})
        .from('.hero-layer',{y:90,rotate:0,rotationX:18,rotationY:-12,z:-120,scale:.95,opacity:.3,duration:1.1,stagger:.13,clearProps:'opacity'},.12);
      // Each project leaves the stack in a different direction as the work opens up.
      gsap.timeline({scrollTrigger:{trigger:'.presentacion',start:'top top',end:desktop?'+=520':'bottom top',pin:desktop&&innerHeight>=740,pinSpacing:true,scrub:.8}})
        .to('.hero-layer-toyota',{y:-95,x:desktop?-45:-12,rotation:-12,rotationY:-16,z:90,ease:'none'},0)
        .to('.hero-layer-excel',{y:-35,x:desktop?35:10,rotation:9,rotationY:12,z:45,ease:'none'},0)
        .to('.hero-layer-flowy',{y:45,rotation:-7,rotationX:12,z:120,ease:'none'},0);
      gsap.from('.encabezado-seccion h2',{x:desktop?-65:-20,opacity:.3,duration:.9,ease:'power4.out',clearProps:'transform,opacity',scrollTrigger:{trigger:'.encabezado-seccion',start:'top 90%',once:true}});
      const focusCleanups=[];
      if(desktop&&context.conditions.finePointer){
        const stack=document.querySelector('.hero-stack');
        const rotateX=gsap.quickTo(stack,'rotationX',{duration:.5,ease:'power3.out'});
        const rotateY=gsap.quickTo(stack,'rotationY',{duration:.5,ease:'power3.out'});
        let bounds;
        const enter=()=>{bounds=stack.getBoundingClientRect();};
        const move=event=>{
          if(!bounds||event.pointerType==='touch')return;
          rotateX(gsap.utils.clamp(-4,4,((event.clientY-bounds.top)/bounds.height-.5)*-8));
          rotateY(gsap.utils.clamp(-6,6,((event.clientX-bounds.left)/bounds.width-.5)*12));
        };
        const rest=()=>{rotateX(0);rotateY(0);};
        stack.addEventListener('pointerenter',enter);stack.addEventListener('pointermove',move);
        stack.addEventListener('pointerleave',rest);stack.addEventListener('focusin',rest);
        focusCleanups.push(()=>{
          stack.removeEventListener('pointerenter',enter);stack.removeEventListener('pointermove',move);
          stack.removeEventListener('pointerleave',rest);stack.removeEventListener('focusin',rest);
        });
      }
      const assemble=(element,trigger,vars)=>{
        if(!element)return;
        const tween=gsap.from(element,{...vars,duration:1.15,ease:'power4.out',clearProps:'transform,opacity',scrollTrigger:{trigger,start:'clamp(top 88%)',once:true}});
        // A keyboard visitor should never chase a moving control.
        const settle=()=>{tween.progress(1);tween.scrollTrigger?.kill();};
        element.addEventListener('focusin',settle);
        focusCleanups.push(()=>element.removeEventListener('focusin',settle));
      };
      document.querySelectorAll('.case-heading').forEach(heading=>{
        assemble(heading.children[0],heading,{rotationX:desktop?24:8,y:55,opacity:.35,transformOrigin:'50% 100%'});
        assemble(heading.children[1],heading,{rotationY:desktop?-12:0,x:desktop?45:0,y:35,opacity:.5});
      });
      document.querySelectorAll('.case-stage').forEach((stage,i)=>{
        assemble(stage.querySelector('.studio'),stage,{rotationX:desktop?18:6,rotationY:desktop?(i?-16:16):0,z:desktop?-180:0,y:desktop?100:40,scale:.96,opacity:.5,transformOrigin:'50% 80%'});
      });
      assemble(document.querySelector('.mds-demo'),'.mds-demo',{rotationX:desktop?16:6,y:70,z:desktop?-120:0,opacity:.5,transformPerspective:1600});
      gsap.from('.activity-list li',{x:30,opacity:.2,duration:.6,stagger:.12,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:{trigger:'.activity-list',start:'clamp(top 88%)',once:true}});
      document.querySelectorAll('.data-wire').forEach(wire=>{
        const length=wire.getTotalLength();
        gsap.fromTo(wire,{strokeDasharray:length,strokeDashoffset:length},{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:'.data-journey',start:'clamp(top 85%)',end:'clamp(top 48%)',scrub:.45}});
      });
      const track=document.querySelector('.mds-recorrido');
      gsap.fromTo(track.querySelector('span'),{scaleX:0},{scaleX:1,ease:'none',scrollTrigger:{trigger:track,start:'clamp(top 80%)',end:'clamp(top 40%)',scrub:.35}});
      document.querySelectorAll('.proyecto .galeria').forEach((gallery,i)=>{
        assemble(gallery,gallery,{y:75,rotationY:desktop?(i?18:-18):0,rotationX:desktop?10:4,z:desktop?-120:0,transformPerspective:1400,rotation:i?3:-3,scale:.96,opacity:.45});
      });
      if(desktop) {
        gsap.timeline({scrollTrigger:{trigger:'.foody-stage',start:'clamp(top 90%)',end:'clamp(center 55%)',scrub:.7}})
          .from('.food-recipe',{x:95,y:55,rotation:-9,rotationY:-22,z:-100,ease:'none'},0)
          .from('.food-social',{x:-70,y:100,rotation:9,rotationY:22,z:100,ease:'none'},0);
      }
      gsap.from('.contacto h2',{yPercent:30,opacity:.3,duration:.9,ease:'power4.out',clearProps:'transform,opacity',scrollTrigger:{trigger:'.contacto',start:'clamp(top 88%)',once:true}});
      return ()=>focusCleanups.forEach(cleanup=>cleanup());
    });
  }
  toggle.addEventListener('click',()=>{manualOff=!manualOff;try{localStorage.setItem('portfolio-motion',manualOff?'off':'on');}catch{}build();});
  preference.addEventListener('change',build);
  function launch(){
    if(!opening||manualOff||preference.matches||location.hash||scrollY>50){opening?.remove();build();return;}
    opening.hidden=false;
    const mark=opening.querySelector('.opening-mark');
    const cursor=opening.querySelector('.opening-cursor');
    const flood=opening.querySelector('.opening-flood');
    const size=Math.hypot(innerWidth,innerHeight)*2;
    gsap.set(flood,{width:size,height:size});
    const destination=document.querySelector('.cabecera .marca').getBoundingClientRect();
    const source=mark.getBoundingClientRect();
    let done=false,watchdog;
    const skip=()=>finishOpening(true);
    const keyboard=event=>{if(event.key==='Escape'||event.key==='Tab')skip();};
    finishOpening=(start=true)=>{
      if(done)return;done=true;clearTimeout(watchdog);
      openingTimeline?.kill();opening.remove();
      window.removeEventListener('wheel',skip);window.removeEventListener('touchstart',skip);
      window.removeEventListener('keydown',keyboard);window.removeEventListener('resize',skip);
      finishOpening=null;
      if(start)build();
    };
    opening.querySelector('button').addEventListener('click',skip,{once:true});
    opening.addEventListener('click',skip,{once:true});
    window.addEventListener('wheel',skip,{passive:true,once:true});
    window.addEventListener('touchstart',skip,{passive:true,once:true});
    window.addEventListener('keydown',keyboard);
    window.addEventListener('resize',skip,{once:true});
    watchdog=setTimeout(skip,4000);
    openingTimeline=gsap.timeline({onComplete:skip});
    openingTimeline.from(mark,{rotationY:-32,rotationX:12,z:-100,transformPerspective:900,opacity:.3,duration:.65,ease:'power4.out'})
      .fromTo(cursor,{x:Math.min(innerWidth*.32,360),y:Math.min(innerHeight*.28,220),rotation:-16,opacity:0},{x:-3,y:-3,rotation:0,opacity:1,duration:.85,ease:'power3.inOut'},.2)
      .to(cursor,{scale:.82,duration:.1,ease:'power2.out'},1.05)
      .to(mark,{scale:.94,duration:.1,ease:'power2.out'},1.05)
      .to(cursor,{scale:1,opacity:0,duration:.25,ease:'power2.out'},1.15)
      .set(flood,{opacity:1},1.12)
      .to(flood,{scale:1,duration:.9,ease:'power3.inOut'},1.12)
      .to(mark,{color:'#173f35',duration:.12,ease:'power2.out'},1.25)
      .to(mark.querySelector('span'),{color:'#6c8b46',duration:.12,ease:'power2.out'},1.25)
      .to(mark,{x:destination.x+destination.width/2-source.x-source.width/2,y:destination.y+destination.height/2-source.y-source.height/2,scale:destination.height/source.height,duration:.8,ease:'power3.inOut'},1.25)
      .to(opening,{opacity:0,duration:.25,ease:'power2.out'},1.95);
  }
  launch();
  let frame;
  const refresh=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>ScrollTrigger.refresh());};
  if('ResizeObserver'in window){const observer=new ResizeObserver(refresh);document.querySelectorAll('.mds-feature,.studio-content').forEach(element=>observer.observe(element));}
  document.fonts?.ready.then(refresh);window.addEventListener('load',refresh,{once:true});
})();
