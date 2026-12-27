export function preferences(instrument) {
  const panel = document.querySelector('dialog');
  const reduce = panel.querySelector('#reduce');
  const military = panel.querySelector('#military');
  const font = panel.querySelector('#font');
  const key = 'atrain.ui.1';
  document.querySelector('#settings').onclick = () => panel.showModal();
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved) {
      reduce.checked = !!saved.reduce;
      military.checked = saved.military !== false;
      if (['15','17','19','21'].includes(saved.font)) font.value=saved.font;
    }
  } catch { /* Preferences are optional in restricted browser profiles. */ }
  const start = performance.now();
  const date = document.querySelector('#date');
  const clock = document.querySelector('#clockTime');
  const duration = document.querySelector('#duration');
  document.querySelector('#zone span').textContent = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const day = new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric'});
  let format;
  function tick() {
    if (document.hidden) return;
    const now = new Date();
    date.textContent = day.format(now);
    clock.textContent = format.format(now);
    const seconds = Math.floor((performance.now()-start)/1000);
    duration.textContent = [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60]
      .map(n => String(n).padStart(2,'0')).join(':');
  }
  function apply() {
    document.body.classList.toggle('still',reduce.checked);
    document.documentElement.style.setProperty('--font',font.value+'px');
    instrument.reduceMotion(reduce.checked);
    format = new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:!military.checked});
    tick();
  }
  panel.onchange = () => {
    apply();
    try {
      localStorage.setItem(key,JSON.stringify({reduce:reduce.checked, military:military.checked, font:font.value}));
    } catch { /* Continue with in-memory settings. */ }
  };
  apply();
  setInterval(tick,1000);
  document.addEventListener('visibilitychange',tick);
}
