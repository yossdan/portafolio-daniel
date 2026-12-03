(() => {
  'use strict';
  const {gsap,ScrollTrigger}=window;
  if(!gsap||!ScrollTrigger)return;
  gsap.registerPlugin(ScrollTrigger);
  let media;
  const opening=document.getElementById('opening');
  let openingTimeline,finishOpening;
  function build(){
    media?.revert();
    document.documentElement.dataset.motion='on';
    media=gsap.matchMedia();
    media.add({desktop:'(min-width: 900px) and (min-height: 740px)',mobile:'(max-width: 899px), (max-height: 739px)',finePointer:'(hover: hover) and (pointer: fine)'},context=>{
      const desktop=context.conditions.desktop;
      const intro=gsap.timeline({defaults:{ease:'power4.out'}});
      intro.from('.hero-letter',{yPercent:55,rotationX:-85,rotationY:-12,z:-100,opacity:.2,duration:.9,stagger:{amount:.3,ease:'power2.out'},clearProps:'transform,opacity'})
        .from('.hero-rol',{y:26,rotationX:16,opacity:.4,duration:.8,clearProps:'transform,opacity'},.18)
        .from('.introduccion',{y:16,opacity:.4,duration:.7,clearProps:'transform,opacity'},.28)
        .from('.acciones',{opacity:.35,duration:.6,clearProps:'opacity'},.34);
      // Each project leaves the stack in a different direction as the work opens up.
      const heroMotion=gsap.timeline({scrollTrigger:{trigger:desktop?'.presentacion':'.hero-stack',start:desktop?'top top':'top 55%',end:desktop?'+=520':'bottom top',pin:desktop&&innerHeight>=740,pinSpacing:true,scrub:.8}})
        .to('.hero-layer-toyota',{y:desktop?-95:-40,x:desktop?-45:-6,rotation:desktop?-12:-9,rotationY:-16,z:desktop?90:-35,ease:'none'},0)
        .to('.hero-layer-excel',{y:desktop?-35:-12,x:desktop?35:6,rotation:desktop?9:7,rotationY:12,z:desktop?45:-60,ease:'none'},0)
        .to('.hero-layer-flowy',{y:desktop?45:25,rotation:-7,rotationX:12,z:desktop?120:20,ease:'none'},0);
      gsap.from('.encabezado-seccion h2',{x:desktop?-65:-20,opacity:.3,duration:.9,ease:'power4.out',clearProps:'transform,opacity',scrollTrigger:{trigger:'.encabezado-seccion',start:'top 90%',once:true}});
      const focusCleanups=[];
      const stack=document.querySelector('.hero-stack');
      let scrollHeld=false,scrollReleaseTimer;
      const releaseScroll=()=>{clearTimeout(scrollReleaseTimer);if(scrollHeld)heroMotion.scrollTrigger?.getTween()?.play();scrollHeld=false;};
      const holdScroll=event=>{
        if(!event.target.closest('a'))return;
        clearTimeout(scrollReleaseTimer);scrollHeld=true;heroMotion.scrollTrigger?.getTween()?.pause();
      };
      const deferScroll=()=>{if(scrollHeld)scrollReleaseTimer=setTimeout(releaseScroll,250);};
      stack.addEventListener('pointerdown',holdScroll,{passive:true});
      stack.addEventListener('click',releaseScroll);
      window.addEventListener('pointerup',deferScroll,{passive:true});
      window.addEventListener('pointercancel',releaseScroll,{passive:true});
      focusCleanups.push(()=>{
        clearTimeout(scrollReleaseTimer);stack.removeEventListener('pointerdown',holdScroll);
        stack.removeEventListener('click',releaseScroll);window.removeEventListener('pointerup',deferScroll);
        window.removeEventListener('pointercancel',releaseScroll);
      });
      if(desktop&&context.conditions.finePointer){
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
      const assemble=(element,trigger,vars,immediate=false)=>{
        if(!element)return;
        const {transformPerspective,...motion}=vars;
        // Perspective is a camera setting, not an entrance property to tween to zero.
        if(transformPerspective)gsap.set(element,{transformPerspective});
        const tween=gsap.from(element,{...motion,duration:desktop?1.15:1,ease:'power4.out',clearProps:'transform,opacity',scrollTrigger:immediate?undefined:{trigger,start:'clamp(top 88%)',once:true}});
        let pressing=false,releaseTimer;
        const settle=()=>{clearTimeout(releaseTimer);pressing=false;tween.progress(1).pause();tween.scrollTrigger?.kill();};
        const focus=()=>{if(!pressing)settle();};
        const press=event=>{
          if(!event.target.closest('button,a,input,select,textarea,summary,[role="tab"]'))return;
          pressing=true;clearTimeout(releaseTimer);tween.pause();
        };
        // Freeze under the finger; only restore the final position after the click lands.
        const release=()=>{if(pressing)releaseTimer=setTimeout(settle,250);};
        const clicked=()=>{if(pressing)settle();};
        const controls=element.closest('a')||element;
        controls.addEventListener('focusin',focus);
        controls.addEventListener('pointerdown',press,{passive:true});
        controls.addEventListener('click',clicked);
        window.addEventListener('pointerup',release,{passive:true});
        window.addEventListener('pointercancel',release,{passive:true});
        focusCleanups.push(()=>{
          clearTimeout(releaseTimer);controls.removeEventListener('focusin',focus);
          controls.removeEventListener('pointerdown',press);controls.removeEventListener('click',clicked);
          window.removeEventListener('pointerup',release);window.removeEventListener('pointercancel',release);
        });
      };
      // The inner card arrives; the outer link owns the independent scroll motion.
      document.querySelectorAll('.hero-card').forEach((card,i)=>{
        const alreadyVisible=card.parentElement.getBoundingClientRect().top<innerHeight*.88;
        assemble(card,card.parentElement,{x:(i%2?1:-1)*(desktop?45:16),y:65,rotationX:26,rotationY:i%2?22:-22,z:-150,opacity:.3,transformPerspective:1400,delay:desktop?[0,.08,.13][i]:0},alreadyVisible);
      });
      document.querySelectorAll('.indice-proyectos a').forEach((link,i)=>{
        assemble(link,link,{y:26,rotationX:-28,z:-45,opacity:.45,transformOrigin:'50% 100%',delay:desktop?[0,.04,.07,.1,.12,.14][i]:0});
      });
      document.querySelectorAll('.case-heading').forEach(heading=>{
        assemble(heading.children[0],heading,{rotationX:desktop?24:20,y:55,opacity:.35,transformOrigin:'50% 100%'});
        assemble(heading.children[1],heading,{rotationY:desktop?-12:-8,x:desktop?45:0,y:35,opacity:.5});
      });
      document.querySelectorAll('.case-stage').forEach((stage,i)=>{
        const studio=stage.querySelector('.studio');
        assemble(studio,stage,{rotationX:desktop?18:14,rotationY:desktop?(i?-16:16):(i?-12:12),z:desktop?-180:-100,y:desktop?100:55,scale:.96,opacity:.5,transformOrigin:'50% 80%'});
        // Independent planes meet inside the window; controls settle on interaction.
        assemble(studio.querySelector('.studio-bar'),stage,{rotationX:-38,y:-26,z:50,opacity:.3,transformOrigin:'50% 0%',delay:.1});
        assemble(studio.querySelector('.studio-tabs'),stage,{rotationY:desktop?-55:0,rotationX:desktop?0:-40,x:desktop?-26:0,y:desktop?0:-16,z:-65,opacity:.3,transformOrigin:desktop?'0% 50%':'50% 0%',delay:.18});
        assemble(studio.querySelector('.studio-content'),stage,{rotationY:i?-14:14,rotationX:8,y:40,z:-120,opacity:.3,delay:.26});
      });
      assemble(document.querySelector('.mds-feature-header'),'.mds-feature-header',{rotationX:30,y:50,opacity:.4,transformPerspective:1400,transformOrigin:'50% 100%'});
      assemble(document.querySelector('.mds-demo'),'.mds-demo',{rotationX:desktop?16:12,rotationY:desktop?0:-10,y:desktop?70:50,z:desktop?-120:-100,opacity:.5,transformPerspective:1600});
      gsap.from('.activity-list li',{x:30,opacity:.2,duration:.6,stagger:.12,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:{trigger:'.activity-list',start:'clamp(top 88%)',once:true}});
      const theater=document.querySelector('.data-theater');
      theater.classList.add('is-spatial');
      focusCleanups.push(()=>theater.classList.remove('is-spatial'));
      gsap.timeline({scrollTrigger:{trigger:theater,start:'clamp(top 35%)',end:'clamp(bottom 75%)',scrub:.45,invalidateOnRefresh:true}})
        .fromTo('.data-cube',{rotationY:-12,rotationX:8},{rotationY:0,rotationX:0,duration:.3,ease:'power2.out'})
        .to('.data-cube',{rotationY:-90,rotationX:-6,duration:.7,ease:'power2.inOut'},.5)
        .to('.data-cube',{rotationX:0,duration:.2},1.2)
        .to('.data-cube',{rotationY:-180,rotationX:8,duration:.7,ease:'power2.inOut'},1.6)
        .to('.data-cube',{rotationX:0,duration:.2},2.3);
      const track=document.querySelector('.mds-recorrido');
      track.querySelectorAll('li').forEach((paper,i)=>{
        assemble(paper,paper,{rotationY:(i%2?-1:1)*(desktop?60:48),rotationX:8,z:-90,y:35,opacity:.45});
      });
      document.querySelectorAll('.proyecto .galeria').forEach((gallery,i)=>{
        assemble(gallery,gallery,{y:75,rotationY:desktop?(i?18:-18):(i?14:-14),rotationX:desktop?10:12,z:desktop?-120:-90,transformPerspective:1400,rotation:desktop?(i?3:-3):0,scale:.96,opacity:.45});
      });
      if(desktop) {
        gsap.timeline({scrollTrigger:{trigger:'.foody-stage',start:'clamp(top 90%)',end:'clamp(center 55%)',scrub:.7}})
          .from('.food-recipe',{x:95,y:55,rotation:-9,rotationY:-22,z:-100,ease:'none'},0)
          .from('.food-social',{x:-70,y:100,rotation:9,rotationY:22,z:100,ease:'none'},0);
      }
      if(!desktop){
        document.querySelectorAll('.food-phone').forEach((phone,i)=>{
          assemble(phone,phone,{rotationY:i?18:-18,rotationX:12,z:-110,y:55,scale:.96,opacity:.5,transformPerspective:1100});
        });
      }
      document.querySelectorAll('.food-phone').forEach(phone=>{
        const photo=phone.querySelector('img');
        assemble(photo,phone,{rotationX:18,rotationY:-12,y:28,z:-70,scale:1.08,opacity:.5,transformPerspective:1000,delay:.2});
      });
      document.querySelectorAll('.proyecto-descripcion').forEach(description=>{
        assemble(description,description,{rotationX:-24,y:35,z:-65,opacity:.4,transformPerspective:1200,transformOrigin:'50% 0%'});
      });
      document.querySelectorAll('.servicios article').forEach((service,i)=>{
        assemble(service,service,{rotationY:(i%2?-1:1)*(desktop?24:18),rotationX:8,z:-65,y:35,opacity:.4});
      });
      assemble(document.querySelector('.sobre-mi h2'),'.sobre-mi',{rotationX:32,y:45,z:-75,opacity:.4,transformOrigin:'50% 100%'});
      assemble(document.querySelector('.contacto'),'.contacto',{rotationX:24,z:-150,y:65,scale:.96,opacity:.6,transformPerspective:1600,transformOrigin:'50% 70%'});
      return ()=>focusCleanups.forEach(cleanup=>cleanup());
    });
  }
  function launch(){
    const deepLink=location.hash&&!['#inicio','#contenido'].includes(location.hash);
    if(!opening||deepLink||scrollY>50){opening?.remove();build();return;}
    opening.hidden=false;
    const openingWidth=innerWidth,openingScroll=scrollY;
    const mark=opening.querySelector('.opening-mark');
    const flight=opening.querySelector('.opening-flight');
    const layers=opening.querySelectorAll('.opening-depth');
    const faces=opening.querySelectorAll('.opening-face');
    const cursor=opening.querySelector('.opening-cursor');
    const flood=opening.querySelector('.opening-flood');
    const ripples=opening.querySelectorAll('.opening-ripples span');
    const orbits=opening.querySelectorAll('.opening-orbits span');
    const homeMark=document.querySelector('.cabecera .marca');
    const originalVisibility=homeMark.style.visibility;
    homeMark.style.visibility='hidden';
    const diameter=Math.hypot(innerWidth,innerHeight)*1.08;
    gsap.set(flood,{width:diameter,height:diameter,scale:.025});
    gsap.set(layers,{z:i=>-(i+1)*7});
    gsap.set(mark,{rotationY:-42,rotationX:18,z:-80,scale:.94});
    gsap.set(ripples,{scale:.22,rotationX:60,rotationZ:i=>i?-22:22});
    gsap.set(orbits,{rotationX:i=>[62,-58,70][i],rotationY:i=>[-28,32,12][i],rotationZ:i=>[20,-35,70][i],scale:.8});
    // This is an actual SVG on every screen, not a mouse-only cursor effect.
    const cursorX=Math.min(innerWidth*.27,300,innerWidth/2-64);
    const cursorY=Math.min(innerHeight*.23,190);
    gsap.set(cursor,{x:cursorX,y:cursorY,rotation:-18,opacity:1});
    let done=false,revealed=false,watchdog;
    const reveal=()=>{if(revealed)return;revealed=true;build();};
    const skip=()=>finishOpening?.(true);
    const keyboard=event=>{if(event.key==='Escape'||event.key==='Tab')skip();};
    const scrolled=()=>{if(Math.abs(scrollY-openingScroll)>8)skip();};
    const resized=()=>{
      if(Math.abs(innerWidth-openingWidth)>1){skip();return;}
      // Mobile browser bars change height without changing the page orientation.
      const size=Math.hypot(innerWidth,innerHeight)*1.08;
      gsap.set(flood,{width:size,height:size});
    };
    const visibility=()=>{
      clearTimeout(watchdog);
      if(document.hidden){openingTimeline?.pause();return;}
      openingTimeline?.play();
      watchdog=setTimeout(skip,4500);
    };
    finishOpening=(start=true)=>{
      if(done)return;done=true;clearTimeout(watchdog);
      openingTimeline?.kill();opening.remove();
      homeMark.style.visibility=originalVisibility;
      window.removeEventListener('wheel',skip);window.removeEventListener('scroll',scrolled);
      window.removeEventListener('keydown',keyboard);window.removeEventListener('resize',resized);
      document.removeEventListener('visibilitychange',visibility);
      finishOpening=null;
      if(start&&!revealed)reveal();
    };
    opening.querySelector('button').addEventListener('click',skip,{once:true});
    window.addEventListener('wheel',skip,{passive:true,once:true});
    window.addEventListener('scroll',scrolled,{passive:true});
    window.addEventListener('keydown',keyboard);
    window.addEventListener('resize',resized);
    document.addEventListener('visibilitychange',visibility);
    // Logo -> cursor impact -> waves -> header. The page starts under the fading curtain.
    openingTimeline=gsap.timeline({defaults:{ease:'power3.out'},paused:document.hidden,onComplete:skip});
    openingTimeline.addLabel('impact',1.28).addLabel('handoff',1.86)
      .to(mark,{rotationY:0,rotationX:0,z:0,scale:1,duration:.85},0)
      .to(layers,{z:i=>-(i+1)*2,duration:.65},.18)
      .to(orbits,{opacity:.65,scale:1,rotationZ:i=>[80,35,120][i],duration:.95,stagger:.06},0)
      .to(cursor,{x:-4,y:-3,rotation:0,duration:.85,ease:'power3.inOut'},.2)
      .to(cursor,{scale:.84,duration:.1},'impact')
      .to(mark,{z:-24,rotationX:-6,rotationY:5,scale:.96,duration:.12},'impact')
      .to(mark,{z:0,rotationX:0,rotationY:0,scale:1,duration:.4},'impact+=.12')
      .to(cursor,{scale:1,duration:.12},'impact+=.12')
      .to(cursor,{x:28,y:22,opacity:0,duration:.3},'impact+=.35')
      .to(orbits,{rotationX:0,rotationY:0,scale:1.45,opacity:0,duration:.7,stagger:.04},'impact')
      .set(ripples,{opacity:.8},'impact+=.03')
      .to(ripples,{scale:1.6,rotationX:0,rotationZ:0,duration:.9,stagger:.08},'impact+=.03')
      .to(ripples,{opacity:0,duration:.55,stagger:.08},'impact+=.23')
      .set(flood,{opacity:1},'impact+=.16')
      .to(flood,{scale:1,duration:.86,ease:'power3.inOut'},'impact+=.16')
      .to(faces[0],{opacity:0,duration:.2},'handoff-=.08')
      .to(faces[1],{opacity:1,duration:.2},'handoff-=.08')
      .to(layers,{opacity:0,duration:.18},'handoff')
      .to(flight,{
        x:()=>{const rect=homeMark.getBoundingClientRect();return rect.x+rect.width/2-innerWidth/2;},
        y:()=>{const rect=homeMark.getBoundingClientRect();return rect.y+rect.height/2-innerHeight/2;},
        scale:()=>homeMark.getBoundingClientRect().width/mark.offsetWidth,
        duration:.8,ease:'power3.inOut'
      },'handoff')
      .call(reveal,[],2.19)
      .to('.opening-curtain',{opacity:0,duration:.4},2.19)
      .to('.opening-skip',{opacity:0,duration:.2},2.4);
    visibility();
  }
  launch();
  let frame;
  const refresh=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>ScrollTrigger.refresh());};
  if('ResizeObserver'in window){const observer=new ResizeObserver(refresh);document.querySelectorAll('.mds-feature,.studio-content').forEach(element=>observer.observe(element));}
  document.fonts?.ready.then(refresh);window.addEventListener('load',refresh,{once:true});
})();
