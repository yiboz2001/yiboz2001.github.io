(() => {
  const dialog = document.querySelector('#preview-dialog');
  const screen = dialog.querySelector('div');
  let active = null;
  function stop() {
    if (!active) return;
    const {link, media} = active;
    active = null;
    link.classList.remove('playing');
    media.onload = media.onplaying = media.onerror = null;
    if (media.tagName === 'VIDEO') {
      media.pause();
      media.removeAttribute('src');
      media.load();
    }
    media.remove();
  }
  function play(link) {
    if (!link.dataset.play || dialog.open || active?.link === link) return;
    stop();
    const movie = link.dataset.play.endsWith('.mp4');
    const media = document.createElement(movie ? 'video' : 'img');
    active = {link, media};
    media.className = 'motion';
    media.setAttribute('aria-hidden', 'true');
    const reveal = () => {
      if (active?.media === media) link.classList.add('playing');
    };
    const failed = () => { if (active?.media === media) stop(); };
    media.onerror = failed;
    if (movie) {
      media.muted = true;
      media.loop = true;
      media.playsInline = true;
      media.onplaying = reveal;
    } else {
      media.alt = '';
      media.onload = reveal;
    }
    link.append(media);
    media.src = link.dataset.play;
    if (movie) media.play().catch(failed);
  }
  for (const link of document.querySelectorAll('.teaser')) {
    link.addEventListener('mouseenter', () => play(link));
    link.addEventListener('mouseleave', () => { if (active?.link === link) stop(); });
    if (!dialog.showModal) continue;
    link.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      stop();
      const movie = link.href.endsWith('.mp4');
      const media = document.createElement(movie ? 'video' : 'img');
      const still = link.firstElementChild;
      if (movie) {
        media.controls = true;
        media.loop = true;
        media.muted = true;
        media.playsInline = true;
        media.poster = still.src;
      } else media.alt = still.alt;
      media.onerror = () => {
        if (screen.contains(media)) screen.replaceChildren(still.cloneNode());
      };
      screen.replaceChildren(media);
      dialog.setAttribute('aria-label', still.alt);
      dialog.showModal();
      media.src = link.href;
      if (movie) media.play().catch(() => {});
    });
  }
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  dialog.onclose = () => { screen.querySelector('video')?.pause(); screen.replaceChildren(); };
  window.addEventListener('blur', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
})();
