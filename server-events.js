(() => {
  const list = document.getElementById('server-events-list');
  const status = document.getElementById('server-events-status');
  const events = window.serverEvents;
  if (!Array.isArray(events)) {
    status.textContent = 'Wydarzenia są chwilowo niedostępne.';
    return;
  }
  const updateCarousel = setupCarousel(document.getElementById('wydarzenia'), list, status);
  const now = Date.now();
  const upcoming = [];
  const current = [];
  for (const event of events) {
    if (Date.parse(event.expiresAt) <= now) continue;
    (Date.parse(event.startsAt) >= now ? upcoming : current).push(event);
  }
  const startTime = event => Date.parse(event.startsAt) || 0;
  upcoming.sort((a, b) => startTime(a) - startTime(b));
  current.sort((a, b) => startTime(b) - startTime(a));
  const formatStart = new Intl.DateTimeFormat('pl-PL', {
    dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Warsaw',
  });
  const cards = new Map();
  function imageSource(path) {
    if (/^\.\/event-images\/\d+\.(gif|jpe?g|png|webp)$/i.test(path)) return path;
    if (!/^https:\/\//i.test(path)) return '';
    try {
      const url = new URL(path);
      if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
    } catch {}
    return '';
  }
  for (const event of [...upcoming, ...current]) {
    const expires = Date.parse(event.expiresAt);
    const card = document.createElement('li');
    card.className = 'panel server-event';
    const title = document.createElement('h3');
    const formattedTitle = document.createDocumentFragment();
    renderChangelogText(formattedTitle, event.title);
    title.textContent = formattedTitle.textContent.trim() || 'Wydarzenie';
    const description = document.createElement('div');
    description.className = 'changelog-content';
    renderChangelogText(description, event.description);
    const body = document.createElement('div');
    body.className = 'server-event-body';
    body.append(title);
    if (Number.isFinite(Date.parse(event.startsAt))) {
      const time = document.createElement('time');
      time.className = 'server-event-time';
      time.dateTime = event.startsAt;
      time.textContent = 'Start: ' + formatStart.format(new Date(event.startsAt));
      body.append(time);
    }
    body.append(description);
    card.append(body);
    const source = imageSource(event.image);
    if (source) {
      const image = document.createElement('img');
      image.src = source;
      image.alt = '';
      image.loading = 'lazy';
      image.referrerPolicy = 'no-referrer';
      image.addEventListener('error', () => image.remove());
      card.append(image);
    }
    list.append(card);
    cards.set(card, expires);
  }

  let refreshTimer;
  function removeExpired() {
    clearTimeout(refreshTimer);
    const now = Date.now();
    let nextExpiry = Infinity;
    for (const [card, expires] of cards) {
      if (!Number.isFinite(expires)) continue;
      if (expires <= now) {
        card.remove();
        cards.delete(card);
      } else {
        nextExpiry = Math.min(nextExpiry, expires);
      }
    }
    updateCarousel();
    if (Number.isFinite(nextExpiry)) {
      refreshTimer = setTimeout(removeExpired, Math.min(nextExpiry - now, 2_147_483_647));
    }
  }
  removeExpired();
  document.addEventListener('visibilitychange', removeExpired);
})();
