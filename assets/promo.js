'use strict';
(() => {
  const video=document.getElementById('promo-video');
  const panel=document.getElementById('cover-promo');
  const photos=document.getElementById('cover-photos');
  const hint=document.getElementById('promo-video-hint');
  if(!video||!panel||!photos||!hint)return;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const shouldAutoPlay=()=>!motion.matches&&navigator.connection?.saveData!==true;
  const manualHint='Pulsa reproducir para ver el video. Puedes activar el audio y pausar con los controles.';
  let failed=false;
  const restorePhotos=()=>{
    failed=true;video.pause();panel.hidden=true;photos.hidden=false;
  };
  video.addEventListener('error',restorePhotos);
  video.addEventListener('loadedmetadata',()=>{
    if(failed)return;
    panel.hidden=false;photos.hidden=true;
    if(!shouldAutoPlay()){hint.textContent=manualHint;return;}
    try{
      const attempt=video.play();
      if(attempt?.catch)attempt.catch(()=>{if(!failed)hint.textContent=manualHint;});
    }catch{hint.textContent=manualHint;}
  },{once:true});
  motion.addEventListener('change',event=>{
    if(event.matches){video.pause();hint.textContent=manualHint;}
  });
  video.muted=true;
  video.defaultMuted=true;
  video.src=video.dataset.src;
  video.load();
})();
