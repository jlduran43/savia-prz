(()=>{
'use strict';
const c=window.SAVIA_RECEPCION;if(!c)return;
const marker=c.prefix+'sync_revision';
const entries=()=>Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith(c.prefix)&&k!==marker).sort().map(k=>[k,localStorage.getItem(k)]));
let rev=c.revision, baseline=JSON.stringify(Object.fromEntries(Object.entries(c.datos||{}).sort(([a],[b])=>a.localeCompare(b)))),busy=false,blocked=false,localOK=true;
const canonical=o=>JSON.stringify(Object.fromEntries(Object.keys(o).sort().map(k=>[k,o[k]])));
baseline=canonical(c.datos||{});
let initial='';
try{
 const old=localStorage.getItem(marker),local=canonical(entries());
 if(old!==null && Number(old)===rev){initial=local===baseline?'Cambios guardados en SAVIA':'Cambios locales pendientes de sincronizar';}
 else if(old!==null && local!==baseline){blocked=true;initial='Conflicto con otra sesión. Descarga un respaldo JSON antes de continuar.';}
 else {for(const k of Object.keys(entries()))localStorage.removeItem(k);for(const [k,v] of Object.entries(c.datos||{}))if(k.startsWith(c.prefix)&&k!==marker)localStorage.setItem(k,v);localStorage.setItem(marker,String(rev));initial='Borrador recuperado de SAVIA';}
}catch(e){localOK=false;blocked=true;initial='Almacenamiento local no disponible. No continúes sin respaldo.';}
let label;
function status(s){if(label)label.textContent=s;}
async function sync(){
 if(blocked||busy||!localOK)return;
 let data,serialized;
 try{window.przV12AutoFlush?.();data=entries();serialized=canonical(data);}catch(e){status('No se pudo leer el respaldo local');return;}
 if(serialized===baseline)return;
 busy=true;status('Guardando en SAVIA…');
 try{const response=await fetch(c.url,{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json','Accept':'application/json','X-CSRF-TOKEN':c.csrf},body:JSON.stringify({revision:rev,datos:data})});
 if(response.status===409){blocked=true;status('Conflicto: descarga respaldo JSON. No se sobrescribió el servidor.');return;}
 if(response.status===401||response.status===419||response.redirected){status('Sesión expirada: respaldo local. Vuelve a iniciar sesión.');return;}
 if(!response.ok)throw Error('HTTP '+response.status);
 const result=await response.json();rev=result.revision;localStorage.setItem(marker,String(rev));baseline=serialized;status('Campos guardados en SAVIA · '+new Date().toLocaleTimeString('es-CL'));
 }catch(e){status('Sin guardado en servidor; cambios locales pendientes ('+e.message+')');}finally{busy=false;}
}
document.addEventListener('DOMContentLoaded',()=>{
 const bar=document.createElement('div');bar.style.cssText='position:fixed;bottom:10px;right:12px;z-index:99999;background:white;color:#234536;border:1px solid #b5cabc;border-radius:8px;padding:10px;box-shadow:0 2px 12px #0002;font:13px system-ui;max-width:90vw;display:flex;gap:10px;align-items:center;flex-wrap:wrap';
 label=document.createElement('span');label.textContent=initial;bar.append(label);
 const button=document.createElement('button');button.textContent='Guardar borrador';button.onclick=sync;bar.append(button);
 const back=document.createElement('a');back.href=c.list;back.textContent='Mis recepciones';back.onclick=async e=>{e.preventDefault();await sync();if(blocked||canonical(entries())!==baseline){if(!confirm('Existen cambios sin confirmar en SAVIA. ¿Volver de todas formas?'))return;}location.href=c.list;};bar.append(back);document.body.append(bar);
 setInterval(sync,2500);window.addEventListener('online',sync);window.addEventListener('beforeunload',e=>{try{window.przV12AutoFlush?.();if(canonical(entries())!==baseline){e.preventDefault();e.returnValue='';}}catch(_){}});
});
})();
