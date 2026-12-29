(() => {
'use strict';
const init = () => {
 const original = document.getElementById('directoryAddPerson');
 if (!original || document.getElementById('rrhhServerDialog')) return;
 const api='/rrhh/trabajadores';
 const style=document.createElement('style');
 style.textContent=`#rrhhServerDialog{width:min(850px,94vw);max-height:90vh;border:1px solid #cbd9e8;border-radius:16px;padding:24px;color:#18334e;background:white;box-shadow:0 20px 70px #0004}#rrhhServerDialog::backdrop{background:#142b46a0}#rrhhServerDialog [hidden]{display:none!important}#rrhhServerDialog .rw-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}#rrhhServerDialog label{display:flex;flex-direction:column;gap:5px;font-weight:600;font-size:13px}#rrhhServerDialog input,#rrhhServerDialog select,#rrhhServerDialog textarea{width:100%;box-sizing:border-box;padding:10px;border:1px solid #c5d5e8;border-radius:8px;background:white;color:#18334e}#rrhhServerDialog .rw-full{grid-column:1/-1}#rrhhServerDialog button{padding:10px 15px;border:1px solid #c5d5e8;border-radius:8px;background:#f1f6fc;color:#18334e;cursor:pointer}#rrhhServerDialog button.rw-primary{background:#176b45;color:white;border-color:#176b45}#rrhhServerDialog button:disabled{opacity:.5;cursor:default}#rrhhServerDialog .rw-nav{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0}#rrhhServerDialog .rw-nav span{flex:1;padding:9px;background:#edf3fa;border-radius:8px;text-align:center;font-size:13px}#rrhhServerDialog .rw-nav .active{background:#155a98;color:white}#rrhhServerDialog .rw-footer{display:flex;gap:8px;justify-content:flex-end;margin-top:20px;flex-wrap:wrap}#rrhhServerDialog .rw-error{color:#a12626;white-space:pre-wrap}#rrhhServerDialog .rw-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 0;border-bottom:1px solid #dce5ee}#rrhhServerDialog pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit}#rrhhServerDialog h2{margin:0 0 8px}#rrhhServerDialog .rw-organizacion>label{grid-column:auto;min-width:0;width:100%;box-sizing:border-box}@media(max-width:600px){#rrhhServerDialog .rw-grid{grid-template-columns:1fr}}`;
 style.textContent += `
 #rrhhServerDialog .rw-summary{display:grid;gap:12px}
 #rrhhServerDialog .rw-summary-card{min-width:0;border:1px solid #dce5ee;border-radius:12px;background:#f8fbff;padding:14px 16px}
 #rrhhServerDialog .rw-summary-card h3{margin:0 0 10px;font-size:15px;color:#155a98}
 #rrhhServerDialog .rw-summary-card dl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px 16px;margin:0}
 #rrhhServerDialog .rw-summary-card dt{font-size:12px;font-weight:600;color:#435d75}
 #rrhhServerDialog .rw-summary-card dd{margin:3px 0 0;font-size:14px;line-height:1.4;overflow-wrap:anywhere}
 @media(max-width:720px){#rrhhServerDialog .rw-summary-card dl{grid-template-columns:repeat(2,minmax(0,1fr))}}
 @media(max-width:440px){#rrhhServerDialog .rw-summary-card dl{grid-template-columns:minmax(0,1fr)}}
`;
 style.textContent += `
 #rrhhServerDialog .rw-results-toolbar{display:flex;justify-content:flex-end;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 12px}
 #rrhhServerDialog .rw-results-body{display:grid;gap:12px}
 #rrhhServerDialog .rw-result-success,#rrhhServerDialog .rw-worker-row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
 #rrhhServerDialog .rw-result-success{padding:15px 16px;border:1px solid #b5dac6;border-radius:12px;background:#ecf8f1;color:#135336}
 #rrhhServerDialog .rw-result-success small,#rrhhServerDialog .rw-worker-row small{display:block;margin-top:4px;font-size:13px}
 #rrhhServerDialog .rw-result-list{border:1px solid #dce5ee;border-radius:12px;overflow:hidden}
 #rrhhServerDialog .rw-result-list h3{margin:0;padding:12px 16px;background:#eef4fa;font-size:15px}
 #rrhhServerDialog .rw-worker-row{padding:12px 16px;border-top:1px solid #e4edf5}
 #rrhhServerDialog .rw-worker-row small,#rrhhServerDialog .rw-result-note,#rrhhServerDialog .rw-history-entry small{color:#435d75}
 #rrhhServerDialog .rw-result-note{padding:0 16px}
 #rrhhServerDialog .rw-result-list>button{margin:0 16px 12px}
 #rrhhServerDialog .rw-result-pagination{margin:0}
 #rrhhServerDialog .rw-result-pagination span{margin-right:auto;font-size:13px}
 #rrhhServerDialog .rw-worker-identity{border-radius:12px;background:#173b58;color:white;padding:15px 16px;overflow-wrap:anywhere}
 #rrhhServerDialog .rw-worker-identity h3{margin:4px 0;font-size:22px}
 #rrhhServerDialog .rw-worker-identity small,#rrhhServerDialog .rw-worker-identity span{color:#dfebf5;font-size:13px}
 #rrhhServerDialog .rw-history-entry{display:grid;gap:4px;padding:8px 0;border-top:1px solid #dce5ee}
 #rrhhServerDialog .rw-history-entry p{margin:0;overflow-wrap:anywhere}
`;
 style.textContent += `
 :is(#rrhhServerDialog,#przRegisteredDocuments,#przDocumentsModal) .rw-date-field{position:relative;min-width:0}
 :is(#rrhhServerDialog,#przRegisteredDocuments,#przDocumentsModal) .rw-date-field input{padding-right:94px}
 :is(#rrhhServerDialog,#przRegisteredDocuments,#przDocumentsModal) .rw-date-field input::-webkit-calendar-picker-indicator{display:none}
 :is(#rrhhServerDialog,#przRegisteredDocuments,#przDocumentsModal) .rw-date-field .rw-calendar-toggle{position:absolute;right:4px;top:26px;padding:4px 7px;border:1px solid #c5d5e8;border-radius:8px;background:#f1f6fc;color:#18334e;font-size:12px;cursor:pointer}
 :is(#rrhhServerDialog,#przRegisteredDocuments,#przDocumentsModal) .rw-calendar{margin-top:6px;padding:10px;border:1px solid #c5d5e8;border-radius:10px;background:#f8fbff}
 :is(#rrhhServerDialog,#przRegisteredDocuments,#przDocumentsModal) .rw-calendar[hidden]{display:none!important}
 :is(#rrhhServerDialog,#przRegisteredDocuments,#przDocumentsModal) .rw-calendar-nav{display:grid;grid-template-columns:minmax(0,1fr) minmax(74px,.65fr);gap:6px}
 :is(#rrhhServerDialog,#przRegisteredDocuments,#przDocumentsModal) .rw-calendar-nav select{min-width:0;width:100%;box-sizing:border-box;padding:6px;border:1px solid #c5d5e8;border-radius:8px;background:white;color:#18334e;font-size:13px}
 :is(#rrhhServerDialog,#przRegisteredDocuments,#przDocumentsModal) .rw-calendar-hint{margin:6px 0 0;font-size:12px;color:#435d75}
 :is(#rrhhServerDialog,#przRegisteredDocuments,#przDocumentsModal) .rw-calendar-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;margin-top:7px;text-align:center}
 :is(#rrhhServerDialog,#przRegisteredDocuments,#przDocumentsModal) .rw-calendar-grid span{font-size:11px;padding:3px 0}
 :is(#rrhhServerDialog,#przRegisteredDocuments,#przDocumentsModal) .rw-calendar-grid button{padding:5px 0;min-width:0;border:1px solid #c5d5e8;border-radius:8px;background:white;color:#18334e;font-size:12px;cursor:pointer}
 :is(#rrhhServerDialog,#przRegisteredDocuments,#przDocumentsModal) .rw-calendar-grid button[aria-pressed="true"]{background:#155a98;color:white}
 `;
 style.textContent += `
 #rrhhServerDialog:has(.rw-directory-list){padding:0;overflow:hidden;max-height:90dvh;display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto minmax(0,1fr);font-family:inherit;border-radius:20px}
 #rrhhServerDialog:has(.rw-directory-list):not([open]){display:none}
 #rrhhServerDialog:has(.rw-directory-list) #rwTitle{grid-area:1/1;margin:0;align-self:center;padding:20px 0 20px 24px;font-size:21px;letter-spacing:-.4px}
 #rrhhServerDialog:has(.rw-directory-list) #rwList{display:contents}
 #rrhhServerDialog:has(.rw-directory-list) #rwList>.rw-results-toolbar{grid-area:1/2;margin:0;padding:14px 22px 14px 10px}
 #rrhhServerDialog .rw-directory-list{grid-area:2/1/3/3;overflow:auto;overscroll-behavior:contain;background:#f5f8fa;padding:18px 24px 22px;border-top:1px solid #e1e9ef}
 #rrhhServerDialog .rw-directory-list .rw-result-list{background:white;border-color:#dfe8ee;border-radius:14px}
 #rrhhServerDialog .rw-directory-list .rw-worker-row{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:14px;padding:16px 18px}
 #rrhhServerDialog .rw-worker-row strong{font-size:16px;overflow-wrap:anywhere}
 #rrhhServerDialog .rw-worker-row small{color:#536d80;font-variant-numeric:tabular-nums}
 #rrhhServerDialog .rw-worker-avatar{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:#e3f1eb;color:#176343;font-size:15px;font-weight:700}
 #rrhhServerDialog .rw-worker-row button{background:white;color:#155a98;border-color:#c9dceb;font-weight:600;white-space:nowrap}
 #rrhhServerDialog .rw-worker-row button:hover{background:#eaf3fc}
 #rrhhServerDialog .rw-directory-list button:focus-visible{outline:2px solid #155a98;outline-offset:2px}
 @media(max-width:520px){
 #rrhhServerDialog:has(.rw-directory-list) #rwTitle{font-size:18px;padding-left:14px}
 #rrhhServerDialog:has(.rw-directory-list) #rwList>.rw-results-toolbar{padding-right:12px}
 #rrhhServerDialog .rw-directory-list{padding:12px}
 #rrhhServerDialog .rw-directory-list .rw-worker-row{grid-template-columns:36px minmax(0,1fr);gap:8px 12px;padding:14px}
 #rrhhServerDialog .rw-worker-avatar{width:36px;height:36px;font-size:13px}
 #rrhhServerDialog .rw-worker-row button{grid-column:2;justify-self:start;min-height:42px}
 }
 `;
 document.head.append(style);
 const d=document.createElement('dialog');d.id='rrhhServerDialog';
 d.innerHTML=`<h2 id="rwTitle">Registrar trabajador</h2><div id="rwMessage" role="status" aria-live="polite" class="rw-error"></div><form id="rwForm" novalidate><div class="rw-nav" id="rwNav"></div><div id="rwFields"></div><div class="rw-footer"><button type="button" id="rwCancel">Cancelar</button><button type="button" id="rwBack">Anterior</button><button type="button" id="rwNext" class="rw-primary">Siguiente</button><button type="submit" id="rwSave" class="rw-primary" hidden>Guardar ficha</button></div></form><section id="rwList" hidden></section>`;
 document.body.append(d); const q=id=>d.querySelector('#'+id), f=q('rwForm'); let step=0,busy=false,users=[],listPage=1;
 const groups=[
 [['usuario_id','Usuario SAVIA PRZ (opcional)','select',[]],['nombres','Nombres','text',150],['apellido_paterno','Primer apellido','text',80],['apellido_materno','Segundo apellido','text',80],['rut','RUT','text',15],['fecha_nacimiento','Fecha de nacimiento','date'],['email','Correo institucional','email',255],['telefono','Teléfono institucional','tel',30]],
 [['area','Área de desempeño','select',[]],['cargo','Cargo o función principal','text',255],['dependencia', 'Dependencia', 'select', []],['jefatura_directa','Jefatura directa','text',255],['cargo_jefe_inmediato', 'Cargo del jefe inmediato', 'text', 255],['numero_dependientes','Número de personas que dependen de este trabajador','number'],['formacion','Profesión o formación','text',255]],
 [['tipo_vinculo','Tipo de contrato','select',[['codigo_trabajo','Código del Trabajo'],['honorarios','Honorarios']]],['tipo_contrato','Modalidad de contrato','select',[['indefinido','Indefinido'],['plazo_fijo','Plazo fijo']]],['tipo_jornada','Jornada laboral','select',[['full_time','Full time'],['part_time','Part time']]],['detalle_part_time','Detalle Part Time','select',[['a_llamada','A llamada'],['30_hrs','30 horas'],['20_hrs','20 horas'],['otro','Otro']]],['otra_jornada','Especificar jornada','text',110],['estado_vinculo','Estado contractual','select',[['vigente','Vigente (confirmado)'],['terminado','Finalizado (confirmado)'],['suspendido','Suspendido (confirmado)'],['por_verificar','Pendiente de documentación']]],['situacion_administrativa','Situación administrativa','select',[['normal','En funciones'],['vacaciones','Vacaciones'],['permiso','Permiso'],['licencia','Licencia (sin detalle médico)'],['otra','Otra situación']]],['fecha_ingreso','Fecha de ingreso a la institución','date'],['fecha_inicio','Fecha de inicio contractual','date'],['fecha_termino','Fecha de término contractual','date'],['fecha_desvinculacion','Fecha de desvinculación efectiva','date']],
 [['observacion','Observación interna (no se exporta)','textarea',1000]]];
 let editingId = null;
 const names=['Datos personales','Organización','Contrato','Confirmación']; const panels=[];
 groups.forEach((group,i)=>{const p=document.createElement('section');p.className='rw-grid';if(i===1)p.classList.add('rw-organizacion');p.hidden=i!==0;panels.push(p);q('rwFields').append(p);group.forEach(([name,label,type,extra])=>{const l=document.createElement('label');l.textContent=label;const el=document.createElement(type==='select'?'select':type==='textarea'?'textarea':'input');el.name=name;if(el.tagName==='INPUT')el.type=type;if(typeof extra==='number')el.maxLength=extra;if(name==='numero_dependientes'){el.min='0';el.max='65535';el.step='1';el.placeholder='Ej. 0, 3, 10';}if(type==='select'){el.add(new Option(name==='usuario_id'?'Registro manual (sin usuario)':'Seleccione…',''));for(const [v,t] of extra)el.add(new Option(t,v));}if(['usuario_id','nombres','observacion'].includes(name))l.className='rw-full';l.append(el);p.append(type==='date'?dateField(l, el, label):l);});});
 function dateField(label, input, name, scope = d) {
    const wrapper = document.createElement('div');
    wrapper.className = 'rw-date-field';
    const calendar = document.createElement('div');
    calendar.className = 'rw-calendar';
    calendar.id = 'rw-calendar-' + input.name;
    calendar.hidden = true;

    const toggle = button('Calendario', () => {
        if (!calendar.hidden) {
            close();
            return;
        }
        if (input.disabled) return;
        scope.querySelectorAll('.rw-calendar-toggle[aria-expanded="true"]').forEach(open => open.click());
        const now = new Date();
        const [selectedYear, selectedMonth] = input.value.split('-').map(Number);
        const firstYear = Math.min(1900, selectedYear || 1900);
        const lastYear = Math.max(now.getFullYear() + 30, selectedYear || 0);
        year.replaceChildren(...Array.from({length: lastYear - firstYear + 1}, (_, index) => {
            const value = lastYear - index;
            return new Option(String(value), String(value));
        }));
        year.value = String(selectedYear || now.getFullYear());
        month.value = String(selectedMonth ? selectedMonth - 1 : now.getMonth());
        renderDays();
        calendar.hidden = false;
        toggle.setAttribute('aria-expanded', 'true');
        toggle.setAttribute('aria-label', 'Cerrar calendario para ' + name.toLowerCase());
        month.focus();
    });
    toggle.className = 'rw-calendar-toggle';
    toggle.setAttribute('aria-label', 'Abrir calendario para ' + name.toLowerCase());
    toggle.setAttribute('aria-controls', calendar.id);
    toggle.setAttribute('aria-expanded', 'false');

    const navigation = document.createElement('div');
    navigation.className = 'rw-calendar-nav';
    const month = document.createElement('select');
    const year = document.createElement('select');
    month.setAttribute('aria-label', 'Mes de ' + name.toLowerCase());
    year.setAttribute('aria-label', 'Año de ' + name.toLowerCase());
    const monthFormat = new Intl.DateTimeFormat('es-CL', {month: 'long'});
    for (let index = 0; index < 12; index++) {
        month.add(new Option(monthFormat.format(new Date(2024, index, 1)), String(index)));
    }

    const days = document.createElement('div');
    days.className = 'rw-calendar-grid';
    const hint = document.createElement('p');
    hint.className = 'rw-calendar-hint';
    hint.textContent = 'Elige el día para completar la fecha.';
    const fullDate = new Intl.DateTimeFormat('es-CL', {dateStyle: 'full'});

    function isoDate(day) {
        return [year.value.padStart(4, '0'), String(Number(month.value) + 1).padStart(2, '0'), String(day).padStart(2, '0')].join('-');
    }

    function applyDate(value) {
        input.value = value;
        input.dispatchEvent(new Event('change', {bubbles: true}));
    }

    function changeCalendarPeriod() {
        if (input.value) {
            const [, , day] = input.value.split('-').map(Number);
            const lastDay = new Date(Number(year.value), Number(month.value) + 1, 0).getDate();
            applyDate(isoDate(Math.min(day, lastDay)));
        }
        renderDays();
    }

    function renderDays() {
        const currentYear = Number(year.value);
        const currentMonth = Number(month.value);
        const startingDay = (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7;
        const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
        hint.hidden = Boolean(input.value);
        days.replaceChildren();
        for (const weekday of ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do']) {
            const cell = document.createElement('span');
            cell.textContent = weekday;
            days.append(cell);
        }
        for (let index = 0; index < startingDay; index++) days.append(document.createElement('span'));
        for (let day = 1; day <= totalDays; day++) {
            const iso = isoDate(day);
            const dateButton = button(String(day), () => {
                applyDate(iso);
                days.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
                dateButton.setAttribute('aria-pressed', 'true');
                hint.hidden = true;
            });
            dateButton.setAttribute('aria-label', fullDate.format(new Date(currentYear, currentMonth, day)));
            dateButton.setAttribute('aria-pressed', String(input.value === iso));
            days.append(dateButton);
        }
    }
    function close() {
        calendar.hidden = true;
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Abrir calendario para ' + name.toLowerCase());
    }
    month.addEventListener('change', changeCalendarPeriod);
    year.addEventListener('change', changeCalendarPeriod);
    calendar.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        close();
        toggle.focus();
    });
    navigation.append(month, year);
    calendar.append(navigation, hint, days);
    wrapper.append(label, toggle, calendar);
    return wrapper;
 }

 const summary=document.createElement('div');summary.className='rw-full rw-summary';panels[3].prepend(summary);const senior=document.createElement('p');senior.className='rw-full';panels[2].append(senior);
 const el=n=>f.elements.namedItem(n), val=n=>el(n).value.trim(); const msg=t=>q('rwMessage').textContent=t||'';
 const rutPattern = /^(?:[1-9]\d{5,7}|[1-9]\d?(\.\d{3}){2})-?[\dK]$/;
 const rutInput = el('rut');
 rutInput.placeholder = 'Ej. 12.345.678-5';
 style.textContent += `#rrhhServerDialog .rw-field-status{font-size:12px;line-height:1.4}
 #rrhhServerDialog input[data-state]{border-color:var(--field-color);outline-color:var(--field-color)}
 #rrhhServerDialog input[data-state]:focus{outline:2px solid var(--field-color);outline-offset:1px}
 #rrhhServerDialog input[data-state="valid"]{--field-color:#176b45}
 #rrhhServerDialog input[data-state="invalid"]{--field-color:#a12626}
 #rrhhServerDialog input[data-state]+.rw-field-status{color:var(--field-color)}`;

 function attachStatus(input, validate, success) {
    const status = document.createElement('span');
    status.className = 'rw-field-status';
    status.id = 'rw-' + input.name + '-status';
    status.setAttribute('role', 'status');
    input.setAttribute('aria-describedby', status.id);
    input.after(status);
    function update(event, result) {
        const value = input.value.trim();
        const error = result ?? validate(value);
        input.toggleAttribute('aria-busy', error === 'pending');
        if (error === 'pending') {
            status.hidden = false;
            status.textContent = 'Comprobando disponibilidad…';
            delete input.dataset.state;
            input.setAttribute('aria-invalid', 'false');
            return;
        }
        const message = !value ? '' : error ? '✕ ' + error : '✓ ' + success;
        if (status.textContent !== message) status.textContent = message;
        status.hidden = !value;
        if (value) input.dataset.state = error ? 'invalid' : 'valid';
        else delete input.dataset.state;
        input.setAttribute('aria-invalid', String(Boolean(error)));
    }
    input.addEventListener('input', update);
    input.addEventListener('change', update);
    update();
    return update;
 }

 const emailInput = el('email');
 let emailTimer;
 let emailCheck = 0;
 const updateEmailStatus = attachStatus(emailInput, value => {
    clearTimeout(emailTimer);
    const check = ++emailCheck;
    if (!value) return '';
    if (emailInput.validity.typeMismatch || value.length > 255) return 'Ingresa una dirección de correo válida.';
    emailTimer = setTimeout(async () => {
        try {
            const result = await request(api + '/verificar-correo', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({email: value, trabajador_id: editingId, usuario_id: val('usuario_id') || null}),
            });
            if (check === emailCheck) updateEmailStatus(null, result.disponible ? '' : 'Este correo ya está registrado en SAVIA.');
        } catch (error) {
            if (check === emailCheck) updateEmailStatus(null, error.fields?.email?.[0] || 'No se pudo comprobar el correo. Vuelve a intentarlo.');
        }
    }, 350);
    return 'pending';
 }, 'Correo disponible');

 const updateRutStatus = attachStatus(rutInput, rutError, 'RUT válido');
 rutInput.addEventListener('blur', () => {
    const rut = rutInput.value.trim().toUpperCase();
    if (!rutPattern.test(rut)) return;
    const compact = rut.replace(/[.-]/g, '');
    const body = compact.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    rutInput.value = body + '-' + compact.slice(-1);
 });

 function rutError(value) {
    const rut = value.trim().toUpperCase();
    if (!rut) return '';
    if (!rutPattern.test(rut)) {
        return 'Ingresa el RUT completo con su dígito verificador. Ejemplo: 12.345.678-5.';
    }
    const compact = rut.replace(/[.-]/g, '');
    let sum = 0;
    for (let i = 0; i < compact.length - 1; i++) {
        sum += Number(compact[compact.length - 2 - i]) * (2 + i % 6);
    }
    const check = (11 - sum % 11) % 11;
    return compact.slice(-1) === (check === 10 ? 'K' : String(check))
        ? '' : 'El dígito verificador del RUT no coincide. Revisa el número y el último carácter.';
 }

 const phone = el('telefono');
 phone.placeholder = 'Ej. +56 9 5488 9944';
 phone.autocomplete = 'tel';
 phone.inputMode = 'tel';
 const updatePhoneStatus = attachStatus(phone, value => !value ||
    /^(?:\+56)?[1-9]\d{8}$/.test(value.replace(/[\s().-]/g, ''))
        ? '' : 'Ingresa 9 dígitos. Puedes incluir el prefijo +56.', 'Formato de teléfono válido');

 function formatPhone(value) {
    const compact = value.replace(/[\s().-]/g, '');
    const match = compact.match(/^(\+56)?(\d{9})$/);
    if (!match) return value;
    const [, country, number] = match;
    const first = number.startsWith('9') || number.startsWith('2') ? 1 : 2;
    return [country, number.slice(0, first), number.slice(first, -4), number.slice(-4)].filter(Boolean).join(' ');
 }

 phone.addEventListener('input', () => {
    const before = phone.value.slice(0, phone.selectionStart).replace(/\D/g, '').length;
    const formatted = formatPhone(phone.value);
    if (formatted === phone.value) return;
    phone.value = formatted;
    let cursor = 0;
    while (cursor < formatted.length && formatted.slice(0, cursor).replace(/\D/g, '').length < before) cursor++;
    phone.setSelectionRange(cursor, cursor);
 });
 let areas = new Map();
 let catalogRequest;

 function updateDependencias() {
    const select = el('dependencia');
    const previous = select.value;
    const options = areas.get(val('area')) || [];
    const placeholder = !val('area')
        ? 'Selecciona un área primero'
        : options.length ? 'Seleccione...' : 'Sin dependencias activas';

    select.replaceChildren(new Option(placeholder, ''), ...options.map(name => new Option(name, name)));
    select.value = options.includes(previous) ? previous : '';
    select.disabled = !options.length;
 }

 async function loadAreas(existingArea = '', existingDependency = '') {
    catalogRequest?.abort();
    const controller = new AbortController();
    catalogRequest = controller;
    areas = new Map();
    const select = el('area');
    select.replaceChildren(new Option('Cargando áreas...', ''));
    select.disabled = true;
    updateDependencias();

    try {
        const catalog = await request(api + '/areas', {signal: controller.signal});
        areas = new Map(catalog.map(area => [area.nombre, area.dependencias]));
        if (existingArea && !areas.has(existingArea)) areas.set(existingArea, []);
        if (existingArea && existingDependency && !areas.get(existingArea).includes(existingDependency)) {
            areas.get(existingArea).push(existingDependency);
        }
        select.replaceChildren(new Option('Seleccione...', ''), ...Array.from(areas.keys(), name => new Option(name, name)));
        select.value = existingArea;
        updateDependencias();
        el('dependencia').value = existingDependency;
        select.disabled = false;
    } catch (error) {
        if (controller.signal.aborted) return;
        select.replaceChildren(new Option('Catálogo no disponible', ''));
        if (existingArea) {
            areas.set(existingArea, existingDependency ? [existingDependency] : []);
            select.add(new Option(existingArea, existingArea, true, true));
            select.disabled = false;
            updateDependencias();
            el('dependencia').value = existingDependency;
        }
        msg('No se pudo cargar el catálogo de áreas. ' + error.message);
    }
 }
 el('area').addEventListener('change', updateDependencias);
 function conditional()
 {
    const codigo=val('tipo_vinculo')==='codigo_trabajo';
    const modalidad=el('tipo_contrato');
    modalidad.disabled=!codigo;
    modalidad.parentElement.hidden=!codigo;
    if(!codigo)modalidad.value='';
    const labor=codigo;
    const part=labor&&val('tipo_jornada')==='part_time';
    const other=part&&val('detalle_part_time')==='otro';
    for(const [n,show] of [['tipo_jornada',labor],['detalle_part_time',part],['otra_jornada',other],['fecha_termino',val('tipo_contrato')!=='indefinido']])
        {
            const e=el(n);e.disabled=!show;
            (e.closest('.rw-date-field') || e.parentElement).hidden=!show;
            if(!show)
                e.value='';
        }
        senior.textContent = 'Antigüedad institucional: ' +
        calcularAntiguedad(
            val('fecha_ingreso'),
            val('fecha_desvinculacion')
        );
 }

 function renderSummary() {
    const sections = groups.slice(0, 3).map((group, index) => {
        const card = document.createElement('section');
        card.className = 'rw-summary-card';
        const heading = document.createElement('h3');
        heading.textContent = names[index];
        const list = document.createElement('dl');

        for (const [name, label] of group) {
            const field = el(name);
            const value = val(name);
            if (field.disabled || !value) continue;

            const item = document.createElement('div');
            const term = document.createElement('dt');
            term.textContent = label;
            const detail = document.createElement('dd');
            detail.textContent = field.selectedOptions?.[0]?.textContent ?? value;
            item.append(term, detail);
            list.append(item);
        }

        if (!list.childElementCount) return null;
        card.append(heading, list);
        return card;
    });

    summary.replaceChildren(...sections.filter(Boolean));
 }
 function showStep(i){step=i;d.querySelectorAll('.rw-calendar-toggle[aria-expanded="true"]').forEach(toggle=>toggle.click());conditional();panels.forEach((p,j)=>p.hidden=j!==i);q('rwNav').replaceChildren(...names.map((n,j)=>{const s=document.createElement('span');s.textContent=(j+1)+'. '+n;if(j===i)s.className='active';return s;}));q('rwBack').hidden=i===0;q('rwNext').hidden=i===3;q('rwSave').hidden=i!==3;if(i===3)renderSummary();}
 function valid(i) {
    if (i === 0 && emailInput.hasAttribute('aria-busy')) {
        showStep(0);
        emailInput.focus();
        return false;
    }
    if (i === 0 && emailInput.dataset.state === 'invalid') {
        showStep(0);
        emailInput.focus();
        return false;
    }
    if (i === 0) {
        const error = rutError(rutInput.value);
        if (error) {
            showStep(0);
            msg(error);
            rutInput.focus();
            return false;
        }
    }
    for (const field of panels[i].querySelectorAll('input,select,textarea')) {
        if (field.disabled || field.checkValidity()) continue;
        const label = field.labels?.[0]?.textContent.trim() || 'este campo';
        showStep(i);
        msg(field.type === 'email'
            ? 'Ingresa una dirección de correo válida.'
            : field.type === 'date'
                ? 'Ingresa una fecha válida para ' + label.toLowerCase() + '.'
                : 'Revisa el valor de «' + label + '».');
        field.focus();
        return false;
    }
    return true;
 }
 async function request(url,opts={}){const headers={'Accept':'application/json',...opts.headers};const meta=document.querySelector('meta[name="csrf-token"]');const cookie=document.cookie.split('; ').find(x=>x.startsWith('XSRF-TOKEN='));if(meta?.content)headers['X-CSRF-TOKEN']=meta.content;else if(cookie)headers['X-XSRF-TOKEN']=decodeURIComponent(cookie.slice(11));const res=await fetch(url,{...opts,headers,credentials:'same-origin',cache:'no-store'});const data=await res.json().catch(()=>null);if(!res.ok||!data||res.redirected){const e=new Error(data?.errors?Object.values(data.errors).flat().join('\n'):res.status===419?'Sesión vencida. Recarga SAVIA PRZ.':res.status===403?'No tienes permiso para gestionar trabajadores.':`Error HTTP ${res.status}. Verifica la sesión y las rutas.`);e.fields=data?.errors||{};throw e;}return data;}
 async function loadUsers(){const select=el('usuario_id');select.disabled=true;try{users=await request('/rrhh/usuarios');if(!Array.isArray(users))throw Error('Formato de usuarios inesperado');select.replaceChildren(new Option('Registro manual (sin usuario)',''),...users.map(u=>new Option([u.nombre||u.name,u.apellido_paterno,u.apellido_materno].filter(Boolean).join(' '),String(u.id))));}catch(e){msg('No se pudo cargar usuarios. Puedes registrar manualmente. '+e.message);}finally{select.disabled=false;}}
 el('usuario_id').addEventListener('change', () => {

    const usuarioId = val('usuario_id');

    const camposAutocompletados = [
        'nombres',
        'apellido_paterno',
        'apellido_materno',
        'rut',
        'email',
        'cargo',
        'jefatura_directa'
    ];

    // Si selecciona Registro manual (sin usuario)
    if (!usuarioId) {

        camposAutocompletados.forEach(campo => {

            const input = el(campo);

            if (input) {
                input.value = '';
            }

        });

        conditional();

        return;
    }

    // Buscar usuario seleccionado
    const u = users.find(x =>
        String(x.id) === usuarioId
    );

    if (!u) return;

    // Autocompletar datos del usuario
    const datos = {
        nombres: u.nombre || u.name,
        apellido_paterno: u.apellido_paterno || u.apellido,
        apellido_materno: u.apellido_materno,
        rut: u.rut,
        email: u.email,
        cargo: u.cargo,
        jefatura_directa: u.jefatura
    };

    for (const [campo, valor] of Object.entries(datos)) {

        const input = el(campo);

        if (input) {
            input.value = valor || '';
        }

    }

    conditional();

});
 el('usuario_id').addEventListener('change', updateRutStatus);
 el('usuario_id').addEventListener('change', updateEmailStatus);
 f.addEventListener('input',conditional);f.addEventListener('change',conditional);q('rwBack').onclick=()=>showStep(step-1);q('rwNext').onclick=()=>{msg('');if(valid(step))showStep(step+1);};q('rwCancel').onclick=()=>{if(!busy)d.close();};d.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
 f.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || step !== 3) return;
    conditional();
    for (let index = 0; index < panels.length; index++) {
        if (!valid(index)) return;
    }

    const payload = Object.fromEntries(Array.from(new FormData(f), ([name, value]) => [name, value.trim() || null]));
    const compactPhone = payload.telefono?.replace(/[\s().-]/g, '');
    if (/^(?:\+56)?\d{9}$/.test(compactPhone)) payload.telefono = compactPhone;
    payload.tipo_contrato = payload.tipo_vinculo === 'honorarios'
        ? 'honorarios'
        : payload.tipo_contrato ?? payload.tipo_vinculo;
    delete payload.tipo_vinculo;
    if (Object.hasOwn(payload, 'area') && !Object.hasOwn(payload, 'dependencia')) {
        payload.dependencia = null;
    }
    payload.usuario_id = payload.usuario_id ? Number(payload.usuario_id) : null;
    payload.numero_dependientes = payload.numero_dependientes == null ? null : Number(payload.numero_dependientes);
    if (editingId) payload.editar_ficha_completa = true;

    busy = true;
    q('rwSave').disabled = q('rwCancel').disabled = q('rwBack').disabled = true;
    msg('Guardando ficha…');
    try {
        const data = await request(editingId ? api + '/' + encodeURIComponent(editingId) : api, {
            method: editingId ? 'PUT' : 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(payload),
        });
        if (!data.trabajador?.id) throw Error('No se recibió el identificador de la ficha. Revisa el listado.');
        document.dispatchEvent(new Event('rrhh:worker-saved'));
        if (editingId) await showDetail(editingId);
        else await showList(1, data.trabajador.id);
    } catch (error) {
        if (error.fields?.email) {
            clearTimeout(emailTimer);
            emailCheck++;
            updateEmailStatus(null, error.fields.email[0]);
        }
        const field = Object.keys(error.fields || {})[0];
        const fieldStep = groups.findIndex(group => group.some(([name]) => name === field));
        if (fieldStep >= 0) showStep(fieldStep);
        msg(error.message);
    } finally {
        busy = false;
        q('rwSave').disabled = q('rwCancel').disabled = q('rwBack').disabled = false;
    }
 });
 function button(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b;}
 function resultElement(tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value !== undefined) element.textContent = value;
    return element;
 }

 function workerName(worker) {
    return [worker.nombres, worker.apellido_paterno, worker.apellido_materno].filter(Boolean).join(' ') || 'Ficha sin nombre';
 }

 function resultSection(title, fields) {
    const section = resultElement('section', 'rw-summary-card');
    const list = resultElement('dl');
    for (const [label, value] of fields) {
        const item = resultElement('div');
        item.append(resultElement('dt', '', label), resultElement('dd', '', value ?? '—'));
        list.append(item);
    }
    section.append(resultElement('h3', '', title), list);
    return section;
 }

 function resultView(title, back, backLabel = 'Volver al listado') {
    const host = q('rwList');
    f.hidden = true;
    host.hidden = false;
    q('rwTitle').textContent = title;
    msg('');
    const toolbar = resultElement('div', 'rw-results-toolbar');
    if (back) toolbar.append(button(backLabel, back));
    toolbar.append(button('Cerrar', () => d.close()));
    const body = resultElement('div', 'rw-results-body');
    host.replaceChildren(toolbar, body);
    return body;
 }

 async function showList(page = 1, savedId = null) {
    listPage = page;
    const body = resultView('Trabajadores registrados');
    body.classList.add('rw-directory-list');
    if (savedId) {
        const success = resultElement('div', 'rw-result-success');
        success.setAttribute('role', 'status');
        const copy = resultElement('div');
        copy.append(resultElement('strong', '', 'Trabajador guardado correctamente'),
            resultElement('small', '', 'Ficha #' + savedId));
        const open = button('Ver ficha guardada', () => showDetail(savedId));
        open.className = 'rw-primary';
        success.append(copy, open);
        body.append(success);
    }
    const list = resultElement('section', 'rw-result-list');
    const count = resultElement('h3', '', 'Listado de trabajadores');
    list.append(count);
    const loading = resultElement('p', 'rw-result-note', 'Cargando trabajadores…');
    loading.setAttribute('role', 'status');
    list.append(loading);
    body.append(list);

    try {
        const data = await request(api + '?page=' + page);
        if (!Array.isArray(data.data)) throw Error('Formato de listado inesperado');
        loading.remove();
        if (Number.isInteger(data.total)) count.textContent = data.total + (data.total === 1 ? ' trabajador' : ' trabajadores');
        if (!data.data.length) list.append(resultElement('p', 'rw-result-note', 'No hay trabajadores registrados.'));
        for (const worker of data.data) {
            const row = resultElement('div', 'rw-worker-row');
            const initials = [worker.nombres, worker.apellido_paterno, worker.apellido_materno]
                .map(value => value?.trim()?.[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
            const avatar = resultElement('span', 'rw-worker-avatar', initials || '—');
            avatar.setAttribute('aria-hidden', 'true');
            const name = resultElement('div');
            const rut = String(worker.rut || '').replace(/[.-]/g, '').toUpperCase();
            const formatted = /^(\d{6,8})([\dK])$/.test(rut)
                ? rut.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '-' + rut.slice(-1)
                : worker.rut;
            name.append(resultElement('strong', '', workerName(worker)),
                resultElement('small', '', formatted ? 'RUT ' + formatted : 'RUT pendiente'));
            row.append(avatar, name, button('Ver ficha →', () => showDetail(worker.id)));
            list.append(row);
        }

        if (data.last_page > 1) {
            const pagination = resultElement('div', 'rw-results-toolbar rw-result-pagination');
            pagination.append(resultElement('span', '', 'Página ' + data.current_page + ' de ' + data.last_page));
            if (data.current_page > 1) pagination.append(button('Anterior', () => showList(page - 1)));
            if (data.current_page < data.last_page) pagination.append(button('Siguiente', () => showList(page + 1)));
            body.append(pagination);
        }
    } catch (error) {
        loading.textContent = error.message;
        list.append(button('Reintentar', () => showList(page, savedId)));
    }
 }

 async function showDetail(id, editOnOpen = false) {
    const body = resultView('Ficha del trabajador', () => showList(listPage));
    const loading = resultElement('p', 'rw-result-note', 'Cargando ficha…');
    loading.setAttribute('role', 'status');
    body.append(loading);
    const date = value => value ? String(value).slice(0, 10).split('-').reverse().join('-') : null;
    const readable = value => value ? value.replaceAll('_', ' ').replace(/^./, letter => letter.toUpperCase()) : null;
    try {
        const {trabajador: worker} = await request(api + '/' + encodeURIComponent(id));
        if (editOnOpen && body.isConnected && d.open) {
            await openEdit(worker);
            return;
        }
        const edit = button('Editar ficha', () => openEdit(worker));
        edit.className = 'rw-primary';
        body.previousElementSibling.prepend(edit);
        const identity = resultElement('header', 'rw-worker-identity');
        identity.append(resultElement('small', '', 'Ficha #' + id),
            resultElement('h3', '', workerName(worker)), resultElement('span', '', worker.rut ? 'RUT ' + worker.rut : 'RUT pendiente'));

        const personal = resultSection('Datos personales', [
            ['Fecha de nacimiento', date(worker.fecha_nacimiento)], ['Correo institucional', worker.email],
            ['Teléfono institucional', formatPhone(worker.telefono || '')], ['Formación', worker.formacion],
        ]);
        const organization = resultSection('Organización', [
            ['Dependencia', worker.dependencia], ['Cargo del jefe inmediato', worker.cargo_jefe_inmediato],
        ]);
        const contracts = (worker.contratos || []).map((contract, index, records) => resultSection(
            records.length === 1 ? 'Contrato' : 'Contrato ' + (index + 1),
            [
                ['Tipo de contrato', contract.tipo_contrato === 'codigo_trabajo' ? 'Código del Trabajo' : readable(contract.tipo_contrato)], ['Cargo', contract.cargo],
                ['Área de desempeño', contract.area], ['Inicio contractual', date(contract.fecha_inicio)],
                ['Término contractual', date(contract.fecha_termino)], ['Personas a cargo', contract.numero_dependientes],
            ],
        ));
        const history = resultElement('section', 'rw-summary-card');
        history.append(resultElement('h3', '', 'Historial laboral'));
        for (const movement of worker.historial_laboral || []) {
            const entry = resultElement('div', 'rw-history-entry');
            entry.append(resultElement('small', '', date(movement.fecha_efectiva)),
                resultElement('strong', '', readable(movement.tipo_movimiento)));
            if (movement.motivo) entry.append(resultElement('p', '', movement.motivo));
            history.append(entry);
        }
        if (history.childElementCount === 1) history.append(resultElement('p', 'rw-result-note', 'Sin movimientos registrados.'));
        body.replaceChildren(identity, personal, organization,
            ...(contracts.length ? contracts : [resultSection('Contratos', [['Estado', 'Sin contratos registrados']])]),
            history);
        if (worker.observacion) body.append(resultSection('Observación interna', [['Nota de RRHH', worker.observacion]]));
    } catch (error) {
        loading.textContent = error.message;
        body.append(button('Reintentar', () => showDetail(id)));
    }
 }

 let registeredDocsController;
 document.getElementById('przBackToDirectory')?.addEventListener('click', () => registeredDocsController?.abort());
 async function showDocuments(id) {
    registeredDocsController?.abort();
    registeredDocsController = new AbortController();
    const {signal} = registeredDocsController;
    const profile = directoryRegisteredProfiles.find(item => item.id === 'rrhh:' + id);
    const overlay = document.getElementById('dirEditorOverlay');
    const panel = document.getElementById('przRegisteredDocuments');
    const counter = document.getElementById('przCountDocs');
    const hero = document.getElementById('przProfileHero');
    const summary = resultElement('section', 'przPersonal3Ficha');
    const facts = resultElement('div', 'przP3Grid');
    for (const [label, value] of [
        ['Área', profile?.area], ['Jefatura directa', profile?.jefaturaDirecta],
        ['Título o profesión', profile?.formacion], ['Cargo o función', profile?.cargo],
        ['Inicio del vínculo', profile?.inicio ? przExecDisplayDate(profile.inicio) : null],
        ['Estado contractual', profile?.estadoVinculo ? profile.estadoVinculo.replaceAll('_', ' ') : null],
    ]) {
        const cell = resultElement('div', 'przP3Cell');
        cell.append(resultElement('small', '', label), resultElement('strong', '', value || 'Pendiente'));
        facts.append(cell);
    }
    summary.append(resultElement('h3', '', 'Ficha integral · Dirección de Personas y Transparencia Activa'), facts);
    const status = resultElement('p', 'dirFine', 'Cargando documentación…');
    status.setAttribute('role', 'status');
    const library = resultElement('div', 'przDocLibrary');
    panel.replaceChildren(summary, status, library);
    panel.hidden = false;

    document.getElementById('dirEditorTitle').textContent = 'Ficha del trabajador';
    const name = profile ? przName(profile) : 'Trabajador registrado';
    hero.innerHTML = przAvatarMarkup(profile ?? {}, 'przProfileAvatar');
    const identity = resultElement('div');
    identity.append(resultElement('h3', '', name));
    if (profile?.cargo) identity.append(resultElement('p', 'przHeroSub', profile.cargo));
    if (profile) {
        const chips = resultElement('div', 'przProfileTypes');
        chips.innerHTML = przTypeChips(profile);
        identity.append(chips);
    }
    hero.append(identity);
    counter.textContent = ' · ' + (profile?.documentCount ?? 0);
    if (!overlay.classList.contains('rrhh-documentos-abiertos')) {
        overlay.dataset.directoryScrollTop = String(window.scrollY);
    }
    overlay.classList.add('rrhh-documentos-abiertos');
    overlay.hidden = false;
    overlay.scrollTop = 0;
    document.body.classList.add('przProfileOpen', 'przRegisteredDocsOpen');
    if (window.matchMedia('(max-width: 780px)').matches) window.scrollTo(0, 0);
    przShowTab('docs');
    const tabs = document.getElementById('przDossierTabs');
    tabs.querySelector('[data-dtab="docs"]').focus({preventScroll: true});
    const openRecord = event => {
        const tab = event.target.closest('[data-dtab]');
        if (panel.hidden || !tab || tab.dataset.dtab === 'docs') return;
        event.stopImmediatePropagation();
        directoryEditClose();
        if (!d.open) d.showModal();
        showDetail(id);
    };
    tabs.addEventListener('click', openRecord, {capture: true, signal});

    const documents = window.RrhhDocumentos;
    const typeCodes = {
        contratos: 'contrato', anexos: 'anexo', curriculum: 'cv', cedula_identidad: 'identidad',
        liquidaciones: 'liquidacion', permisos: 'permiso', certificados: 'certificado',
        honorarios: 'boleta', otros: 'otro', comprobantes_pago: 'comprobante',
        licencias: 'licencia', amonestaciones: 'amonestacion', finiquitos: 'finiquito',
        capacitaciones: 'certificado', informes: 'informe',
    };
    const categoryCodes = {
        sinclasificar: 'sin_clasificar', contratos: 'contratos', anexos: 'anexos', cv: 'curriculum',
        identidad: 'cedula_identidad', licencia_conducir: 'licencia_conducir', liquidaciones: 'liquidaciones',
        comprobantes: 'comprobantes_pago', asistencia: 'asistencia', horas: 'horas_extraordinarias',
        permisos: 'permisos', vacaciones: 'vacaciones', licencias: 'licencias', amonestaciones: 'amonestaciones',
        finiquitos: 'finiquitos', formacion: 'certificados', boletas: 'honorarios', informes: 'informes', otros: 'otros',
    };
    const monthFormat = new Intl.DateTimeFormat('es-CL', {month: 'long'});

    try {
        if (!documents) throw Error('No se pudo cargar el módulo de documentación.');
        const types = await documents.tipos(id);
        if (signal.aborted) return;
        const groups = PRZ_DOCUMENT_SECTIONS.map(section => ({...section, types: [], files: []}));
        const fallback = groups.find(section => section.key === 'otros') || groups.at(-1);
        const groupByCode = code => {
            const key = String(code ?? '').trim().toLowerCase();
            return groups.find(section => section.tipos.includes(typeCodes[key] || key)) || fallback;
        };
        for (const type of types) groupByCode(type.codigo).types.push(type);

        function documentMetadata(file) {
            try {
                const prefix = ['SAVIA_CONTRATO:', 'SAVIA_ANEXO:', 'SAVIA_CV:'].find(value => file.observaciones?.startsWith(value));
                if (prefix) {
                    return JSON.parse(file.observaciones.slice(prefix.length)) || {};
                }
            } catch { /* Los documentos anteriores pueden no tener metadata estructurada. */ }
            return {};
        }

        function previewFile(file) {
            const body = resultElement('div');
            const url = '/rrhh-documentos/' + encodeURIComponent(id) + '/' + encodeURIComponent(file.id) + '/preview';
            if (file.mime_type === 'application/pdf') {
                const area = resultElement('div', 'przDocumentsPreviewArea');
                const frame = document.createElement('iframe');
                frame.title = 'Vista ampliada de PDF';
                frame.src = url + '#toolbar=1&view=FitH';
                area.append(frame);
                body.append(area);
            } else if (['image/jpeg', 'image/png'].includes(file.mime_type)) {
                const area = resultElement('div', 'przDocumentsPreviewArea');
                const image = document.createElement('img');
                image.src = url;
                image.alt = file.nombre_original;
                area.append(image);
                body.append(area);
            } else {
                body.append(resultElement('p', 'przDocHint', 'Descarga el documento para abrirlo con una aplicación compatible.'));
            }
            przDocModalShow(file.nombre_original, 'Documento del expediente', body,
                '<button type="button" data-doc-cancel>Cerrar</button><button type="button" id="rrhhDownloadDocument" class="primaryDocAction">Descargar</button>', true);
            document.getElementById('rrhhDownloadDocument').onclick = () => documents.descargar(id, file.id);
        }

        function renameFile(file) {
            const body = resultElement('div', 'przDocsRenameRow');
            const original = documentMetadata(file).nombre_origen || file.nombre_original;
            body.append(resultElement('span', 'przOriginalName', 'Original: ' + original));
            const label = resultElement('label', '', 'Nombre institucional');
            const input = document.createElement('input');
            input.value = file.nombre_original;
            input.maxLength = 180;
            label.append(input);
            const feedback = resultElement('p', 'przDocHint');
            feedback.setAttribute('role', 'status');
            body.append(label, feedback);
            przDocModalShow('Cambiar nombre del documento', 'Modifica el nombre visible del archivo.', body,
                '<button type="button" data-doc-cancel>Cancelar</button><button type="button" id="rrhhSaveName" class="primaryDocAction">Guardar nombre</button>');
            const save = document.getElementById('rrhhSaveName');
            save.onclick = async () => {
                if (save.disabled || signal.aborted) return;
                try {
                    const name = przDocNiceName(input.value, {name: file.nombre_original});
                    if (listedDocuments.some(other => other.id !== file.id && other.nombre_original.toLowerCase() === name.toLowerCase())) {
                        throw Error('Nombre ya utilizado por otro archivo.');
                    }
                    save.disabled = true;
                    await documents.renombrar(id, file.id, name);
                    przDocModalClose();
                    await refreshDocuments();
                } catch (error) {
                    feedback.textContent = error.message;
                    if (!feedback.isConnected) window.alert(error.message);
                } finally { save.disabled = false; }
            };
        }

        async function moveFile(file, target, select, currentGroup) {
            const codigo = categoryCodes[target.key];
            const type = target.types.find(item => item.codigo === codigo) || target.types[0];
            const destination = type ? {tipo_documento_id: type.id} : {tipo_documento_codigo: codigo};
            const requiresPeriod = type ? Boolean(type.requiere_periodo) : ['liquidaciones', 'comprobantes', 'asistencia', 'boletas'].includes(target.key);
            const date = documentMetadata(file).fecha || '';
            if (requiresPeriod) {
                destination.anio = file.anio || Number(date.slice(0, 4)) || null;
                destination.mes = file.mes || Number(date.slice(5, 7)) || null;
                if (!destination.anio || !destination.mes) {
                    const body = resultElement('div', 'przDocUpload');
                    const year = document.createElement('input');
                    year.type = 'number'; year.min = '1900'; year.max = '9999'; year.value = destination.anio || '';
                    const month = document.createElement('select');
                    month.add(new Option('Seleccionar…', ''));
                    for (let n = 1; n <= 12; n++) month.add(new Option(monthFormat.format(new Date(2026, n - 1, 1)), String(n)));
                    month.value = destination.mes || '';
                    for (const [name, field] of [['Año', year], ['Mes', month]]) {
                        const label = resultElement('label', '', name);
                        label.append(field); body.append(label);
                    }
                    const feedback = resultElement('p', 'przDocHint');
                    body.append(feedback);
                    select.value = currentGroup.key;
                    przDocModalShow('Mover documento', 'Indica el período requerido por ' + target.label.split(' · ')[0] + '.', body,
                        '<button type="button" data-doc-cancel>Cancelar</button><button type="button" id="rrhhMoveDocument" class="primaryDocAction">Mover documento</button>');
                    const confirm = document.getElementById('rrhhMoveDocument');
                    confirm.onclick = async () => {
                        if (confirm.disabled || signal.aborted) return;
                        if (!year.value || !month.value || !year.checkValidity()) {
                            feedback.textContent = 'Selecciona un año y un mes válidos.'; return;
                        }
                        confirm.disabled = true;
                        try {
                            await documents.mover(id, file.id, {...destination, anio: year.value, mes: month.value});
                            przDocModalClose();
                            openCategory(target.key);
                            await refreshDocuments();
                        } catch (error) {
                            feedback.textContent = error.message;
                            if (!feedback.isConnected) window.alert(error.message);
                        } finally { confirm.disabled = false; }
                    };
                    return;
                }
            }
            select.disabled = true;
            try {
                await documents.mover(id, file.id, destination);
                openCategory(target.key);
                await refreshDocuments();
            } catch (error) {
                select.value = currentGroup.key;
                window.alert(error.message);
            } finally { select.disabled = false; }
        }

        function openCategory(key) {
            const category = Array.from(library.querySelectorAll('details[data-registered-doc-section], details[data-doc-section]'))
                .find(section => (section.dataset.registeredDocSection || section.dataset.docSection) === key);
            if (category) category.open = true;
        }

        function renderFile(file, group) {
            const card = resultElement('article', 'przDocItem');
            card.dataset.registeredDocId = String(file.id);
            const thumb = button('', () => previewFile(file));
            thumb.className = 'przDocThumb';
            thumb.setAttribute('aria-label', 'Previsualizar ' + file.nombre_original);
            const glyph = resultElement('span', 'przDocTypeIcon', '▣');
            const icon = resultElement('span', '', przDocTypeIcon({nombre: file.nombre_original}));
            thumb.append(glyph, icon);
            const info = resultElement('div', 'przDocInfo');
            const period = [file.mes ? String(file.mes).padStart(2, '0') : null, file.anio].filter(Boolean).join('/');
            const metadata = documentMetadata(file);
            const modality = {general: 'General', ct: 'Código del Trabajo', hon: 'Honorarios'}[metadata.modalidad];
            const date = metadata.fecha || file.created_at?.slice(0, 10) || 'Sin fecha';
            const name = resultElement('strong', '', file.nombre_original);
            name.title = file.nombre_original;
            const details = group.key === 'cv'
                ? [file.tipo_documento?.nombre || 'Currículum vitae']
                : [modality || (['contratos', 'anexos'].includes(group.key) ? 'General' : file.tipo_documento?.nombre), date, period];
            info.append(name, resultElement('small', '', [...details, Math.round(file.tamano / 1024) + ' KB'].filter(Boolean).join(' · ')));
            const actions = resultElement('div', 'przDocActions');
            const first = resultElement('div', 'przDocActionRow');
            first.append(button('Ver', () => previewFile(file)), button('Descargar', () => documents.descargar(id, file.id)));
            const second = resultElement('div', 'przDocActionRow');
            const remove = button('Eliminar', async () => {
                if (remove.disabled || signal.aborted || !window.confirm('¿Eliminar este documento del expediente?')) return;
                remove.disabled = true;
                try { await documents.eliminar(id, file.id); await refreshDocuments(); }
                catch (error) { window.alert(error.message); }
                finally { remove.disabled = false; }
            });
            remove.className = 'przRemoveDoc';
            second.append(button('Renombrar', () => renameFile(file)), remove);
            actions.append(first, second);
            card.append(thumb, info, actions);
            if (group.key !== 'sinclasificar') return card;
            const moveLabel = resultElement('label', 'przRegisteredDocMove', 'Mover a');
            const select = document.createElement('select');
            select.setAttribute('aria-label', 'Cambiar categoría de ' + file.nombre_original);
            for (const target of groups) select.add(new Option(target.label.split(' · ')[0], target.key));
            select.value = group.key;
            select.onchange = () => {
                const target = groups.find(item => item.key === select.value);
                if (target && target !== group) moveFile(file, target, select, group);
            };
            moveLabel.append(select);
            card.append(moveLabel);
            card.draggable = true;
            card.addEventListener('dragstart', event => {
                event.dataTransfer.setData('application/x-savia-rrhh-document', String(file.id));
                event.dataTransfer.effectAllowed = 'move';
            });
            return card;
        }

        function renderIdentity(group) {
            const host = resultElement('div');
            host.style.display = 'contents';
            library.append(host);
            let working = false;
            const pendingFaces = new Map();

            function clearPendingFace(side) {
                const pending = pendingFaces.get(side);
                if (!pending) return;
                URL.revokeObjectURL(pending.url);
                pendingFaces.delete(side);
            }

            signal.addEventListener('abort', () => {
                for (const side of pendingFaces.keys()) clearPendingFace(side);
            }, {once: true});

            function refresh() {
                const previous = host.querySelector('details');
                const records = [...group.files].reverse().map(file => {
                    let info = {};
                    const prefix = 'SAVIA_CEDULA:';
                    if (file.observaciones?.startsWith(prefix)) {
                        try {
                            info = JSON.parse(file.observaciones.slice(prefix.length)) || {};
                        } catch {
                            info = {};
                        }
                    }
                    return {
                        id: file.id, nombre: file.nombre_original, mime: file.mime_type, size: file.tamano,
                        fecha: info.fecha,
                        lado: info.lado || file.nombre_original?.match(/^(anverso|reverso)\.jpe?g$/i)?.[1]?.toLowerCase(),
                        caras: info.caras,
                    };
                });
                host.innerHTML = przIdentitySectionHtml(group, records, profile ?? {}, 'general', previous?.open ? ' open' : '');
                const details = host.firstElementChild;
                const feedback = details.querySelector('.przIdStatus');
                feedback.removeAttribute('id');
                const original = details.querySelector('.przIdSource');
                const pdfEntries = [...original.querySelectorAll('.przIdPdfEntry')];
                original.remove();
                const sides = details.querySelector('.przIdSides').parentElement;
                sides.querySelector('.przIdFormatLabel').textContent = 'Anverso y reverso';
                const unassigned = details.querySelector('.przIdLegacy');
                if (unassigned) {
                    const container = unassigned.parentElement;
                    container.querySelector('.przIdHelp').textContent = 'Imágenes guardadas sin una cara identificada.';
                    unassigned.replaceWith(...group.files
                        .filter(file => records.some(record => record.id === file.id && przIdentityPic(record) && !['anverso', 'reverso'].includes(record.lado)))
                        .map(renderFile));
                }

                const setMessage = message => {
                    const status = host.querySelector('.przIdStatus');
                    if (status) status.textContent = message;
                };

                const latestFaces = ['anverso', 'reverso'].map(side =>
                    pendingFaces.get(side) || records.filter(item => item.lado === side && przIdentityPic(item)).at(-1)
                );
                const pdfCard = resultElement('section', 'przIdSource przIdGeneratedPdf');
                const pdfHeading = resultElement('div', 'przIdFormatLabel');
                pdfHeading.append(resultElement('span', 'przIdStep', '1'), document.createTextNode('PDF de la cédula'));
                const faceCount = latestFaces.filter(Boolean).length;
                const pdfStatus = resultElement('p', 'przIdPdfStatus', faceCount === 2
                    ? 'Ambas caras están listas. Puedes descargar el PDF con las dos fotografías.'
                    : `${faceCount} de 2 caras disponibles. Completa las imágenes para descargar el PDF.`);
                pdfStatus.setAttribute('role', 'status');
                const downloadPdf = button('Descargar PDF', async () => {
                    if (working || signal.aborted || !latestFaces.every(Boolean)) return;
                    working = downloadPdf.disabled = true;
                    pdfStatus.textContent = 'Generando PDF con ambas caras…';
                    try {
                        const pdf = await documents.generarPdfCedula(id, ...latestFaces.map(face => face.file || face.id));
                        if (signal.aborted) return;
                        przDownloadBlob(pdf, pdf.name);
                        pdfStatus.textContent = 'PDF generado y descargado.';
                    } catch (error) {
                        pdfStatus.textContent = 'No se pudo generar el PDF: ' + error.message;
                    } finally {
                        working = downloadPdf.disabled = false;
                    }
                });
                downloadPdf.className = 'przSectionUpload przIdPdfDownload';
                downloadPdf.disabled = faceCount !== 2;
                const downloadIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                downloadIcon.setAttribute('viewBox', '0 0 24 24');
                downloadIcon.setAttribute('aria-hidden', 'true');
                const downloadPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                downloadPath.setAttribute('d', 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4');
                downloadIcon.append(downloadPath);
                downloadPdf.prepend(downloadIcon);
                pdfCard.append(pdfHeading, pdfStatus, downloadPdf, ...pdfEntries);
                sides.before(pdfCard);

                const captureHeading = resultElement('div', 'przIdFormatLabel');
                captureHeading.append(resultElement('span', 'przIdStep', '2'), document.createTextNode('Captura de ambas caras'));
                sides.prepend(captureHeading);
                const hasTouch = window.matchMedia('(any-pointer: coarse)').matches || navigator.maxTouchPoints > 0;
                const guided = hasTouch && window.matchMedia('(max-width: 1024px)').matches;
                const nextFace = guided ? latestFaces.findIndex(face => !face) : -1;
                if (guided) {
                    const step = captureHeading.nextElementSibling;
                    step.textContent = nextFace === -1
                        ? pendingFaces.size ? 'Anverso y reverso preparados' : 'Anverso y reverso guardados'
                        : `Paso ${nextFace + 1} de 2 · ${przIdentitySideName(nextFace === 0 ? 'anverso' : 'reverso')}`;
                    step.dataset.idCaptureStep = '';
                    step.tabIndex = -1;
                    const help = sides.querySelector('.przIdHelp');
                    help.textContent = nextFace === -1
                        ? pendingFaces.size ? 'Revisa ambas caras. Las vistas permanecen temporalmente en esta pantalla.' : 'Revisa ambas caras. Puedes reemplazar una imagen o generar el PDF.'
                        : 'Escanea o carga una imagen y presiona Guardar para verla temporalmente en el recuadro.';
                    sides.querySelector('.przIdSides').classList.toggle('przIdGuidedSides', nextFace !== -1);
                }
                for (const entry of pdfEntries) {
                    const view = entry.querySelector('[data-doc-view]');
                    const record = records.find(item => String(item.id) === view.dataset.docView);
                    if (record?.caras) entry.querySelector('small').textContent = 'PDF generado desde anverso y reverso';
                }

                for (const [index, side] of ['anverso', 'reverso'].entries()) {
                    const region = details.querySelector(`[data-prz-id-side="${side}"]`);
                    region.hidden = nextFace !== -1 && nextFace !== index && !latestFaces[index];
                    const fileInput = region.querySelector('.przIdImageInput');
                    const choose = region.querySelector('[data-prz-id-choose]');
                    const paste = region.querySelector('[data-prz-id-paste]');
                    const zone = region.querySelector('.przIdPasteZone');
                    const frame = region.querySelector('.przIdFrame');
                    const latest = latestFaces[index];
                    const openCrop = (file, source, retake = null, scanMessage = '', originalFile = null) => {
                        if (!file || working || signal.aborted) return;
                        const saveLabel = 'Guardar';
                        przIdentityOpenCrop(side, file, source, async (face, image) => {
                            if (working || signal.aborted) throw Error('No se pudo preparar la vista. Vuelve a abrir la ficha o espera que termine el guardado.');
                            clearPendingFace(face);
                            const preparedFile = new File([image], face + '.jpg', {type: 'image/jpeg'});
                            pendingFaces.set(face, {file: preparedFile, url: URL.createObjectURL(preparedFile)});
                            refresh();
                            host.querySelector('details').open = true;
                            requestAnimationFrame(() => {
                                if (signal.aborted) return;
                                const preparedRegion = host.querySelector(`[data-prz-id-side="${face}"]`);
                                const scrollTarget = face === 'anverso'
                                    ? host.querySelector('[data-id-capture-step]') || preparedRegion
                                    : preparedRegion;
                                scrollTarget?.scrollIntoView({block: 'start', inline: 'nearest'});
                                preparedRegion?.querySelector('.przIdFrame')?.focus({preventScroll: true});
                            });
                        }, retake, saveLabel, scanMessage, originalFile);
                    };
                    fileInput.disabled = choose.disabled = paste.disabled = false;
                    choose.onclick = () => fileInput.click();
                    fileInput.onchange = () => {
                        openCrop(fileInput.files[0], 'archivo');
                        fileInput.value = '';
                    };
                    let startScanner;
                    if (hasTouch) {
                        startScanner = () => {
                            if (working || signal.aborted) return;
                            if (!window.RrhhCedulaScanner) {
                                alert('No se pudo cargar el escáner de cédula. Actualiza la página y vuelve a intentar.');
                                return;
                            }
                            window.RrhhCedulaScanner.open(side, (file, original) => {
                                openCrop(file, 'escaner', startScanner, 'Revisa que las cuatro esquinas y el texto estén completos antes de guardar.', original);
                            }, signal);
                        };
                        const scanPhoto = button('Escaneo automático', startScanner);
                        scanPhoto.className = 'przIdButton przIdCameraButton';
                        scanPhoto.setAttribute('aria-label', 'Escaneo automático del ' + side);
                        choose.before(scanPhoto);
                    }
                    const pending = pendingFaces.get(side);
                    if (pending) {
                        region.querySelector('.przIdCount').textContent = 'Vista temporal';
                        choose.textContent = 'Actualizar vista';
                        region.querySelector('.przIdSideNote').textContent = 'Fotografía visible en esta pantalla. Sin guardar en la base de datos.';
                        region.querySelectorAll('[data-doc-view], [data-doc-del]').forEach(action => action.remove());
                        const thumbnail = document.createElement('img');
                        thumbnail.alt = przIdentitySideName(side);
                        thumbnail.src = pending.url;
                        frame.replaceChildren(thumbnail);
                        frame.setAttribute('aria-label', 'Ampliar vista preparada del ' + side);
                        frame.onclick = () => openCrop(pending.file, 'archivo', startScanner);
                        const remove = button('Quitar vista temporal', () => {
                            if (working || signal.aborted) return;
                            clearPendingFace(side);
                            refresh();
                        });
                        remove.className = 'przIdButton';
                        region.querySelector('.przIdSideButtons').append(remove);
                    } else if (latest) {
                        region.querySelector('.przIdCount').textContent = 'Guardado';
                        const thumbnail = document.createElement('img');
                        thumbnail.alt = przIdentitySideName(side);
                        thumbnail.addEventListener('error', () => {
                            frame.replaceChildren(resultElement('span', 'przIdPlaceholder', 'Imagen guardada. Pulsa para abrirla.'));
                        }, {once: true});
                        thumbnail.src = '/rrhh-documentos/' + encodeURIComponent(id) + '/' + encodeURIComponent(latest.id) + '/preview';
                        frame.replaceChildren(thumbnail);
                        frame.onclick = () => documents.visualizar(id, latest.id);
                    } else {
                        frame.disabled = false;
                        frame.onclick = startScanner ?? (() => fileInput.click());
                    }
                    paste.onclick = () => {
                        zone.focus();
                        setMessage('Presiona Ctrl + V o ⌘ + V para pegar la captura.');
                    };
                    zone.onpaste = event => {
                        const image = Array.from(event.clipboardData?.files || [])
                            .find(file => ['image/jpeg', 'image/png', 'image/webp'].includes(file.type));
                        if (!image) {
                            setMessage('Copia una imagen JPG, PNG o WebP para pegarla aquí.');
                            return;
                        }
                        event.preventDefault();
                        openCrop(image, 'captura');
                    };
                }

                details.querySelectorAll('[data-doc-view]').forEach(button => {
                    button.onclick = () => documents.visualizar(id, button.dataset.docView);
                });
                details.querySelectorAll('[data-doc-download]').forEach(button => {
                    button.onclick = () => documents.descargar(id, button.dataset.docDownload);
                });
                details.querySelectorAll('[data-doc-del]').forEach(button => {
                    button.onclick = async () => {
                        if (working || !window.confirm('¿Quitar este archivo de la cédula?')) return;
                        working = true;
                        try {
                            await documents.eliminar(id, button.dataset.docDel);
                            await refreshDocuments();
                            setMessage('Archivo eliminado.');
                        } catch (error) {
                            setMessage(error.message);
                        } finally {
                            working = false;
                        }
                    };
                });
            }

            return refresh;
        }

        function renderReviewedDocumentUpload(details, body, group) {
            const documentType = {
                contratos: {code: 'contratos', type: 'contrato', label: 'CONTRATO', metadata: 'SAVIA_CONTRATO:'},
                anexos: {code: 'anexos', type: 'anexo', label: 'ANEXO', metadata: 'SAVIA_ANEXO:'},
                cv: {code: 'curriculum', type: 'currículum', label: 'CV', metadata: 'SAVIA_CV:'},
            }[group.key];
            const requiresDetails = group.key !== 'cv';
            const form = resultElement('form', 'przContractUpload');
            const hint = resultElement('p', 'przDocHint', requiresDetails
                ? 'Puedes arrastrar archivos directamente sobre esta tarjeta, incluso cuando esté cerrada. Se pedirá confirmación antes de guardarlos.'
                : 'Selecciona o arrastra los currículums en formato PDF o Word. Confirma para incorporarlos al expediente.');
            const fields = resultElement('div', 'przDocUpload');
            const modality = document.createElement('select');
            for (const [value, label] of [['general', 'General'], ['ct', 'Código del Trabajo'], ['hon', 'Honorarios']]) {
                modality.add(new Option(label, value));
            }
            const date = document.createElement('input');
            date.type = 'date';
            date.lang = 'es-CL';
            date.name = documentType.type + '_fecha_documento';
            const files = document.createElement('input');
            files.type = 'file';
            files.multiple = true;
            files.accept = requiresDetails ? '.pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx' : '.pdf,.doc,.docx';
            const uploadFields = requiresDetails ? [['Modalidad', modality], ['Fecha del documento', date]] : [];
            for (const [name, field] of [...uploadFields, ['Seleccionar archivos', files]]) {
                const fieldLabel = resultElement('label', field === files ? 'przDocFileLabel' : '', name);
                fieldLabel.append(field);
                fields.append(field === date ? dateField(fieldLabel, date, name, form) : fieldLabel);
            }
            const submit = resultElement('button', 'przSectionUpload', requiresDetails ? 'Revisar y adjuntar' : 'Adjuntar currículum');
            submit.type = 'submit';
            const feedback = resultElement('p', 'przDocHint przContractFeedback');
            feedback.setAttribute('role', 'status');
            form.append(hint, fields, submit, feedback);
            body.append(form);
            let uploading = false;
            let retryFiles = [];

            function review(selected) {
                if (uploading || signal.aborted) return;
                const queue = Array.from(selected || []);
                if (!queue.length) return;
                const acceptedExtensions = requiresDetails ? /\.(pdf|jpe?g|png|docx?|xlsx?)$/i : /\.(pdf|docx?)$/i;
                const invalid = queue.find(file => !acceptedExtensions.test(file.name) || file.size > 20 * 1024 * 1024);
                if (invalid) {
                    feedback.textContent = 'Revisa el formato o tamaño de ' + invalid.name + '. El límite es de 20 MB por archivo.';
                    return;
                }

                feedback.textContent = '';
                const reviewBody = resultElement('div');
                const reviewFields = resultElement('div', 'przDocsFields');
                const reviewDate = date.cloneNode(true);
                reviewDate.name = documentType.type + '_fecha_confirmacion';
                const now = new Date();
                const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
                reviewDate.value = date.value || today;
                const reviewModality = modality.cloneNode(true);
                reviewModality.value = modality.value;
                const reviewType = document.createElement('select');
                reviewType.add(new Option(documentType.label, documentType.type));
                const documentFields = requiresDetails ? [['Fecha del documento', reviewDate], ['Modalidad', reviewModality], ['Tipo de documento', reviewType]] : [];
                for (const [name, field] of documentFields) {
                    const label = resultElement('label', '', name);
                    label.append(field);
                    reviewFields.append(field === reviewDate ? dateField(label, reviewDate, name, reviewBody) : label);
                }

                const instructions = resultElement('p', 'przDocsMessage', requiresDetails
                    ? 'Los nombres sugeridos siguen la estructura PRZ_APELLIDO_NOMBRE_TIPO_FECHA_CORRELATIVO. Puedes corregirlos antes de confirmar.'
                    : 'Confirma los archivos que se incorporarán al currículum vitae. Puedes cambiar su nombre si lo necesitas.');
                const names = [];
                const rows = queue.map(file => {
                    const row = resultElement('div', 'przDocsRenameRow');
                    row.append(resultElement('span', 'przOriginalName', 'Original: ' + file.name + ' · ' + Math.round(file.size / 1024) + ' KB'));
                    const label = resultElement('label', '', requiresDetails ? 'Nombre sugerido (puedes editarlo)' : 'Nombre del archivo');
                    const input = document.createElement('input');
                    input.className = 'przProposedName';
                    input.maxLength = 180;
                    if (!requiresDetails) input.value = file.name;
                    input.addEventListener('input', () => { input.dataset.edited = '1'; });
                    names.push(input);
                    label.append(input);
                    row.append(label);
                    return row;
                });
                let uploaded = 0;
                function suggestNames() {
                    const used = new Set(listedDocuments.map(file => file.nombre_original.toLowerCase()));
                    names.forEach(input => {
                        if (input.dataset.edited === '1') used.add(input.value.toLowerCase());
                    });
                    let sequence = 1;
                    names.forEach((input, index) => {
                        if (index < uploaded || input.dataset.edited === '1') return;
                        let suggested;
                        do {
                            suggested = przDocSuggestedName({...profile, nombres: profile?.nombres || ''}, reviewType.value, reviewDate.value || today, queue[index].name, sequence++);
                        } while (used.has(suggested.toLowerCase()));
                        input.value = suggested;
                        used.add(suggested.toLowerCase());
                    });
                }
                if (requiresDetails) {
                    suggestNames();
                    reviewDate.addEventListener('change', suggestNames);
                    reviewType.addEventListener('change', suggestNames);
                }
                const reviewStatus = resultElement('p', 'przDocsMessage');
                reviewStatus.setAttribute('role', 'status');
                if (requiresDetails) reviewBody.append(reviewFields);
                reviewBody.append(instructions, ...rows, reviewStatus);
                przDocModalShow('Confirmar incorporación de ' + queue.length + ' archivo(s)', group.label, reviewBody,
                    '<button type="button" data-doc-cancel>Cancelar</button><button type="button" id="rrhhConfirmContracts" class="primaryDocAction">Confirmar y guardar</button>');

                const confirm = document.getElementById('rrhhConfirmContracts');
                confirm.onclick = async () => {
                    if (uploading || signal.aborted) return;
                    uploading = submit.disabled = confirm.disabled = true;
                    files.disabled = true;
                    try {
                        const used = new Set(listedDocuments.map(file => file.nombre_original.toLowerCase()));
                        const reviewed = queue.map((file, index) => {
                            if (index < uploaded) return file;
                            const filename = przDocNiceName(names[index].value, file);
                            if (used.has(filename.toLowerCase())) throw Error('Nombre ya utilizado: ' + filename);
                            used.add(filename.toLowerCase());
                            return new File([file], filename, {type: file.type, lastModified: file.lastModified});
                        });
                        reviewFields.querySelector('.rw-calendar-toggle[aria-expanded="true"]')?.click();
                        reviewDate.disabled = reviewModality.disabled = reviewType.disabled = true;
                        names.forEach(input => { input.disabled = true; });
                        while (uploaded < queue.length && !signal.aborted) {
                            reviewStatus.textContent = 'Guardando ' + documentType.type + ' ' + (uploaded + 1) + ' de ' + queue.length + '…';
                            await documents.subir({
                                trabajadorId: id, tipoCodigo: documentType.code, archivos: [reviewed[uploaded]],
                                observaciones: documentType.metadata + JSON.stringify({
                                    ...(requiresDetails ? {modalidad: reviewModality.value, fecha: reviewDate.value} : {}),
                                    nombre_origen: queue[uploaded].name,
                                }),
                            });
                            rows[uploaded].append(resultElement('p', 'przDocHint', 'Guardado'));
                            uploaded++;
                        }
                        if (signal.aborted) return;
                        retryFiles = [];
                        modality.value = reviewModality.value;
                        date.value = reviewDate.value;
                        feedback.textContent = uploaded + ' ' + documentType.type + '(s) guardado(s).';
                        if (confirm.isConnected) przDocModalClose();
                    } catch (error) {
                        retryFiles = queue.slice(uploaded);
                        reviewStatus.textContent = error.message;
                        feedback.textContent = uploaded + ' de ' + queue.length + ' ' + documentType.type + '(s) guardado(s).';
                        if (!confirm.isConnected) feedback.textContent += ' ' + error.message;
                    } finally {
                        try {
                            if (!signal.aborted) await refreshDocuments();
                        } catch (error) {
                            feedback.textContent += ' No se pudo actualizar la lista. ' + error.message;
                        }
                        uploading = submit.disabled = confirm.disabled = files.disabled = false;
                        reviewDate.disabled = reviewModality.disabled = reviewType.disabled = uploaded > 0;
                        names.forEach((input, index) => { input.disabled = index < uploaded; });
                    }
                };
            }

            files.addEventListener('change', () => {
                const selected = Array.from(files.files || []);
                files.value = '';
                retryFiles = [];
                review(selected);
            });
            form.addEventListener('submit', event => {
                event.preventDefault();
                if (uploading || signal.aborted) return;
                if (retryFiles.length) review(retryFiles);
                else files.click();
            });
            details.addEventListener('dragover', event => {
                if (!Array.from(event.dataTransfer?.types || []).includes('Files')) return;
                event.preventDefault();
                details.classList.add('przDragOver');
            });
            details.addEventListener('dragleave', event => {
                if (!details.contains(event.relatedTarget)) details.classList.remove('przDragOver');
            });
            details.addEventListener('drop', event => {
                if (!event.dataTransfer?.files.length) return;
                event.preventDefault();
                details.classList.remove('przDragOver');
                details.open = true;
                retryFiles = [];
                review(event.dataTransfer.files);
            });
        }

        function renderCategory(group) {
            if (group.key === 'identidad') return renderIdentity(group);
            const details = resultElement('details', 'przDocCategory');
            details.dataset.registeredDocSection = group.key;
            const heading = resultElement('summary');
            const icon = resultElement('span', 'przDocIcon');
            icon.innerHTML = przDocIcon(group.icon);
            const description = resultElement('span', 'przDocHeading');
            const label = resultElement('small');
            description.append(resultElement('strong', '', group.label), label);
            const chevron = resultElement('span', 'przDocChevron', '›');
            chevron.setAttribute('aria-hidden', 'true');
            heading.append(icon, description, chevron);
            const body = resultElement('div', 'przDocCategoryBody');
            const cards = resultElement('div', 'przDocCards');
            details.append(heading, body);
            if (['contratos', 'anexos', 'cv'].includes(group.key)) {
                renderReviewedDocumentUpload(details, body, group);
            } else if (group.types.length) {
                const upload = resultElement('form');
                const fields = resultElement('div', 'przDocUpload');
                const type = document.createElement('select');
                type.required = true;
                for (const item of group.types) type.add(new Option(item.nombre, String(item.id)));
                const year = document.createElement('input');
                year.type = 'number';
                year.min = '1900';
                year.max = '9999';
                const month = document.createElement('select');
                month.add(new Option('Selecciona un mes', ''));
                for (let index = 0; index < 12; index++) {
                    month.add(new Option(monthFormat.format(new Date(2024, index, 1)), String(index + 1)));
                }
                const files = document.createElement('input');
                files.type = 'file';
                files.multiple = true;
                files.required = true;
                files.accept = '.pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx';
                for (const [name, field] of [['Tipo de documento', type], ['Año', year], ['Mes', month], ['Seleccionar archivos', files]]) {
                    const fieldLabel = resultElement('label', field === files ? 'przDocFileLabel' : '', name);
                    fieldLabel.append(field);
                    fields.append(fieldLabel);
                }
                const submit = resultElement('button', 'przSectionUpload', 'Adjuntar archivos');
                submit.type = 'submit';
                const feedback = resultElement('p', 'dirFine');
                feedback.setAttribute('role', 'status');
                upload.append(fields, submit, feedback);
                const updatePeriod = () => {
                    year.required = month.required = Boolean(group.types.find(item => String(item.id) === type.value)?.requiere_periodo);
                };
                type.addEventListener('change', updatePeriod);
                updatePeriod();
                upload.addEventListener('submit', async event => {
                    event.preventDefault();
                    if (submit.disabled) return;
                    submit.disabled = true;
                    feedback.textContent = 'Subiendo archivos…';
                    try {
                        const saved = await documents.subir({
                            trabajadorId: id, tipoId: type.value, archivos: files.files, anio: year.value, mes: month.value,
                            onProgress: (done, total) => { feedback.textContent = `Subiendo archivos (${done}/${total})…`; },
                        });
                        files.value = '';
                        feedback.textContent = `${saved.length} archivo(s) guardado(s).`;
                    } catch (error) {
                        feedback.textContent = error.message;
                    } finally {
                        try {
                            await refreshDocuments();
                        } catch (error) {
                            feedback.textContent += ' No se pudo actualizar la lista. ' + error.message;
                        }
                        submit.disabled = false;
                    }
                });
                body.append(upload);
            } else {
                body.append(resultElement('p', 'przDocHint', group.key === 'sinclasificar'
                    ? 'Arrastra archivos desde otras categorías o utiliza el selector «Mover a».'
                    : 'Este apartado no tiene tipos de documento activos.'));
            }
            body.append(cards);
            library.append(details);

            return () => {
                label.textContent = `${group.files.length} archivo(s) · ${group.help}`;
                cards.replaceChildren(...(group.files.length
                    ? group.files.map(file => renderFile(file, group))
                    : [resultElement('p', 'przNoFiles', 'Sin documentos en este apartado.')]));
            };
        }

        const renderGroups = groups.map(renderCategory);
        let refreshVersion = 0;
        let listedDocuments = [];

        const draggedDocumentType = 'application/x-savia-rrhh-document';
        const dropCategory = event => event.target.closest('details[data-registered-doc-section], details[data-doc-section]');
        library.addEventListener('dragover', event => {
            if (!Array.from(event.dataTransfer?.types || []).includes(draggedDocumentType)) return;
            const category = dropCategory(event);
            if (!category) return;
            event.preventDefault();
            event.dataTransfer.dropEffect = 'move';
            category.classList.add('przDragOver');
        }, {signal});
        library.addEventListener('dragleave', event => {
            const category = dropCategory(event);
            if (category && !category.contains(event.relatedTarget)) category.classList.remove('przDragOver');
        }, {signal});
        library.addEventListener('drop', event => {
            const documentId = event.dataTransfer?.getData(draggedDocumentType);
            if (!documentId) return;
            const category = dropCategory(event);
            if (!category) return;
            event.preventDefault();
            category.classList.remove('przDragOver');
            const file = listedDocuments.find(item => String(item.id) === documentId);
            const target = groups.find(group => group.key === (category.dataset.registeredDocSection || category.dataset.docSection));
            if (!file || !target) return;
            const source = groups.find(group => group.files.includes(file));
            const card = Array.from(library.querySelectorAll('[data-registered-doc-id]')).find(item => item.dataset.registeredDocId === documentId);
            const select = card?.querySelector('select');
            if (source?.key === 'sinclasificar' && source !== target && select && !select.disabled) moveFile(file, target, select, source);
        }, {signal});

        function updateDocumentGroups(files) {
            listedDocuments = files;
            for (const group of groups) group.files = [];
            for (const file of files) {
                const code = file.tipo_documento?.codigo ?? types.find(type => String(type.id) === String(file.tipo_documento_id))?.codigo;
                groupByCode(code).files.push(file);
            }
            renderGroups.forEach(render => render());
            document.dispatchEvent(new CustomEvent('rrhh:document-count', {detail: {id, count: files.length}}));
            if (!panel.hidden) counter.textContent = ' · ' + files.length;
        }

        async function refreshDocuments() {
            const version = ++refreshVersion;
            const files = await documents.listar(id);
            if (signal.aborted || version !== refreshVersion || !library.isConnected) return;
            updateDocumentGroups(files);
        }

        await refreshDocuments();
        status.textContent = '';
        status.hidden = true;
    } catch (error) {
        if (signal.aborted) return;
        status.textContent = error.message;
        if (error.status !== 403) panel.append(button('Reintentar', () => showDocuments(id)));
    }
 }
 function prepareForm(title) {
    f.reset();
    clearTimeout(emailTimer);
    emailCheck++;
    updateEmailStatus();
    updatePhoneStatus();
    updateRutStatus();
    f.hidden = false;
    q('rwList').hidden = true;
    q('rwList').replaceChildren();
    q('rwTitle').textContent = title;
    msg('');
    showStep(0);
 }

 function openNew() {
    if (d.open) return;
    editingId = null;
    prepareForm('Registrar trabajador');
    d.showModal();
    loadUsers();
    loadAreas();
 }

 async function openEdit(worker) {
    if (busy) return;
    editingId = worker.id;
    prepareForm('Editar ficha del trabajador');
    const contract = worker.contratos?.[0] || {};
    const values = {...worker, ...contract, tipo_vinculo: contract.tipo_contrato === 'honorarios'
        ? 'honorarios' : contract.tipo_contrato || contract.tipo_jornada ? 'codigo_trabajo' : ''};
    for (const [name, , type] of groups.flat()) {
        if (['usuario_id', 'area', 'dependencia'].includes(name)) continue;
        const value = values[name] ?? '';
        el(name).value = type === 'date' ? String(value).slice(0, 10) : value;
        if (name === 'rut') updateRutStatus();
        if (name === 'telefono') {
            phone.value = formatPhone(phone.value);
            updatePhoneStatus();
        }
    }
    conditional();
    busy = true;
    q('rwNext').disabled = true;
    try {
        await Promise.all([loadAreas(contract.area || '', worker.dependencia || ''), loadUsers()]);
    } finally {
        q('rwNext').disabled = false;
        busy = false;
    }
    if (editingId !== worker.id || f.hidden) return;
    if (worker.usuario_id) {
        const select = el('usuario_id');
        const id = String(worker.usuario_id);
        if (!Array.from(select.options).some(option => option.value === id)) {
            select.add(new Option(worker.usuario?.name || 'Usuario vinculado', id));
        }
        select.value = id;
    }
    updateEmailStatus();
 }
 original.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();openNew();},true);
 const source = document.getElementById('directorySource');
 if (source) {
    const status = document.getElementById('directoryRegisteredStatus');
    const areaFilter = document.getElementById('directoryAreaFilter');
    const originalAreas = Array.from(areaFilter.options);
    let loadVersion = 0;

    function renderDirectorySource() {
        const registered = directoryUsesRegistered();
        const previousArea = areaFilter.value;
        const names = [...new Set(directoryRegisteredProfiles.map(profile => profile.area).filter(Boolean))];
        areaFilter.replaceChildren(...(registered
            ? [new Option('Todas las áreas', 'all'), ...names.sort((a, b) => a.localeCompare(b, 'es')).map(name => new Option(name, name)), new Option('Sin área asignada', 'none')]
            : originalAreas));
        areaFilter.value = Array.from(areaFilter.options).some(option => option.value === previousArea) ? previousArea : 'all';
        status.hidden = !registered || !status.textContent;
        document.getElementById('dirExplanation').hidden = registered;
        directoryRender();
    }

    async function loadDirectoryWorkers() {
        const version = ++loadVersion;
        status.textContent = 'Cargando trabajadores registrados…';
        renderDirectorySource();
        try {
            const workers = [];
            for (let page = 1, lastPage = 1; page <= lastPage; page++) {
                const data = await request(api + '?page=' + page);
                if (version !== loadVersion) return;
                workers.push(...data.data);
                lastPage = data.last_page;
            }
            directoryRegisteredProfiles = workers.map(worker => {
                const contract = worker.ultimo_contrato || worker.ultimo_contrato_sin_fecha;
                return {
                    id: 'rrhh:' + worker.id,
                    registered: true,
                    nombres: worker.nombres,
                    apellido1: worker.apellido_paterno,
                    apellido2: worker.apellido_materno,
                    rut: worker.rut,
                    formacion: worker.formacion,
                    dependencia: worker.dependencia,
                    documentCount: worker.documentos_count ?? 0,
                    avanceFicha: worker.avance_ficha,
                    active: worker.activo,
                    area: contract?.area,
                    cargo: contract?.cargo,
                    inicio: contract?.fecha_inicio?.slice(0, 10),
                    termino: contract?.fecha_termino?.slice(0, 10),
                    tipoContrato: contract?.tipo_contrato,
                    situacionAdministrativa: contract?.situacion_administrativa,
                    jefaturaDirecta: contract?.jefatura_directa,
                    jornadaContractual: contract?.jornada_contractual,
                    estadoVinculo: contract?.estado_vinculo,
                    modalidadInstitucional: contract?.tipo_contrato === 'honorarios' ? 'hon' : contract?.tipo_contrato ? 'ct' : '',
                };
            });
            status.textContent = '';
        } catch (error) {
            if (version !== loadVersion) return;
            status.textContent = 'No se pudieron actualizar las fichas registradas. ' + error.message;
        }
        renderDirectorySource();
    }

    document.addEventListener('rrhh:open-worker', event => {
        const {id, section} = event.detail;
        if (section === 'docs') {
            showDocuments(id);
            return;
        }
        if (!d.open) d.showModal();
        showDetail(id, section === 'edit');
    });
    document.addEventListener('rrhh:document-count', event => {
        const {id, count} = event.detail;
        const profile = directoryRegisteredProfiles.find(item => item.id === 'rrhh:' + id);
        if (!profile) return;
        profile.documentCount = count;
        if (directoryUsesRegistered()) directoryRender();
    });
    document.addEventListener('rrhh:worker-saved', loadDirectoryWorkers);
    source.addEventListener('change', () => {
        if (directoryUsesRegistered()) loadDirectoryWorkers();
        else renderDirectorySource();
    });
    document.getElementById('directorySourceLabel').hidden = false;
    directoryRegisteredEnabled = true;
    loadDirectoryWorkers();
 }
 const listButton = document.getElementById('directoryRegisteredWorkers');
 if (listButton) {
    listButton.addEventListener('click', () => {
        if (!d.open) d.showModal();
        showList();
    });
    listButton.hidden = false;
 }
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

function calcularAntiguedad(fechaIngreso, fechaDesvinculacion = null) {

    if (!fechaIngreso) {
        return 'No calculada';
    }

    const inicio = new Date(fechaIngreso + 'T00:00:00');
    const hoy = new Date();

    hoy.setHours(0, 0, 0, 0);

    if (Number.isNaN(inicio.getTime())) {
        return 'Fecha incorrecta';
    }

    if (inicio > hoy) {
        return 'Pendiente de ingreso';
    }

    let fin = hoy;

    if (fechaDesvinculacion) {
        const desvinculacion = new Date(
            fechaDesvinculacion + 'T00:00:00'
        );

        if (Number.isNaN(desvinculacion.getTime()) ||
            desvinculacion < inicio) {
            return 'Fecha incorrecta';
        }

        if (desvinculacion <= hoy) {
            fin = desvinculacion;
        }
    }

    function sumarMeses(fecha, cantidad) {
        const resultado = new Date(fecha.getTime());
        const dia = resultado.getDate();

        resultado.setDate(1);
        resultado.setMonth(resultado.getMonth() + cantidad);

        const ultimoDia = new Date(
            resultado.getFullYear(),
            resultado.getMonth() + 1,
            0
        ).getDate();

        resultado.setDate(Math.min(dia, ultimoDia));

        return resultado;
    }

    let totalMeses =
        (fin.getFullYear() - inicio.getFullYear()) * 12 +
        fin.getMonth() - inicio.getMonth();

    if (sumarMeses(inicio, totalMeses) > fin) {
        totalMeses--;
    }

    const anios = Math.floor(totalMeses / 12);
    const meses = totalMeses % 12;

    const referencia = sumarMeses(inicio, totalMeses);

    const dias = Math.round(
        (
            Date.UTC(
                fin.getFullYear(),
                fin.getMonth(),
                fin.getDate()
            ) -
            Date.UTC(
                referencia.getFullYear(),
                referencia.getMonth(),
                referencia.getDate()
            )
        ) / 86400000
    );

    return [
        `${anios} ${anios === 1 ? 'año' : 'años'}`,
        `${meses} ${meses === 1 ? 'mes' : 'meses'}`,
        `${dias} ${dias === 1 ? 'día' : 'días'}`
    ].join(', ');
}
