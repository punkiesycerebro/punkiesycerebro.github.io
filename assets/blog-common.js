'use strict';
window.JimmyBlog = (() => {
  let configPromise;
  const config = () => configPromise || (configPromise = fetch('content/blog-config.json', {cache:'no-store'})
    .then(r => { if (!r.ok) throw Error('No se pudo cargar la configuración.'); return r.json(); })
    .then(c => { const u=new URL(c.url); if(u.protocol!=='https:' || !u.hostname.endsWith('.supabase.co') || !String(c.publishableKey).startsWith('sb_publishable_')) throw Error('Configuración no válida.'); return {...c,url:u.origin}; }));
  const escape = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const date = value => value ? new Intl.DateTimeFormat('es-CO',{day:'numeric',month:'long',year:'numeric',timeZone:'America/Bogota'}).format(new Date(value)) : '';
  const api = async (path,options={}) => {
    const c=await config(), controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),45000);
    try {
      const headers={apikey:c.publishableKey,...options.headers};
      if(options.token) headers.Authorization='Bearer '+options.token;
      if(options.body && !(options.body instanceof Blob)) headers['Content-Type']='application/json';
      const response=await fetch(c.url+path,{method:options.method||'GET',headers,body:options.body instanceof Blob?options.body:options.body?JSON.stringify(options.body):undefined,signal:controller.signal});
      const text=await response.text(); let data;try{data=text?JSON.parse(text):null;}catch{data=null;}
      if(!response.ok) { const error=Error(data?.msg||data?.message||data?.error_description||'No se pudo completar la operación.');error.status=response.status;throw error; }
      return data;
    } finally { clearTimeout(timeout); }
  };
  const image = (value,c) => { try { const u=new URL(value);return u.protocol==='https:' && u.origin===c.url && u.pathname.startsWith('/storage/v1/object/public/blog-images/')?u.href:''; }catch{return '';} };
  const articleUrl = slug => 'blog.html?publicacion='+encodeURIComponent(slug);
  const menu=document.querySelector('.blog-menu-toggle'),nav=document.getElementById('blog-menu');
  if(menu && nav) menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);});
  document.addEventListener('keydown',event=>{if(event.key==='Escape' && menu && nav){menu.setAttribute('aria-expanded','false');nav.classList.remove('open');}});
  return {config,api,escape,date,image,articleUrl};
})();
