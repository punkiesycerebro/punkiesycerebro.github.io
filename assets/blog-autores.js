'use strict';
(async () => {
  const B=window.JimmyBlog,$=id=>document.getElementById(id),esc=B.escape;
  let session=null,profile=null,posts=[],current=null,images=[],dirty=false,uploading=false,refreshing=null,c,listPage=0,authorNames={};
  const tell=(text,error=false)=>{$('author-status').textContent=text;$('author-status').dataset.state=error?'error':'info';};
  const saveSession=value=>{session=value;try{if(value)sessionStorage.setItem('pyc-blog-session',JSON.stringify(value));else sessionStorage.removeItem('pyc-blog-session');}catch{}};
  async function token(){
    if(!session)throw Error('Inicia sesión para continuar.');
    if(session.expires_at*1000-Date.now()<60000){
      if(!refreshing)refreshing=B.api('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:session.refresh_token}})
        .then(s=>{saveSession({...s,expires_at:s.expires_at||Math.floor(Date.now()/1000)+s.expires_in});return s.access_token;})
        .catch(()=>{saveSession(null);throw Error('La sesión terminó. Vuelve a entrar.');}).finally(()=>{refreshing=null;});
      return refreshing;
    }
    return session.access_token;
  }
  const request=async(path,opts={})=>B.api(path,{...opts,token:await token()});
  const pending=()=>!dirty||window.confirm('Tienes cambios sin guardar. ¿Quieres continuar sin guardarlos?');
  const busy=value=>{$('save-draft').disabled=value;$('publish-post').disabled=value;$('blog-images-input').disabled=value;};
  function renderImages(){
    $('editor-images').innerHTML=images.map((src,i)=>'<div><img src="'+esc(src)+'" alt="Fotografía '+(i+1)+'"><button class="btn" type="button" data-remove-image="'+i+'">Quitar foto</button></div>').join('');
  }
  function edit(post=null){
    current=post;images=(post?.images||[]).filter(x=>B.image(x,c));
    $('post-title').value=post?.title||'';$('post-excerpt').value=post?.excerpt||'';
    $('post-body').value=post?.body||'';$('post-category').value=post?.category||'Reflexiones';
    $('editor-title').textContent=post?'Editar publicación':'Nueva publicación';
    $('post-date').textContent=post?.published_at?'Publicado el '+B.date(post.published_at):'La fecha se asignará al publicar.';
    $('delete-post').hidden=!post;$('unpublish-post').hidden=post?.status!=='published';
    $('publish-post').textContent=post?.status==='published'?'GUARDAR CAMBIOS':'PUBLICAR';
    $('save-draft').hidden=post?.status==='published';
    $('blog-images-input').value='';renderImages();$('post-editor').hidden=false;dirty=false;
  }
  async function listPosts(reset=false){
    if(reset)listPage=0;
    let path='/rest/v1/blog_posts?select=*&order=updated_at.desc&limit=20&offset='+(listPage*20);
    if(profile.role!=='admin')path+='&author_id=eq.'+session.user.id;
    posts=await request(path);
    $('author-posts').innerHTML=posts.length?posts.map(p=>'<article class="author-post"><div><p class="eyebrow">'+(p.status==='published'?'PUBLICADO':'BORRADOR')+'</p><h3>'+esc(p.title)+'</h3><p class="blog-meta">'+esc(authorNames[p.author_id]||profile.display_name)+' · '+(p.published_at?B.date(p.published_at):'Sin publicar')+'</p></div><div class="blog-actions"><button class="btn" type="button" data-edit-post="'+esc(p.id)+'">EDITAR</button>'+(p.status==='published'?'<a class="btn" href="'+B.articleUrl(p.slug)+'" target="_blank" rel="noopener noreferrer">VER ↗</a>':'')+'</div></article>').join(''):'<p>Todavía no tienes publicaciones. Pulsa «Nueva publicación».</p>';
    $('author-list-note').textContent='Página '+(listPage+1);$('author-previous').disabled=listPage===0;$('author-next').disabled=posts.length<20;
  }
  async function listAuthors(){
    if(profile.role!=='admin')return;
    const authors=await request('/rest/v1/blog_profiles?select=id,display_name,role,active&order=display_name');
    authorNames=Object.fromEntries(authors.map(a=>[a.id,a.display_name]));
    $('authors-list').innerHTML=authors.map(a=>'<li><span>'+esc(a.display_name)+' · '+(a.role==='admin'?'Administrador':'Autor')+' · '+(a.active?'Activo':'Desactivado')+'</span>'+(a.id!==session.user.id?'<button class="btn" type="button" data-author-id="'+esc(a.id)+'" data-active="'+String(!a.active)+'">'+(a.active?'DESACTIVAR':'ACTIVAR')+'</button>':'')+'</li>').join('');
  }
  async function enter(){
    const user=await request('/auth/v1/user');saveSession({...session,user});
    const rows=await request('/rest/v1/blog_profiles?select=*&id=eq.'+user.id);
    profile=rows[0];if(!profile?.active)throw Error('Tu cuenta aún no tiene acceso de autor. Contacta al administrador.');
    $('login-panel').hidden=true;$('author-panel').hidden=false;$('author-name').textContent=profile.display_name;
    $('manage-authors').hidden=profile.role!=='admin';await listAuthors();await listPosts();tell('');
  }
  $('login-form').addEventListener('submit',async e=>{
    e.preventDefault();const button=$('login-submit');button.disabled=true;tell('Entrando…');
    try{const data=await B.api('/auth/v1/token?grant_type=password',{method:'POST',body:{email:$('login-email').value.trim(),password:$('login-password').value}});
      saveSession({...data,expires_at:data.expires_at||Math.floor(Date.now()/1000)+data.expires_in});$('login-password').value='';await enter();
    }catch(error){saveSession(null);profile=null;$('login-panel').hidden=false;$('author-panel').hidden=true;tell(error.status===400?'Revisa el correo y la contraseña.':error.message,true);}finally{button.disabled=false;}
  });
  $('show-password-change').addEventListener('click',()=>{$('recovery-panel').hidden=false;$('new-password').focus();});
  $('logout').addEventListener('click',async()=>{if(!pending())return;try{await request('/auth/v1/logout',{method:'POST'});}catch{}saveSession(null);dirty=false;location.replace('autores.html');});
  $('new-post').addEventListener('click',()=>{if(pending()){edit();$('post-title').focus();}});
  $('author-previous').addEventListener('click',async()=>{if(listPage>0){listPage--;try{await listPosts();}catch(e){tell(e.message,true);}}});
  $('author-next').addEventListener('click',async()=>{listPage++;try{await listPosts();}catch(e){tell(e.message,true);}});
  $('author-posts').addEventListener('click',e=>{const btn=e.target.closest('[data-edit-post]');if(btn&&pending()){edit(posts.find(p=>p.id===btn.dataset.editPost));$('post-editor').scrollIntoView({behavior:'auto'});}});
  $('post-editor').addEventListener('input',()=>{dirty=true;});
  $('editor-images').addEventListener('click',e=>{const b=e.target.closest('[data-remove-image]');if(b){images.splice(Number(b.dataset.removeImage),1);dirty=true;renderImages();}});
  $('blog-images-input').addEventListener('change',async e=>{
    const files=[...e.target.files];if(!files.length)return;
    if(images.length+files.length>8){tell('Puedes incluir hasta 8 fotos por publicación.',true);e.target.value='';return;}
    if(files.some(f=>!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>8388608)){tell('Usa fotos JPG, PNG o WebP de hasta 8 MB cada una.',true);e.target.value='';return;}
    uploading=true;busy(true);tell('Subiendo fotografías…');
    try{for(const file of files){const extension={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[file.type];
      const path=session.user.id+'/'+crypto.randomUUID()+'.'+extension;
      await request('/storage/v1/object/blog-images/'+path,{method:'POST',body:file,headers:{'Content-Type':file.type,'x-upsert':'false'}});
      images.push(c.url+'/storage/v1/object/public/blog-images/'+path);dirty=true;renderImages();
    }tell('Fotografías listas. Guarda la publicación para conservarlas.');}
    catch(error){tell(error.message,true);}finally{uploading=false;busy(false);e.target.value='';}
  });
  async function save(status){
    if(uploading)return;if(!$('post-editor').reportValidity())return;
    if(status==='published'&&!$('post-body').value.trim()){tell('Añade el texto antes de publicar.',true);return;}
    busy(true);tell('Guardando…');
    try{
      const body={title:$('post-title').value.trim(),body:$('post-body').value.trim(),excerpt:$('post-excerpt').value.trim()||$('post-body').value.trim().slice(0,180),category:$('post-category').value.trim(),images,status};
      let path='/rest/v1/blog_posts',method='POST';
      if(current){path+='?id=eq.'+current.id+'&updated_at=eq.'+encodeURIComponent(current.updated_at);method='PATCH';}
      else{body.author_id=session.user.id;const prefix=body.title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,100)||'publicacion';body.slug=prefix+'-'+crypto.randomUUID().slice(0,8);}
      const rows=await request(path,{method,body,headers:{Prefer:'return=representation'}});
      if(!rows?.length)throw Error('La publicación cambió desde otra sesión o no tienes permiso. Recarga antes de editarla.');
      edit(rows[0]);await listPosts(true);tell(status==='published'?'Publicación guardada y visible en el blog.':'Borrador guardado; solo los autores autorizados pueden verlo.');
    }catch(error){tell(error.message,true);}finally{busy(false);}
  }
  $('post-editor').addEventListener('submit',e=>{e.preventDefault();save('published');});
  $('save-draft').addEventListener('click',()=>save('draft'));
  $('unpublish-post').addEventListener('click',()=>{if(confirm('¿Retirar la publicación del blog y conservarla como borrador?'))save('draft');});
  $('delete-post').addEventListener('click',async()=>{
    if(!current||!confirm('¿Eliminar esta publicación definitivamente?'))return;busy(true);
    try{const rows=await request('/rest/v1/blog_posts?id=eq.'+current.id+'&updated_at=eq.'+encodeURIComponent(current.updated_at),{method:'DELETE',headers:{Prefer:'return=representation'}});
      if(!rows?.length)throw Error('La publicación cambió o no tienes permiso. Recarga la lista.');
      dirty=false;current=null;$('post-editor').hidden=true;await listPosts();tell('Publicación eliminada.');
    }catch(error){tell(error.message,true);}finally{busy(false);}
  });
  $('preview-post').addEventListener('click',()=>{
    $('preview-title').textContent=$('post-title').value||'Sin título';$('preview-body').textContent=$('post-body').value;
    $('preview-meta').textContent=(current&&current.author_id!==session.user.id?(authorNames[current.author_id]||'Autor original'):profile.display_name)+' · '+(current?.published_at?B.date(current.published_at):'Borrador sin publicar');
    $('preview-images').replaceChildren(...images.map(src=>{const img=document.createElement('img');img.src=src;img.alt='Vista previa';return img;}));$('preview-dialog').showModal();
  });
  $('close-preview').addEventListener('click',()=>$('preview-dialog').close());
  $('change-password-form').addEventListener('submit',async e=>{e.preventDefault();const password=$('new-password').value;
    try{await request('/auth/v1/user',{method:'PUT',body:{password}});$('new-password').value='';$('recovery-panel').hidden=true;if(!profile)await enter();tell('Contraseña actualizada.');}
    catch(error){tell(error.message,true);}
  });
  $('forgot-password').addEventListener('click',async()=>{
    const email=$('login-email').value.trim();if(!email||!$('login-email').reportValidity()){tell('Escribe tu correo para recuperar el acceso.',true);return;}
    try{await B.api('/auth/v1/recover?redirect_to='+encodeURIComponent(location.origin+'/autores.html'),{method:'POST',body:{email}});tell('Si la cuenta existe, recibirás instrucciones en tu correo. Revisa también spam.');}
    catch(error){tell('No se pudo enviar el correo: '+error.message,true);}
  });
  $('add-author-form').addEventListener('submit',async e=>{
    e.preventDefault();try{await request('/rest/v1/blog_profiles',{method:'POST',headers:{Prefer:'return=representation'},body:{id:$('author-uuid').value.trim(),display_name:$('author-display-name').value.trim(),role:'author',active:true}});e.target.reset();await listAuthors();tell('Autor habilitado.');}catch(error){tell(error.message,true);}
  });
  $('authors-list').addEventListener('click',async e=>{const b=e.target.closest('[data-author-id]');if(!b)return;
    try{await request('/rest/v1/blog_profiles?id=eq.'+b.dataset.authorId,{method:'PATCH',body:{active:b.dataset.active==='true'}});await listAuthors();tell('Permisos actualizados.');}catch(error){tell(error.message,true);}
  });
  window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
  try{
    c=await B.config();const hash=new URLSearchParams(location.hash.slice(1));
    if(hash.has('access_token')){
      const access_token=hash.get('access_token'),refresh_token=hash.get('refresh_token'),recovery=hash.get('type')==='recovery';
      history.replaceState(null,'','autores.html');
      if(!recovery||!access_token||!refresh_token)throw Error('El enlace de acceso no es válido.');
      saveSession({access_token,refresh_token,expires_at:Math.floor(Date.now()/1000)+(Number(hash.get('expires_in'))||3600)});
      const user=await request('/auth/v1/user');saveSession({...session,user});
      $('login-panel').hidden=true;$('recovery-panel').hidden=false;tell('Establece tu nueva contraseña.');
      return;
    }
    try{const value=sessionStorage.getItem('pyc-blog-session');if(value)session=JSON.parse(value);}catch{}
    if(session?.access_token)await enter();
  }catch(error){saveSession(null);profile=null;$('login-panel').hidden=false;$('author-panel').hidden=true;tell(error.message,true);}
})();
