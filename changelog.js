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
  for (const entry of entries) {
    const item = document.createElement('li');
    item.className = 'panel changelog-entry';

    const meta = document.createElement('div');
    meta.className = 'changelog-meta';
    const link = document.createElement('a');
    link.href = entry.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.title = 'Otwórz wiadomość na Discordzie';
    const date = document.createElement('time');
    date.dateTime = entry.date;
    date.textContent = formatDate.format(new Date(entry.date));
    link.append(date);

    const author = document.createElement('div');
    author.className = 'changelog-author';
    const avatar = document.createElement('img');
    avatar.src = entry.author.avatar;
    avatar.alt = '';
    avatar.loading = 'lazy';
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
        const emoji = document.createElement(reaction.image ? 'img' : 'span');
        if (reaction.image) {
          emoji.src = reaction.image;
          emoji.alt = reaction.name;
          emoji.loading = 'lazy';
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
  status.hidden = true;
  list.hidden = false;
  more.hidden = false;
})();
