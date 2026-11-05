(() => {
  'use strict';
  const $=(q,root=document)=>root.querySelector(q), $$=(q,root=document)=>[...root.querySelectorAll(q)];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
  const header=$('.site-header'), menu=$('#mobile-menu'), menuTrigger=$('.menu-toggle');
  const closeMenu=()=>{menu.close();menuTrigger?.setAttribute('aria-expanded','false');document.body.style.overflow=''};
  menuTrigger?.addEventListener('click',()=>{menu.showModal();menuTrigger.setAttribute('aria-expanded','true');document.body.style.overflow='hidden'});
  $('.drawer-close',menu)?.addEventListener('click',closeMenu);
  menu?.addEventListener('close',()=>{document.body.style.overflow='';menuTrigger.setAttribute('aria-expanded','false')});
  menu?.addEventListener('click',e=>{if(e.target===menu){const r=menu.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right)closeMenu()}});
  $$('a',menu).forEach(a=>a.addEventListener('click',closeMenu));
  const reveal=$$('.reveal');
  if(!reduced){
    document.documentElement.classList.add('motion-active');
    const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible');else e.target.classList.remove('visible')}),{threshold:.07,rootMargin:'0px 0px -20px 0px'});
    reveal.forEach(e=>io.observe(e));
    $$('.hero-stat').forEach(stat=>{
      let active=false,countFrame=0;
      const countObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
        if(entry.isIntersecting&&entry.intersectionRatio>=.5&&!active){
          active=true;const start=performance.now(),number=$('[data-count]',stat);
          const count=now=>{const progress=Math.min(1,(now-start)/1100),ease=1-Math.pow(1-progress,3);number.textContent='+'+Math.round(Number(number.dataset.count)*ease);if(progress<1)countFrame=requestAnimationFrame(count)};
          countFrame=requestAnimationFrame(count);
        }else if(!entry.isIntersecting){active=false;cancelAnimationFrame(countFrame)}
      }),{threshold:[0,.1,.5]});
      countObserver.observe(stat);
    });
  }
  const parallaxes=$$('[data-parallax]');const hero=$('.hero'),historyScene=$('.history-scene');let raf=0;
  const refresh=()=>{
    raf=0;header?.classList.toggle('solid',hero ? hero.getBoundingClientRect().bottom<=header.offsetHeight : true);
    if(reduced)return;
    if(historyScene){
      const r=historyScene.getBoundingClientRect();
      if(r.bottom>-100&&r.top<innerHeight+120){
        const progress=Math.max(0,Math.min(1,(innerHeight*.96-r.top)/(innerHeight*.74)));
        const travel=(1-progress)*(innerWidth<=600?30:58);
        historyScene.style.setProperty('--history-travel',`${travel.toFixed(2)}px`);
      }
    }

    if(hero){const r=hero.getBoundingClientRect();if(r.bottom>0)hero.style.setProperty('--hero-shift',`${Math.min(150,scrollY*.2)}px`)}
    for(const el of parallaxes){const r=el.getBoundingClientRect();if(r.bottom< -100||r.top>innerHeight+100)continue;const progress=(innerHeight/2-(r.top+r.height/2))/innerHeight;const strength=Number(el.dataset.parallax)||45;el.style.setProperty('--parallax',`${Math.max(-48,Math.min(48,progress*strength))}px`)}
  };
  const request=()=>{if(!raf)raf=requestAnimationFrame(refresh)};
  addEventListener('scroll',request,{passive:true});addEventListener('resize',request);refresh();
  if(fine&&!reduced){
    $$('[data-tilt]').forEach(el=>{el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.setProperty('--tilt-x',`${-y*2.2}deg`);el.style.setProperty('--tilt-y',`${x*2.2}deg`)});el.addEventListener('pointerleave',()=>{el.style.setProperty('--tilt-x','0deg');el.style.setProperty('--tilt-y','0deg')})});
  }
  // The opening photographs dissolve, with direct controls and a pause option.
  const heroSlides=$$('.hero-slide'),dots=$$('.hero-dot'),pause=$('.hero-pause');let heroIndex=0,paused=false;
  const showHero=i=>{heroIndex=(i+heroSlides.length)%heroSlides.length;heroSlides.forEach((s,j)=>{s.classList.toggle('active',j===heroIndex);s.setAttribute('aria-hidden',String(j!==heroIndex))});dots.forEach((b,j)=>{b.classList.toggle('active',j===heroIndex);b.setAttribute('aria-pressed',String(j===heroIndex))})};
  dots.forEach((b,i)=>b.addEventListener('click',()=>showHero(i)));
  pause?.addEventListener('click',()=>{paused=!paused;pause.setAttribute('aria-pressed',String(paused));pause.setAttribute('aria-label',paused?'Reanudar cambio de imágenes':'Pausar cambio de imágenes');pause.innerHTML=paused?'<svg class="icon" viewBox="0 0 24 24"><path d="m8 5 11 7-11 7Z"/></svg>':'<svg class="icon" viewBox="0 0 24 24"><path d="M9 5v14M15 5v14"/></svg>'});
  if(heroSlides.length>1)setInterval(()=>{if(!paused&&!document.hidden&&hero.getBoundingClientRect().bottom>100)showHero(heroIndex+1)},3000);
  // Editorial project carousel. The same controls work by keyboard, touch and mouse.
  const stage=$('.project-stage');let projectIndex=0;
  const projectData=stage ? (window.SINNER_PROJECTS||[]).slice(0,Number(stage.dataset.limit)||5) : (window.SINNER_PROJECTS||[]);
  const scenes=$$('.project-scene'),thumbs=$$('.project-thumb');
  const showProject=i=>{
    if(!projectData.length)return;projectIndex=(i+projectData.length)%projectData.length;const p=projectData[projectIndex];
    scenes.forEach((e,j)=>{e.classList.toggle('active',j===projectIndex);e.setAttribute('aria-hidden',String(j!==projectIndex))});thumbs.forEach((e,j)=>{e.classList.toggle('active',j===projectIndex);e.setAttribute('aria-pressed',String(j===projectIndex))});
    const panel=$('.project-panel');$('.project-title').textContent=p.title;$('.project-description').textContent=p.description;$('.project-category').textContent=p.category;$('.project-count').textContent=`${String(projectIndex+1).padStart(2,'0')} / ${String(projectData.length).padStart(2,'0')}`;
    if(!reduced){panel.classList.remove('soft-change');void panel.offsetWidth;panel.classList.add('soft-change');panel.addEventListener('animationend',()=>panel.classList.remove('soft-change'),{once:true})}
    $('.project-open').href=p.url;
  };
  $('.project-prev')?.addEventListener('click',()=>showProject(projectIndex-1));$('.project-next')?.addEventListener('click',()=>showProject(projectIndex+1));
  thumbs.forEach((b,i)=>b.addEventListener('click',()=>showProject(i)));
  stage?.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();showProject(projectIndex+1)}if(e.key==='ArrowLeft'){e.preventDefault();showProject(projectIndex-1)}});
  if(stage){let start=null;const media=$('.project-media');media.addEventListener('pointerdown',e=>{start={x:e.clientX,y:e.clientY};stage.classList.add('dragging')});media.addEventListener('pointerup',e=>{if(start){const x=e.clientX-start.x,y=e.clientY-start.y;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.25)showProject(projectIndex+(x<0?1:-1))}start=null;stage.classList.remove('dragging')});media.addEventListener('pointercancel',()=>{start=null;stage.classList.remove('dragging')});if(fine&&!reduced){media.addEventListener('pointermove',e=>{const r=media.getBoundingClientRect();media.style.setProperty('--mouse-x',`${((e.clientX-r.left)/r.width-.5)*-12}px`);media.style.setProperty('--mouse-y',`${((e.clientY-r.top)/r.height-.5)*-9}px`)});media.addEventListener('pointerleave',()=>{media.style.setProperty('--mouse-x','0px');media.style.setProperty('--mouse-y','0px');start=null;stage.classList.remove('dragging')})}}
  // Interiors have their own single-image sequence, separate from the five projects.
  const interiorData=window.SINNER_INTERIORS||[],interiorCarousel=$('.interior-carousel');let interiorIndex=0;
  const showInterior=i=>{
    if(!interiorCarousel||!interiorData.length)return;
    interiorIndex=(i+interiorData.length)%interiorData.length;const p=interiorData[interiorIndex];
    $$('.interior-scene').forEach((e,j)=>{e.classList.toggle('active',j===interiorIndex);e.setAttribute('aria-hidden',String(j!==interiorIndex))});
    $$('.interior-dot').forEach((e,j)=>{e.classList.toggle('active',j===interiorIndex);e.setAttribute('aria-pressed',String(j===interiorIndex))});
    $('.interior-title').textContent=p.title;$('.interior-description').textContent=p.description;
    $('.interior-count').textContent=`${String(interiorIndex+1).padStart(2,'0')} / ${String(interiorData.length).padStart(2,'0')}`;
    $('.interior-open').dataset.imageIndex=String(interiorIndex);
  };
  $('.interior-prev')?.addEventListener('click',()=>showInterior(interiorIndex-1));$('.interior-next')?.addEventListener('click',()=>showInterior(interiorIndex+1));
  $$('.interior-dot').forEach((b,i)=>b.addEventListener('click',()=>showInterior(i)));
  interiorCarousel?.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();showInterior(interiorIndex+1)}if(e.key==='ArrowLeft'){e.preventDefault();showInterior(interiorIndex-1)}});
  if(interiorCarousel){
    let hover=false,start=null,suppressClick=false;
    interiorCarousel.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hover=true});interiorCarousel.addEventListener('pointerleave',()=>hover=false);
    const frame=$('.interior-frame');
    frame.addEventListener('pointerdown',e=>start={x:e.clientX,y:e.clientY});
    frame.addEventListener('pointerup',e=>{if(start){const x=e.clientX-start.x,y=e.clientY-start.y;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.25){suppressClick=true;showInterior(interiorIndex+(x<0?1:-1))}}start=null});
    frame.addEventListener('pointercancel',()=>start=null);
    frame.addEventListener('click',e=>{if(suppressClick){e.preventDefault();e.stopPropagation();suppressClick=false}},true);
    if(!reduced)setInterval(()=>{const r=frame.getBoundingClientRect();if(!document.hidden&&!hover&&!interiorCarousel.contains(document.activeElement)&&r.bottom>0&&r.top<innerHeight)showInterior(interiorIndex+1)},4800);
  }
  const galleries={projects:projectData,interiors:interiorData};let galleryData=projectData;
  const lightbox=$('#lightbox');let imageIndex=0,priorOverflow='';
  const updateImage=i=>{imageIndex=(i+galleryData.length)%galleryData.length;const p=galleryData[imageIndex];$('.lightbox-image').src=`assets/${p.image}.webp`;$('.lightbox-image').alt=`${p.title}. Fotografía de referencia.`;$('.lightbox-title').textContent=p.title;$('.lightbox-number').textContent=`${imageIndex+1} / ${galleryData.length}`};
  const openImage=(i,group='projects')=>{galleryData=galleries[group]||projectData;updateImage(i);priorOverflow=document.body.style.overflow;document.body.style.overflow='hidden';lightbox.showModal()};
  $$('[data-image-index]').forEach(b=>b.addEventListener('click',()=>openImage(Number(b.dataset.imageIndex),b.dataset.gallery||'projects')));
  $('.lightbox-close')?.addEventListener('click',()=>lightbox.close());lightbox?.addEventListener('close',()=>{document.body.style.overflow=priorOverflow});
  $('.lightbox-prev')?.addEventListener('click',()=>updateImage(imageIndex-1));$('.lightbox-next')?.addEventListener('click',()=>updateImage(imageIndex+1));
  lightbox?.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();updateImage(imageIndex+1)}if(e.key==='ArrowLeft'){e.preventDefault();updateImage(imageIndex-1)}});
  $$('.filter-button').forEach(b=>b.addEventListener('click',()=>{const f=b.dataset.filter;$$('.filter-button').forEach(e=>{e.classList.toggle('active',e===b);e.setAttribute('aria-pressed',String(e===b))});$$('.gallery-item').forEach(e=>{e.hidden=f!=='all'&&e.dataset.category!==f});request()}));
  const modal=$('#info-modal');
  const messages={
    contacto:['Conversemos sobre tu proyecto','En la página final, este acceso abrirá el WhatsApp comercial de Sinner. En esta propuesta visual, el número está pendiente de confirmación.'],
    video:['Una mirada por dentro','Este espacio está preparado para incorporar un recorrido en video de una vivienda de Sinner. La imagen actual es una referencia de estilo; el video se agregará cuando la empresa comparta su material.'],
    formulario:['Formulario de demostración','Este formulario es una muestra del diseño y no envía ni almacena datos. En la versión final, la consulta llegará al destino que acuerde Sinner.'],
    privacidad:['Sobre esta propuesta','Prototipo visual de Sinner. Las fotografías, los nombres de las viviendas y las descripciones ampliadas son ilustrativos. Los datos de contacto y el contenido comercial se confirmarán con la empresa antes de su publicación definitiva. El formulario no recopila datos.'],
    fuentes:['Fotografías de referencia','Las imágenes de esta propuesta provienen de Unsplash y Pexels. No corresponden a obras realizadas por Sinner. Se reemplazarán por material autorizado de la empresa.']
  };
  const openInfo=type=>{const [title,body]=messages[type]||messages.privacidad;$('#modal-title').textContent=title;$('#modal-body').textContent=body;$('#photo-credits').hidden=type!=='fuentes';modal.showModal()};
  $$('[data-demo]').forEach(b=>b.addEventListener('click',()=>openInfo(b.dataset.demo)));
  // Demo fields are deliberately not inside an HTML form: no native submission,
  // including when JavaScript is disabled or fails before this handler runs.
  $$('.contact-form').forEach(group=>{
    $('[data-preview-form]',group)?.addEventListener('click',()=>{
      const valid=$$('input,select,textarea',group).every(field=>field.reportValidity());
      if(valid)openInfo('formulario');
    });
  });
  $$('.close-info').forEach(b=>b.addEventListener('click',()=>modal.close()));
  modal?.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
  $$('.faq-item').forEach(item=>item.addEventListener('toggle',()=>{if(item.open)$$('.faq-item').filter(e=>e!==item).forEach(e=>e.open=false)}));

  // Native workflow carousel, with a lightweight entrance and accessible pagination.
  const workflow=$('.workflow-section'),workflowTrack=$('.workflow-track');
  if(workflow&&workflowTrack){
    const cards=$$('.workflow-card',workflow),pageDots=$$('.workflow-dot',workflow),status=$('.workflow-status',workflow);
    let current=0,scrollFrame=0;
    const updatePage=()=>{
      scrollFrame=0;
      const position=workflowTrack.scrollLeft;
      let nearest=0,distance=Infinity;
      cards.forEach((card,i)=>{const delta=Math.abs(card.offsetLeft-workflowTrack.offsetLeft-position);if(delta<distance){nearest=i;distance=delta}});
      current=nearest;
      pageDots.forEach((dot,i)=>{if(i===current)dot.setAttribute('aria-current','step');else dot.removeAttribute('aria-current')});
      status.textContent=`Etapa ${current+1} de ${cards.length}`;
    };
    const goTo=i=>{const card=cards[Math.max(0,Math.min(cards.length-1,i))];workflowTrack.scrollTo({left:card.offsetLeft-workflowTrack.offsetLeft,behavior:reduced?'instant':'smooth'})};
    pageDots.forEach((dot,i)=>dot.addEventListener('click',()=>goTo(i)));
    workflowTrack.addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(updatePage)},{passive:true});
    workflowTrack.addEventListener('keydown',e=>{
      if(innerWidth>=1100)return;
      if(e.key==='ArrowRight'){e.preventDefault();goTo(current+1)}
      if(e.key==='ArrowLeft'){e.preventDefault();goTo(current-1)}
      if(e.key==='Home'){e.preventDefault();goTo(0)}
      if(e.key==='End'){e.preventDefault();goTo(cards.length-1)}
    });
    addEventListener('resize',updatePage);
    if(!reduced&&'IntersectionObserver' in window){
      workflow.classList.add('workflow-motion');
      const workflowObserver=new IntersectionObserver(entries=>entries.forEach(entry=>entry.target.classList.toggle('is-visible',entry.isIntersecting)),{threshold:.12,rootMargin:'0px 0px -20px 0px'});
      cards.forEach(card=>workflowObserver.observe(card));
    }
    updatePage();
  }
})();
