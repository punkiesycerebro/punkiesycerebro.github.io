'use strict';
(async () => {
  const B=window.JimmyBlog, $=id=>document.getElementById(id), esc=B.escape;
  const list=$('blog-list'),note=$('blog-status'),filters=$('blog-filters'),pager=$('blog-pagination');
  let c,request=0;
  const status=text=>{note.textContent=text;};
  const safeImg=post => (post.images||[]).map(x=>B.image(x,c)).find(Boolean)||'assets/logo-letras.png';
  const card=(post,featured=false)=>'<article class="blog-card'+(featured?' blog-featured':'')+'"><a href="'+B.articleUrl(post.slug)+'" class="blog-card-image" aria-label="Leer: '+esc(post.title)+'"><img src="'+esc(safeImg(post))+'" alt="" loading="lazy"></a><div class="blog-card-copy"><p class="eyebrow">'+esc(post.category)+'</p><h2><a href="'+B.articleUrl(post.slug)+'">'+esc(post.title)+'</a></h2><p class="blog-meta">'+esc(post.author_name)+' · <time datetime="'+esc(post.published_at)+'">'+esc(B.date(post.published_at))+'</time></p><p>'+esc(post.excerpt)+'</p><a class="blog-read" href="'+B.articleUrl(post.slug)+'">LEER PUBLICACIÓN →</a></div></article>';
  const options=(id,values,label,valueOf,textOf)=>{const select=$(id),selected=select.value;select.replaceChildren(new Option(label,''),...values.map(v=>new Option(textOf(v),valueOf(v))));select.value=selected;};
  async function load() {
    const version=++request;status('Cargando publicaciones…');list.setAttribute('aria-busy','true');
    const query=new URLSearchParams(location.search),rawPage=Number(query.get('pagina')),page=Number.isSafeInteger(rawPage)&&rawPage>0?rawPage:1;
    const args={p_search:$('blog-search').value.trim(),p_author:$('blog-author').value||null,p_category:$('blog-category').value,p_year:$('blog-year').value?Number($('blog-year').value):null,p_page:page};
    try {
      const data=await B.api('/rest/v1/rpc/blog_catalog',{method:'POST',body:args});if(version!==request)return;
      const total=Number(data.total)||0,pages=Math.max(1,Math.ceil(total/9));
      if(page>pages){query.set('pagina',String(pages));history.replaceState(null,'','blog.html?'+query);return load();}
      options('blog-author',data.authors||[],'Todos los autores',v=>v.id,v=>v.name);
      options('blog-category',data.categories||[],'Todas las categorías',v=>v,v=>v);
      options('blog-year',data.years||[],'Todos los años',v=>String(v),v=>String(v));
      $('blog-archive').replaceChildren(...(data.years||[]).map(year=>{const a=document.createElement('a');a.href='blog.html?anio='+year;a.textContent=year;return a;}));
      list.innerHTML=(data.posts||[]).map((p,i)=>card(p,page===1 && i===0 && !args.p_search && !args.p_author && !args.p_category && !args.p_year)).join('');
      status(total?total+' publicaciones · Página '+page+' de '+pages:(args.p_search||args.p_author||args.p_category||args.p_year?'No hay publicaciones con esos filtros.':'Las primeras publicaciones de Jimmy Jazz estarán aquí.'));
      pager.replaceChildren();if(pages>1){
        const numbers=[...new Set([1,page-1,page,page+1,pages].filter(x=>x>=1 && x<=pages))].sort((a,b)=>a-b);
        const link=(text,n)=>{const a=document.createElement('a'),q=new URLSearchParams(location.search);q.set('pagina',n);a.href='blog.html?'+q;a.textContent=text;if(n===page)a.setAttribute('aria-current','page');return a;};
        if(page>1)pager.append(link('← Anterior',page-1));let previous=0;
        for(const n of numbers){if(previous && n-previous>1){const dots=document.createElement('span');dots.textContent='…';pager.append(dots);}pager.append(link(String(n),n));previous=n;}
        if(page<pages)pager.append(link('Siguiente →',page+1));
      }
    }catch{if(version===request){status('No pudimos cargar las publicaciones. Inténtalo de nuevo más tarde.');list.replaceChildren();pager.replaceChildren();}}
    finally{if(version===request)list.removeAttribute('aria-busy');}
  }
  try {
    c=await B.config();const q=new URLSearchParams(location.search),slug=q.get('publicacion');
    if(slug){
      $('blog-listing').hidden=true;$('blog-article').hidden=false;status('Cargando publicación…');
      const p=await B.api('/rest/v1/rpc/blog_article',{method:'POST',body:{p_slug:slug}});
      if(!p){$('article-title').textContent='Publicación no disponible';status('Puede haberse retirado o no estar publicada.');return;}
      document.title=p.title+' | Blog de Jimmy Jazz';
      document.querySelector('link[rel="canonical"]')?.setAttribute('href','https://punkiesycerebro.com/'+B.articleUrl(p.slug));
      document.querySelector('meta[name="description"]')?.setAttribute('content',p.excerpt||p.title);
      document.querySelector('meta[property="og:title"]')?.setAttribute('content',p.title+' | Blog de Jimmy Jazz');
      $('article-title').textContent=p.title;$('article-category').textContent=p.category;$('article-author').textContent=p.author_name;
      $('article-date').textContent=B.date(p.published_at);$('article-date').dateTime=p.published_at;
      if(Date.parse(p.updated_at)-Date.parse(p.published_at)>60000){$('article-updated').textContent='Actualizado el '+B.date(p.updated_at);}
      $('article-body').textContent=p.body;
      const gallery=$('article-images');for(const value of p.images||[]){const src=B.image(value,c);if(!src)continue;const image=document.createElement('img');image.src=src;image.alt='Fotografía de la publicación «'+p.title+'»';image.loading='lazy';gallery.append(image);}
      status('');return;
    }
    $('blog-search').value=q.get('buscar')||'';
    // Conservar filtros antes de que se carguen las opciones.
    for(const [id,key] of [['blog-author','autor'],['blog-category','categoria'],['blog-year','anio']]){
      const value=q.get(key);if(value)$(id).append(new Option(value,value,true,true));
    }
    filters.addEventListener('submit',e=>{e.preventDefault();const params=new URLSearchParams();
      for(const [id,key] of [['blog-search','buscar'],['blog-author','autor'],['blog-category','categoria'],['blog-year','anio']])if($(id).value.trim())params.set(key,$(id).value.trim());
      history.pushState(null,'','blog.html'+(params.size?'?'+params:''));load();
    });
    window.addEventListener('popstate',()=>location.reload());
    await load();
  }catch{status('El blog no está disponible en este momento. Inténtalo de nuevo más tarde.');}
})();
