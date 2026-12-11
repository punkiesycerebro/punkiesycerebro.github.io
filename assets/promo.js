'use strict';
(() => {
  const video=document.getElementById('promo-video');
  const panel=document.getElementById('cover-promo');
  const photos=document.getElementById('cover-photos');
  const hint=document.getElementById('promo-video-hint');
  const backdrop=document.getElementById('promo-backdrop');
  const sound=document.getElementById('promo-sound');
  const soundLabel=document.getElementById('promo-sound-label');
  if(!video||!panel||!photos||!hint||!backdrop||!sound||!soundLabel)return;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const shouldAutoPlay=()=>!motion.matches&&navigator.connection?.saveData!==true;
  const manualHint='Pulsa reproducir para ver el video o ACTIVAR SONIDO para escucharlo.';
  let failed=false,playRequest=0,frameId=null,videoFrames=false,lastDraw=-Infinity,context=null;
  try{context=backdrop.getContext('2d',{alpha:false});}catch{}
  if(!context)backdrop.hidden=true;

  function updateSound(){
    const audible=!video.muted&&video.volume>0;
    sound.setAttribute('aria-pressed',String(audible));
    soundLabel.textContent=audible?'SILENCIAR':'ACTIVAR SONIDO';
  }
  function stopFrames(){
    if(frameId!==null){
      if(videoFrames)video.cancelVideoFrameCallback?.(frameId);
      else window.cancelAnimationFrame(frameId);
    }
    frameId=null;
  }
  function drawFrame(){
    if(!context||failed||video.readyState<2||!video.videoWidth||!video.videoHeight)return;
    const scale=Math.max(backdrop.width/video.videoWidth,backdrop.height/video.videoHeight);
    const width=video.videoWidth*scale,height=video.videoHeight*scale;
    try{context.drawImage(video,(backdrop.width-width)/2,(backdrop.height-height)/2,width,height);}
    catch{context=null;backdrop.hidden=true;stopFrames();}
  }
  function scheduleFrame(){
    if(frameId!==null||!context||failed||video.paused||video.ended||document.hidden||motion.matches)return;
    const next=time=>{
      frameId=null;
      if(document.hidden||video.paused||failed||motion.matches)return;
      if(time-lastDraw>=80){drawFrame();lastDraw=time;}
      scheduleFrame();
    };
    videoFrames=typeof video.requestVideoFrameCallback==='function';
    frameId=videoFrames?video.requestVideoFrameCallback(next):window.requestAnimationFrame(next);
  }
  const restorePhotos=()=>{
    failed=true;playRequest++;stopFrames();video.pause();panel.hidden=true;photos.hidden=false;
  };
  async function startAutomatically(){
    const request=++playRequest;
    // Audio cuando el navegador lo permite; si lo bloquea, continuar silenciado.
    video.muted=false;video.volume=1;updateSound();
    try{
      await video.play();
      if(request===playRequest&&!failed)hint.textContent='Sonido activado. Puedes pausar o silenciar con los controles.';
    }catch{
      if(request!==playRequest||failed||!shouldAutoPlay())return;
      video.muted=true;updateSound();
      try{
        await video.play();
        if(request===playRequest&&!failed)hint.textContent='Activa el sonido con un toque para escuchar la promoción.';
      }catch{if(request===playRequest&&!failed)hint.textContent=manualHint;}
    }
  }
  sound.addEventListener('click',async()=>{
    const request=++playRequest,turnOn=video.muted||video.volume===0;
    video.muted=!turnOn;
    if(turnOn)video.volume=1;
    updateSound();
    if(!turnOn){hint.textContent='Video sin sonido. Puedes activarlo de nuevo cuando quieras.';return;}
    try{
      // La reproducción se solicita dentro del gesto de la persona.
      await video.play();
      if(request===playRequest&&!failed)hint.textContent='Sonido activado. Puedes pausar o silenciar con los controles.';
    }catch{if(request===playRequest&&!failed)hint.textContent='Pulsa reproducir en los controles del video para continuar.';}
  });
  video.addEventListener('volumechange',updateSound);
  video.addEventListener('error',restorePhotos);
  video.addEventListener('loadedmetadata',()=>{
    if(failed)return;
    panel.hidden=false;photos.hidden=true;updateSound();
    if(!shouldAutoPlay()){hint.textContent=manualHint;return;}
    startAutomatically();
  },{once:true});
  video.addEventListener('loadeddata',drawFrame);
  video.addEventListener('seeked',drawFrame);
  video.addEventListener('playing',()=>{drawFrame();scheduleFrame();});
  video.addEventListener('pause',()=>{playRequest++;stopFrames();drawFrame();});
  video.addEventListener('ended',stopFrames);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)stopFrames();
    else{drawFrame();scheduleFrame();}
  });
  motion.addEventListener('change',event=>{
    if(event.matches){playRequest++;video.pause();stopFrames();hint.textContent=manualHint;}
    else{drawFrame();scheduleFrame();}
  });
  video.muted=true;video.defaultMuted=true;updateSound();
  video.src=video.dataset.src;video.load();
})();
