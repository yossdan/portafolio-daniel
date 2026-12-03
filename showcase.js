(() => {
  'use strict';
  const reduced = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  function transition(panel) {
    if (!window.gsap || reduced()) return;
    gsap.killTweensOf(panel);
    gsap.fromTo(panel, {opacity:.35, y:14}, {opacity:1,y:0,duration:.38,ease:'power3.out',clearProps:'transform,opacity'});
    const wire = panel.querySelector('.relation-wire');
    if (wire) {
      const length = wire.getTotalLength();
      gsap.fromTo(wire,{strokeDasharray:length,strokeDashoffset:length},{strokeDashoffset:0,duration:.7,ease:'power2.out',clearProps:'strokeDasharray,strokeDashoffset'});
    }
  }
  const openViews = new Map();
  document.querySelectorAll('[data-studio]').forEach(studio => {
    const list=studio.querySelector('.studio-tabs');
    const buttons=[...list.querySelectorAll('[data-view]')];
    const panels=[...studio.querySelectorAll('.studio-panel')];
    list.setAttribute('role','tablist');
    list.hidden=false;
    function open(id, animate=true) {
      const selected=buttons.find(button=>button.dataset.view===id);
      if(!selected) return;
      if(window.gsap){
        const targets=panels.flatMap(panel=>[panel,...panel.querySelectorAll('.relation-wire')]);
        gsap.killTweensOf(targets);
        gsap.set(targets,{clearProps:'transform,opacity,strokeDasharray,strokeDashoffset'});
      }
      buttons.forEach(button=>{
        const active=button===selected;
        button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;
      });
      panels.forEach(panel=>{panel.hidden=panel.id!==id;});
      if(animate) transition(document.getElementById(id));
    }
    buttons.forEach((button,index)=>{
      const id=button.dataset.view;
      button.id=id+'-tab';button.setAttribute('role','tab');button.setAttribute('aria-controls',id);
      const panel=document.getElementById(id);
      panel.setAttribute('role','tabpanel');panel.tabIndex=0;panel.setAttribute('aria-labelledby',button.id);
      button.addEventListener('click',()=>open(id));
      button.addEventListener('keydown',event=>{
        let next=index;
        if(event.key==='ArrowRight'||event.key==='ArrowDown')next=(index+1)%buttons.length;
        else if(event.key==='ArrowLeft'||event.key==='ArrowUp')next=(index-1+buttons.length)%buttons.length;
        else if(event.key==='Home')next=0;else if(event.key==='End')next=buttons.length-1;else return;
        event.preventDefault();open(buttons[next].dataset.view,false);buttons[next].focus();
      });
      openViews.set(id,()=>{open(id);button.focus({preventScroll:true});});
    });
    studio.classList.add('is-ready');open(buttons[0].dataset.view,false);
  });
  document.querySelectorAll('[data-open-view]').forEach(button=>button.addEventListener('click',()=>openViews.get(button.dataset.openView)?.()));
  const save=document.getElementById('food-save');
  save.addEventListener('click',()=>{const active=save.getAttribute('aria-pressed')!=='true';save.setAttribute('aria-pressed',String(active));save.querySelector('span').textContent=active?'Receta guardada':'Guardar receta';document.getElementById('food-status').textContent=active?'Guardada solo durante esta visita.':'Receta quitada de los favoritos de ejemplo.';});
  const follow=document.getElementById('food-follow');
  follow.addEventListener('click',()=>{const active=follow.getAttribute('aria-pressed')!=='true';follow.setAttribute('aria-pressed',String(active));follow.textContent=active?'Siguiendo · Demo':'Seguir en esta demo';});
  let captureStep=0, format='Acceso vehicular';
  const form=document.getElementById('toyota-form');
  const status=document.getElementById('capture-status');
  const back=document.getElementById('capture-back');
  const next=document.getElementById('capture-next');
  function showStep(focus=true) {
    form.querySelectorAll('[data-capture-step]').forEach(panel=>{panel.hidden=Number(panel.dataset.captureStep)!==captureStep;});
    document.querySelectorAll('.capture-steps li').forEach((item,i)=>{if(i===captureStep)item.setAttribute('aria-current','step');else item.removeAttribute('aria-current');});
    back.hidden=captureStep===0;next.textContent=captureStep===2?'Volver al inicio':'Continuar';
    status.textContent='';
    const panel=form.querySelector(`[data-capture-step="${captureStep}"]`);
    transition(panel);
    if(focus)(panel.querySelector('input:not(:disabled),select:not(:disabled),textarea:not(:disabled)')||next).focus({preventScroll:true});
  }
  document.querySelectorAll('[data-format]').forEach(button=>button.addEventListener('click',()=>{
    format=button.dataset.format;captureStep=0;document.getElementById('toyota-format-name').textContent=format;
    document.querySelectorAll('[data-format-fields]').forEach(panel=>{
      panel.hidden=panel.dataset.formatFields!==format;
      panel.querySelectorAll('input,textarea').forEach(input=>{input.disabled=panel.hidden;});
    });
    showStep(false);openViews.get('toyota-captura')();
  }));
  // Disable fields from other formats, so hidden fields never block validation.
  form.querySelectorAll('[data-format-fields][hidden] input,[data-format-fields][hidden] textarea').forEach(input=>{input.disabled=true;});
  function oilTotal(){const total=Number(form.elements.aceiteA.value)+Number(form.elements.aceiteB.value);document.getElementById('oil-total').value=String(total);return total;}
  form.elements.aceiteA.addEventListener('input',oilTotal);form.elements.aceiteB.addEventListener('input',oilTotal);
  form.noValidate=true;
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const panel=form.querySelector(`[data-capture-step="${captureStep}"]`);
    const invalid=[...panel.querySelectorAll('input,select,textarea')].find(input=>!input.disabled && (!input.checkValidity() || (input.name==='vin'&&!/^\d{6}$/.test(input.value)) || (input.name==='incidencia'&&!input.value.trim())));
    if(invalid){status.textContent=invalid.name==='vin'?'Escribe los seis dígitos del VIN para continuar.':'Revisa el campo señalado antes de continuar.';invalid.setAttribute('aria-invalid','true');invalid.focus();return;}
    panel.querySelectorAll('[aria-invalid]').forEach(input=>input.removeAttribute('aria-invalid'));
    if(captureStep===1){
      const details=format==='Acceso vehicular'?`VIN de ejemplo: ${form.elements.vin.value}`:format==='Control de aceite'?`Aceite: ${oilTotal()} litros`:form.elements.incidencia.value;
      document.getElementById('capture-review').textContent=`${format}\n${form.elements.caseta.value} · ${form.elements.turno.value}\n${details}`;
    }
    captureStep=(captureStep+1)%3;showStep();
  });
  back.addEventListener('click',()=>{captureStep=Math.max(0,captureStep-1);showStep();});
  document.getElementById('access-filter').addEventListener('change',event=>{
    let count=0;document.querySelectorAll('[data-access]').forEach(row=>{row.hidden=event.target.value!=='all'&&event.target.value!==row.dataset.access;if(!row.hidden)count++;});
    document.getElementById('access-count').textContent=`${count} registros de demostración`;
  });
  document.getElementById('report-form').addEventListener('submit',event=>{
    event.preventDefault();const {desde,hasta}=event.target.elements;
    const output=document.getElementById('report-status');
    if(desde.value>hasta.value){output.textContent='La fecha de inicio debe ser anterior o igual a la fecha final.';desde.focus();return;}
    const included=desde.value<='2024-06-18'&&hasta.value>='2024-06-18';
    output.textContent=included?'3 registros ficticios: 2 dentro de planta y 1 con salida. Esta maqueta no genera reportes de la empresa.':'No hay registros de ejemplo en ese período. Prueba con el 18 de junio de 2024.';
  });
  next.disabled=false;
  document.querySelector('#report-form button[type=submit]').disabled=false;
  const dialect=document.getElementById('sql-dialect'),city=document.getElementById('city-type'),code=document.getElementById('sql-output');
  function sql(){
    const pg=dialect.value==='postgres';const id=pg?'INTEGER GENERATED BY DEFAULT AS IDENTITY':'INTEGER AUTO_INCREMENT';
    return `-- Ejemplo ficticio de ExcelSQL · ${pg?'PostgreSQL':'MySQL'}\nCREATE TABLE clientes (\n  id ${id} PRIMARY KEY,\n  nombre VARCHAR(120) NOT NULL,\n  ciudad ${city.value==='text'?'TEXT':'VARCHAR(120)'},\n  activo BOOLEAN NOT NULL\n);\n\nCREATE TABLE pedidos (\n  id ${id} PRIMARY KEY,\n  cliente_id INTEGER NOT NULL,\n  total DECIMAL(10,2),\n  FOREIGN KEY (cliente_id) REFERENCES clientes(id)\n);\n\nINSERT INTO clientes (id, nombre, ciudad, activo) VALUES\n  (1, 'Cliente A', 'Mérida', TRUE),\n  (2, 'Cliente B', 'Campeche', TRUE),\n  (3, 'Cliente C', 'Valladolid', FALSE);\n\nINSERT INTO pedidos (id, cliente_id, total) VALUES\n  (1, 1, 1499.99),\n  (2, 2, 850.00);\n${pg?"\n-- Actualizar las secuencias después de los IDs explícitos.\nSELECT setval(pg_get_serial_sequence('clientes', 'id'), 3);\nSELECT setval(pg_get_serial_sequence('pedidos', 'id'), 2);\n":''}`;
  }
  function renderSQL(){code.textContent=sql();document.getElementById('download-sql').href=`examples/excelsql-${dialect.value}-${city.value}.sql`;document.querySelector('[data-city-type]').textContent=city.value==='text'?'TEXT':'VARCHAR';}
  dialect.addEventListener('change',()=>{renderSQL();document.getElementById('sql-status').textContent=`Ejemplo actualizado para ${dialect.selectedOptions[0].textContent}.`;});city.addEventListener('change',renderSQL);renderSQL();
  document.getElementById('download-sql').addEventListener('click',()=>{
    document.getElementById('sql-status').textContent='Se preparó la descarga del SQL ficticio. No se conecta a ninguna base de datos.';
  });
})();
