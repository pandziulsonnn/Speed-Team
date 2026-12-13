function renderChangelogText(container, message) {
  const marks = {
    '***': ['strong', 'em'], '___': ['u', 'em'],
    '**': ['strong'], '__': ['u'], '*': ['em'], '_': ['em'],
    '~~': ['s'],
  };

  function appendInline(parent, text, allowLinks = true) {
    const tokens = /\\([\\*_~|#>\[\]\x60])|(\x60+)([^\n]+?)\2|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|<(https?:\/\/[^>\s]+)>|(\|\||\*{1,3}|_{1,3}|~~)(?=\S)(.+?)(?<=\S)\7(?![*_])/g;
    let offset = 0;
    for (const match of text.matchAll(tokens)) {
      const [raw, escaped, ticks, code, label, url, bareUrl, delimiter, value] = match;
      parent.append(text.slice(offset, match.index));
      offset = match.index + raw.length;

      if (escaped) {
        parent.append(escaped);
      } else if (ticks) {
        const element = document.createElement('code');
        element.textContent = code;
        parent.append(element);
      } else if (url || bareUrl) {
        if (!allowLinks) {
          parent.append(raw);
          continue;
        }
        const link = document.createElement('a');
        link.href = url || bareUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        appendInline(link, label || bareUrl, false);
        parent.append(link);
      } else if (delimiter === '||') {
        if (!allowLinks) {
          parent.append(value);
          continue;
        }
        const spoiler = document.createElement('button');
        spoiler.type = 'button';
        spoiler.className = 'changelog-spoiler';
        spoiler.setAttribute('aria-label', 'Odsłoń spoiler');
        appendInline(spoiler, value, false);
        spoiler.addEventListener('click', () => {
          spoiler.classList.add('revealed');
          spoiler.removeAttribute('aria-label');
        });
        parent.append(spoiler);
      } else {
        let target = parent;
        for (const tag of marks[delimiter]) {
          const element = document.createElement(tag);
          target.append(element);
          target = element;
        }
        appendInline(target, value, allowLinks);
      }
    }
    parent.append(text.slice(offset));
  }

  function appendBlocks(parent, lines) {
    const listItem = /^([ \t]*)([-*]|\d+\.)[ \t]+(.+)$/;

    function appendList(index, target) {
      const [, indentation, marker] = lines[index].match(listItem);
      const ordered = marker.endsWith('.');
      const list = document.createElement(ordered ? 'ol' : 'ul');
      if (ordered) list.start = Number.parseInt(marker, 10);
      target.append(list);

      while (index < lines.length) {
        const item = lines[index].match(listItem);
        if (!item || item[1].length !== indentation.length || item[2].endsWith('.') !== ordered) break;
        const element = document.createElement('li');
        appendInline(element, item[3]);
        list.append(element);
        index++;

        while (index < lines.length) {
          const nested = lines[index].match(listItem);
          if (!nested || nested[1].length <= indentation.length) break;
          index = appendList(index, element);
        }
      }
      return index;
    }

    let paragraph;
    for (let index = 0; index < lines.length; index++) {
      const line = lines[index];
      const heading = line.match(/^(#{1,3})[ \t]+(.+)$/);
      if (!line.trim()) {
        paragraph = null;
      } else if (/^\x60{3}/.test(line)) {
        paragraph = null;
        const code = document.createElement('code');
        const pre = document.createElement('pre');
        const codeLines = [];
        const inlineFence = line.match(/^\x60{3}(.+?)\x60{3}\s*$/);
        if (inlineFence) codeLines.push(inlineFence[1]);
        else {
          while (++index < lines.length && !/^\x60{3}\s*$/.test(lines[index])) {
            codeLines.push(lines[index]);
          }
        }
        code.textContent = codeLines.join('\n');
        pre.append(code);
        parent.append(pre);
      } else if (heading || /^-#\s/.test(line)) {
        paragraph = null;
        const element = document.createElement(heading ? 'h' + (heading[1].length + 2) : 'p');
        if (!heading) element.className = 'changelog-subtext';
        appendInline(element, heading ? heading[2] : line.slice(3).trimStart());
        parent.append(element);
      } else if (/^(?:>>>|>)\s/.test(line)) {
        paragraph = null;
        const quote = document.createElement('blockquote');
        if (line.startsWith('>>>')) {
          appendBlocks(quote, [line.slice(4), ...lines.slice(index + 1)]);
          index = lines.length;
        } else {
          const quoted = [line.slice(2)];
          while (/^>\s/.test(lines[index + 1] || '')) quoted.push(lines[++index].slice(2));
          appendBlocks(quote, quoted);
        }
        parent.append(quote);
      } else if (listItem.test(line)) {
        paragraph = null;
        index = appendList(index, parent) - 1;
      } else {
        if (paragraph) {
          paragraph.append(document.createElement('br'));
        } else {
          paragraph = document.createElement('p');
          parent.append(paragraph);
        }
        const marker = line.match(/^(?:\*\*)?\[([+/-])\](?:\*\*)?\s*/);
        if (marker) {
          const badge = document.createElement('span');
          const labels = {'+': ['added','Dodano'], '/': ['changed','Zmieniono'], '-': ['removed','Usunięto']};
          const [type, text] = labels[marker[1]];
          badge.className = 'change-tag ' + type;
          badge.textContent = text;
          paragraph.append(badge, ' ');
        }
        appendInline(paragraph, line.slice(marker?.[0].length || 0));
      }
    }
  }

  appendBlocks(container, message.replace(/[\u2013\u2014]/g, '-').split(/\r?\n/));
}
