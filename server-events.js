(() => {
  const list = document.getElementById('server-events-list');
  const status = document.getElementById('server-events-status');
  const events = window.serverEvents;
  if (!Array.isArray(events)) {
    status.textContent = 'Wydarzenia są chwilowo niedostępne.';
    return;
  }
  const formatStart = new Intl.DateTimeFormat('pl-PL', {
    dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Warsaw',
  });
  const cards = new Map();
  for (const event of events) {
    const expires = Date.parse(event.expiresAt);
    if (expires <= Date.now()) continue;
    const card = document.createElement('li');
    card.className = 'panel server-event';
    const title = document.createElement('h3');
    title.textContent = event.title.replace(/[\u2013\u2014]/g, '-');
    const description = document.createElement('div');
    description.className = 'changelog-content';
    renderChangelogText(description, event.description);
    if (/^\.\/event-images\/\d+\.(png|jpg|webp|gif)$/.test(event.image)) {
      const image = document.createElement('img');
      image.src = event.image;
      image.alt = '';
      image.loading = 'lazy';
      image.addEventListener('error', () => image.remove());
      card.append(image);
    }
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
    list.hidden = cards.size === 0;
    status.hidden = cards.size > 0;
    if (Number.isFinite(nextExpiry)) {
      refreshTimer = setTimeout(removeExpired, Math.min(nextExpiry - now, 2_147_483_647));
    }
  }
  removeExpired();
  document.addEventListener('visibilitychange', removeExpired);
})();
