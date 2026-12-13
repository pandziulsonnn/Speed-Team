(() => {
  const list = document.getElementById('changelog-entries');
  const status = document.getElementById('changelog-status');
  const more = document.getElementById('changelog-more');
  const entries = window.changelogEntries;
  if (!entries?.length) {
    if (entries) status.textContent = 'Brak wpisów w changelogu.';
    return;
  }
  const formatDate = new Intl.DateTimeFormat('pl-PL', {
    dateStyle: 'long',
    timeZone: 'Europe/Warsaw',
  });
  function portrait(author) {
    const box = document.createElement('span');
    box.className = 'portrait';
    box.setAttribute('aria-hidden', 'true');
    const img = document.createElement('img');
    img.alt = '';
    img.onerror = () => { box.textContent = author.name.match(/[\p{L}\p{N}]/u)?.[0].toUpperCase() || 'S'; };
    img.src = author.avatar;
    box.append(img);
    return box;
  }

  for (const entry of [...entries].sort((a,b) => Date.parse(b.date)-Date.parse(a.date)).slice(0,15)) {
    const item = document.createElement('li');
    item.id = 'post-' + (entry.id || entry.url.split('/').pop());
    item.className = 'panel changelog-entry';

    const meta = document.createElement('div');
    meta.className = 'changelog-meta';
    const link = document.createElement('a');
    link.href = entry.url || '#' + item.id;
    if (entry.url) link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.title = entry.url ? 'Otwórz wiadomość na Discordzie' : 'Odnośnik do wpisu';
    const date = document.createElement('time');
    date.dateTime = entry.date;
    date.textContent = formatDate.format(new Date(entry.date));
    link.append(date);

    const author = document.createElement('div');
    author.className = 'changelog-author';
    const avatar = portrait(entry.author);
    const identity = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = entry.author.name.replace(/[\u2013\u2014]/g, '-');
    identity.append(name, link);
    author.append(avatar, identity);
    meta.append(author);

    if (entry.reactions.length) {
      const reactions = document.createElement('ul');
      reactions.className = 'changelog-reactions';
      reactions.setAttribute('aria-label', 'Reakcje na Discordzie');
      for (const reaction of entry.reactions) {
        const badge = document.createElement('li');
        badge.className = 'changelog-reaction';
        badge.title = reaction.image ? ':' + reaction.name + ':' : reaction.name;
        const emoji = document.createElement(reaction.image ? 'img' : 'span');
        if (reaction.image) {
          emoji.onerror = () => emoji.replaceWith(document.createTextNode(badge.title));
          emoji.src = reaction.image;
          emoji.alt = badge.title;
          
        } else {
          emoji.textContent = reaction.name;
        }
        const count = document.createElement('span');
        count.textContent = reaction.count;
        badge.append(emoji, count);
        reactions.append(badge);
      }
      meta.append(reactions);
    }

    const content = document.createElement('div');
    content.className = 'changelog-content';
    renderChangelogText(content, entry.content);
    item.append(meta, content);
    list.append(item);
  }
  function revealPost() {
    const post = document.getElementById(location.hash.slice(1));
    if (post && post.parentNode === list) {

      post.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', revealPost);
  status.hidden = true;
  list.hidden = false;
  more.hidden = false;
  revealPost();
})();


