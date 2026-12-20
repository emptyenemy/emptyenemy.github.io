// Pick a visitor's palette before the first paint. No network or account required.
(() => {
  const root = document.documentElement;
  const defaults = {skin:'pixels', color:'#a879ff'};
  const key = 'emptyenemy.appearance';
  let {skin, color} = defaults;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (['pendant','manga','pixels'].includes(saved?.skin)) skin = saved.skin;
    if (/^#[0-9a-f]{6}$/.test(saved?.color)) color = saved.color;
  } catch {}

  function apply() {
    root.dataset.theme = skin;
    // Rotate only the original violet artwork; leave logos and text intact.
    const rgb = color.slice(1).match(/../g).map(s => parseInt(s,16)/255);
    const [r,g,b] = rgb, high = Math.max(...rgb), span = high - Math.min(...rgb);
    const hue = !span ? 0 : 60 * (high === r ? (g-b)/span : high === g ? 2+(b-r)/span : 4+(r-g)/span);
    const luminance = rgb.reduce((sum,c,i) => sum + [.2126,.7152,.0722][i] *
      (c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4),0);
    root.style.setProperty('--shift', (color === defaults.color ? 0 : hue-265)+'deg');
    root.style.setProperty('--sat', Math.min(1.25,span*2.15).toFixed(2));
    root.style.setProperty('--accent',color);
    root.style.setProperty('--ink',luminance > .19 ? '#060609' : '#fff');
    root.style.setProperty('--tint', 'color-mix(in srgb,'+color+','+(luminance < .14?'white 56%':'white 23%')+')');
  }
  apply();

  document.addEventListener('DOMContentLoaded', () => {
    const panel = document.querySelector('#appearance');
    const picker = panel.querySelector('input');
    const dialog = document.querySelector('dialog');
    const collection = document.querySelector('.collection');
    const catalog = document.querySelector('#catalog');
    const reveal = document.querySelector('.reveal');
    const skins = panel.querySelectorAll('[data-skin]');
    const swatches = panel.querySelectorAll('[data-color]');
    function render() {
      const isPendant = skin === 'pendant';
      const target = isPendant ? dialog : catalog;
      if (target !== collection.parentNode) {
        target.append(collection);
        if (isPendant) reveal.setAttribute('aria-haspopup','dialog');
        else reveal.removeAttribute('aria-haspopup');
      }
      catalog.hidden = isPendant;
      for (const item of skins) item.setAttribute('aria-pressed', item.dataset.skin === skin);
      for (const item of swatches) item.setAttribute('aria-pressed',item.dataset.color === color);
      picker.value = color;
      picker.parentElement.classList.toggle('picked',!panel.querySelector('[data-color][aria-pressed=true]'));
    }
    function change(nextSkin,nextColor) {
      skin = nextSkin;
      color = nextColor;
      apply();
      render();
      try { localStorage.setItem(key,JSON.stringify({skin,color})) } catch {}
    }
    for (const item of skins) item.onclick = () => change(item.dataset.skin,color);
    for (const item of swatches) {
      item.style.setProperty('--swatch',item.dataset.color);
      item.onclick = () => change(skin,item.dataset.color);
    }
    picker.oninput = () => change(skin,picker.value);
    panel.querySelector('.reset').onclick = () => change(defaults.skin,defaults.color);
    render();
  });
})();

window.addEventListener('DOMContentLoaded', () => {
  const portrait = document.querySelector('.face');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelector('main').addEventListener('pointermove', e => {
    if (document.documentElement.dataset.theme !== 'manga' || motion.matches || e.pointerType !== 'mouse') return;
    portrait.style.setProperty('--x', (e.clientX / innerWidth - .5) * 18 + 'px');
    portrait.style.setProperty('--y', (e.clientY / innerHeight - .5) * 10 + 'px');
  });
});
