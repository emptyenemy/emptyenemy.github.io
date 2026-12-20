(() => {
  const song = document.querySelector('audio');
  const button = document.querySelector('.sound');
  const stage = document.querySelector('main');
  const stars = [...stage.querySelectorAll('.flash')];
  const bars = [...button.querySelectorAll('i')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  song.volume = .27;

  // Phonk Execution, 128 BPM. Each byte holds the measured kick and treble
  // strengths of one beat (4 bits each). Follow the media clock even on seek.
  const accents = '001111110111110111111111122112121222222323141314243439393b060809afbf6a8fefaf58efef9f687fdf8f686fcfefe6ebefe9e7eaefefd7dfdf8e6a6bdfeee8e7dfefe9e9efefd7eadfefe6dfefefe7e8efefe7e8dfefe6eadf9f65df39050505040613040405050504050405050415151415141414343635252434343616252625252515263544353636353537172526252617162836464536363536ad78365c497a36665d68464b4b6745574c78465b4a8636674c67465a49654757bfaf568fdfaf57efef8f677fdf8e687fcfedeaebefeee9e8dfefd7dfdf8c677ecfece8e7dfefe7e7dfefe7e7dfdde8dfdfefe8eaefdfeaeadfefd7eedfdfdfcfcf1201010000000000000000000000'.match(/../g).map(hex => parseInt(hex,16));
  let frame;
  function paint() {
    const position = song.currentTime * 128 / 60;
    const i = Math.floor(position);
    const phase = position - i;
    const level = accents[i] || 0;
    const low = (level >> 4) / 15;
    const high = (level & 15) / 15;
    const pulse = Math.min(1,phase * 16) * Math.exp(-3.9 * phase);
    const kick = pulse * (.12 + 1.1 * low);
    const shine = pulse * (.3 + .68 * high + .36 * low);
    stage.style.setProperty('--kick',kick.toFixed(3));
    stage.style.setProperty('--shine',shine.toFixed(3));
    stars.forEach((star,j) => {
      const spark = j === i % stars.length ? shine : 0;
      star.style.opacity = spark;
      star.style.transform = 'scale(' + (.4 + spark * 1.2) + ') rotate(' + (phase * 42) + 'deg)';
    });
    bars.forEach((bar,j) => {
      const band = j % 2 ? kick : shine;
      const scale = .42 + band * (1.2 + .55 * Math.cos(i * 5 + j * 3 + phase * 14));
      bar.style.transform = 'scaleY(' + scale + ')';
    });
    frame = requestAnimationFrame(paint);
  }
  function sync() {
    cancelAnimationFrame(frame);
    button.setAttribute('aria-pressed',String(!song.paused));
    const active = !song.paused && !reduce.matches && !document.hidden && song.readyState >= 2;
    stage.classList.toggle('reactive',active);
    if (active) return paint();
    stage.style.removeProperty('--kick');
    stage.style.removeProperty('--shine');
    for (const element of [...stars,...bars]) element.removeAttribute('style');
  }
  button.addEventListener('click', async () => {
    if (!song.paused) return song.pause();
    try { await song.play() }
    catch (error) {
      if (error.name === 'AbortError') return;
      const toast = document.querySelector('.toast');
      toast.textContent = document.documentElement.lang === 'ru' ? 'Не удалось включить музыку' : 'Could not play audio';
      toast.classList.add('visible');
      setTimeout(() => toast.classList.remove('visible'),2400);
    }
  });
  for (const event of ['playing','pause','error','waiting']) song.addEventListener(event,sync);
  reduce.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',() => song.pause());
})();
