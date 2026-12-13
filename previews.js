(()=>{
  const motion=document.querySelector('#motion');
  const dialog=document.querySelector('#preview-dialog');
  const previews=[...document.querySelectorAll('.pub-thumb')];
  const videos=previews.map(el=>el.querySelector('video')).filter(Boolean);
  const visible=new Set();
  let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animation=document.querySelector('#stylemv source');
  function update(){
    motion.textContent=playing?'Pause previews':'Play previews';
    animation.media=playing&&!dialog.open?'all':'not all';
    for(const v of videos){
      if(playing&&visible.has(v)&&!document.hidden&&!dialog.open)v.play().catch(()=>{});
      else v.pause();
    }
  }
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(entries=>{
      for(const e of entries)if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target);
      update();
    },{rootMargin:'60px'});
    videos.forEach(v=>io.observe(v));
  }else videos.forEach(v=>visible.add(v));
  update();
  motion.onclick=()=>{playing=!playing;update()};
  document.addEventListener('visibilitychange',update);
  if(!dialog.showModal)return;
  previews.forEach(link=>link.onclick=event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    const v=link.querySelector('video'),media=document.createElement(v?'video':'img');
    if(v){media.controls=true;media.loop=true;media.muted=true;media.playsInline=true;media.autoplay=true;media.poster=v.poster}
    else media.alt=link.dataset.caption;
    media.src=link.href;
    dialog.querySelector('div').replaceChildren(media);dialog.querySelector('p').textContent=link.dataset.caption;
    dialog.showModal();update();
  });
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  dialog.onclose=()=>{dialog.querySelector('div').replaceChildren();update()};
})();
