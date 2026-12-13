const menu = document.querySelector('#menu');
const links = document.querySelector('#links');
function toggleMenu(open) {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => toggleMenu(!links.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

const copy = document.querySelector('#copy');
if (copy) {
  const command = document.querySelector('#command');
  const status = copy.querySelector('span');
  let timer;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(command.textContent);
      status.textContent = 'Skopiowano! Wklej w konsoli F8.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(command);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      status.textContent = 'Skopiuj zaznaczoną komendę.';
    }
    clearTimeout(timer);
    timer = setTimeout(() => status.textContent = '', 3200);
  });


  const scenes = document.querySelector('.scenes');
  const frames = document.querySelector('.frames');
  const paths = [...new Set(window.playerPhotoPaths || [])];
  const selector = document.querySelector('.selector');
  let generation = 0;
  const viewer = document.createElement('dialog');
  viewer.className = 'lightbox';
  viewer.innerHTML = '<img alt=""><button aria-label="Zamknij">×</button><button aria-label="Poprzednie zdjęcie">←</button><button aria-label="Następne zdjęcie">→</button>';
  document.body.append(viewer);
  const [close, prev, next] = viewer.querySelectorAll('button');
  let index = 0;
  function showScene(n) {
    const total = paths.length;
    selector.hidden = !total;
    if (!total) return;
    const request = ++generation;
    index = (n + total) % total;
    const image = new Image();
    image.alt = 'Zdjęcie gracza ' + (index + 1);
    image.className = 'regular';
    image.onload = () => {
      if (request !== generation) return;
      scenes.replaceChildren(image);
      if (viewer.open) viewer.querySelector('img').src = image.src;
    };
    image.onerror = () => {
      if (request !== generation) return;
      paths.splice(index,1);
      frames.replaceChildren();
      showScene(index);
    };
    image.src = paths[index];
    document.querySelector('#total').textContent = String(total).padStart(2,'0');
    if (!frames.children.length) {
      paths.forEach((path, target) => {
        const button = document.createElement('button');
        button.setAttribute('aria-label','Zdjęcie gracza ' + (target+1));
        const thumb = new Image();
        thumb.loading = 'lazy';
        thumb.src = path;
        thumb.alt = '';
        button.append(thumb);
        button.onclick = () => showScene(target);
        frames.append(button);
      });
    }
    Array.from(frames.children).forEach((button,i) => button.setAttribute('aria-pressed',String(i===index)));
    const active = frames.children[index];
    frames.scrollLeft = active.offsetLeft - (frames.clientWidth-active.offsetWidth)/2;
    const meter = document.querySelector('.meter');
    meter.style.setProperty('--step',100/total+'%');
    meter.style.setProperty('--offset',index*100+'%');
    document.querySelector('.selector output').value = String(index+1).padStart(2,'0');
  }
  prev.onclick = () => showScene(index-1);
  next.onclick = () => showScene(index+1);
  close.onclick = () => viewer.close();
  document.querySelector('.zoom').onclick = () => {viewer.querySelector("img").src = scenes.firstElementChild?.src || paths[index]; viewer.showModal();showScene(index)};
  viewer.onkeydown = e => {
    if(e.key==='ArrowRight') next.click();
    if(e.key==='ArrowLeft') prev.click();
  };
  document.querySelectorAll('.selector > button:not(.zoom)').forEach((button,i)=>button.onclick=i?next.onclick:prev.onclick);
  showScene(0);

  // Discover files added directly to a public GitHub Pages repository.
  // Keep the exported list on other hosts, offline or when the API is unavailable.
  if (location.hostname.endsWith('.github.io')) {
    const owner = location.hostname.split('.')[0];
    const repo = location.pathname.split('/')[1] || location.hostname;
    const endpoint = 'https://api.github.com/repos/' + owner + '/' + repo + '/contents/Background';
    fetch(endpoint, {signal: AbortSignal.timeout(6000)})
      .then(response => response.ok ? response.json() : [])
      .then(files => {
        const current = paths[index];
        const found = files.filter(f => f.type === 'file' && /^background[1-9]\d*\.webp$/i.test(f.name))
          .map(f => './Background/' + encodeURIComponent(f.name))
          .sort((a,b) => a.localeCompare(b,'pl',{numeric:true}));
        if (!found.length || found.length >= 1000 || found.join() === paths.join()) return;
        const merged = [...new Set([...paths, ...found])].sort((a,b) => a.localeCompare(b,'pl',{numeric:true}));
        if (merged.join() === paths.join()) return;
        paths.splice(0,paths.length,...merged);
        frames.replaceChildren();
        showScene(Math.max(0,paths.indexOf(current)));
      }).catch(() => {});
  }
}

