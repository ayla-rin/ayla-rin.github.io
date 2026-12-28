// Reads each markdown file and turns it into the page.
// You should not need to edit this file for text, photos or styling.

// Lets "# Heading" in a section file sit below the page title in the outline.
let headingShift = 1;
marked.use({
  renderer: {
    heading({ tokens, depth }) {
      const level = depth + headingShift;
      return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>`;
    }
  }
});

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function placeholder(path) {
  return el('div', 'placeholder', path);
}

// A photo or video. Swaps itself for a grey placeholder if the file isn't there.
function media({ caption, path }) {
  const isVideo = /\.(mp4|mov|webm|m4v)$/i.test(path);
  const node = el(isVideo ? 'video' : 'img');
  if (isVideo) {
    node.controls = true;
    node.playsInline = true;
    node.preload = 'metadata';
    node.setAttribute('aria-label', caption);
  } else {
    node.alt = caption;
  }
  node.onerror = () => node.replaceWith(placeholder(path));
  node.src = path;
  return node;
}

function figure(item) {
  const fig = el('figure');
  fig.append(media(item));
  if (item.caption) fig.append(el('figcaption', '', item.caption));
  if (item.size === 'full') fig.style.gridColumn = '1 / -1';
  else if (item.size) fig.style.width = item.size;
  if (item.url) {
    const link = el('a');
    link.href = item.url;
    link.append(...fig.childNodes);
    fig.append(link);
  }
  return fig;
}

function gallery(items) {
  const box = el('div', 'gallery');
  const back = el('button', '', '<');
  const next = el('button', '', '>');
  back.setAttribute('aria-label', 'Previous photo');
  next.setAttribute('aria-label', 'Next photo');
  const fig = el('figure');
  const frame = el('div', 'frame');
  const caption = el('figcaption');
  caption.setAttribute('aria-live', 'polite');
  fig.append(frame, caption);
  let index = 0;
  const show = (i) => {
    index = (i + items.length) % items.length;
    const slide = el('div', 'slide');
    if (items[index].size && items[index].size !== 'full') {
      slide.style.width = slide.style.height = items[index].size;
    }
    slide.append(media(items[index]));
    frame.replaceChildren(slide);
    caption.textContent = items[index].caption;
  };
  back.onclick = () => show(index - 1);
  next.onclick = () => show(index + 1);
  if (items.length) show(0);
  box.append(back, fig, next);
  return box;
}

// Plays frame1.jpg, frame2.jpg, ... from a folder, looping. Click to pause.
function stopmotion(text) {
  const setting = (name) => (text.match(new RegExp(`^${name}:\\s*(.+)$`, 'm')) || [])[1]?.trim();
  const folder = (setting('folder') || '').replace(/\/$/, '');
  const speed = Number(setting('speed')) || 4;
  const caption = setting('caption') || '';

  const box = el('div', 'photos');
  const fig = el('figure', 'stopmotion');
  const empty = placeholder(`${folder}/frame1.jpg, frame2.jpg, ...`);
  fig.append(empty);
  if (caption) fig.append(el('figcaption', '', caption));
  box.append(fig);

  const load = (n) => new Promise((done) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = () => done(null);
    img.src = `${folder}/frame${n}.jpg`;
  });

  (async () => {
    const frames = [];
    for (let img; (img = await load(frames.length + 1)); ) frames.push(img);
    if (!frames.length) return;
    let current = 0;
    let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    frames.forEach((img) => {
      img.alt = caption;
      img.title = 'Click to pause or play';
      img.onclick = () => { playing = !playing; };
    });
    empty.replaceWith(frames[0]);
    setInterval(() => {
      if (!playing) return;
      const previous = frames[current];
      current = (current + 1) % frames.length;
      previous.replaceWith(frames[current]);
    }, 1000 / speed);
  })();
  return box;
}

// Builds a "::: name ... :::" block from a markdown file.
function block(name, text) {
  if (name === 'stopmotion') return stopmotion(text);
  if (name === 'links' || name === 'projects') {
    const box = el('div', name);
    for (const [, caption, path, url, size] of text.matchAll(/\[!\[(.*?)\]\((.*?)\)\]\((.*?)\)[ \t]*(?:\{\s*(.*?)\s*\})?/g)) {
      const link = el('a');
      if (url.trim()) link.href = url.trim();
      link.append(figure({ caption, path: path.trim(), size }));
      box.append(link);
    }
    return box;
  }
  // A photo line can end with a size, e.g. {60%}, or {full} for a whole grid row.
  // Wrapping a photo as [![Caption](photo)](address) makes it a link.
  const items = [...text.matchAll(/!\[(.*?)\]\((.*?)\)(?:\]\((.*?)\))?[ \t]*(?:\{\s*(.*?)\s*\})?/g)]
    .map(([, caption, path, url, size]) => ({ caption, path: path.trim(), url: url?.trim(), size }));
  if (name === 'gallery') return gallery(items);
  const box = el('div', name);   // "photos" or "photo-beside"
  if (name === 'photo-beside' && items[0]?.size) {
    // Here the size is a share of the whole content width, like --beside-width.
    if (items[0].size !== 'full') box.style.setProperty('--beside-width', items[0].size);
    delete items[0].size;
  }
  if (name === 'photos-packed') {
    // Two columns that each stack with no gaps: 1st, 3rd, 5th left; 2nd, 4th, 6th right.
    const columns = [el('div', 'column'), el('div', 'column')];
    items.map(figure).forEach((fig, i) => {
      fig.style.order = i;   // keeps your order when phones show one column
      columns[i % 2].append(fig);
    });
    box.append(...columns);
    return box;
  }
  box.append(...items.map(figure));
  return box;
}

function render(target, markdown) {
  const text = markdown
    .replace(/\r/g, '')
    .replace(/^\s*\/\/.*$/gm, '');   // lines starting with // are private notes
  const parts = text.split(/^:::[ \t]*([a-z-]+)[ \t]*\n([\s\S]*?)^:::[ \t]*$/gm);
  for (let i = 0; i < parts.length; i += 3) {
    target.insertAdjacentHTML('beforeend', marked.parse(parts[i]));
    if (parts[i + 1]) target.append(block(parts[i + 1], parts[i + 2]));
  }
}

function contentsBar() {
  const nav = document.querySelector('nav');
  const sections = [...document.querySelectorAll('section[data-nav]')];
  const links = sections.map((section) => {
    const link = el('a', '', section.dataset.nav);
    link.href = `#${section.id}`;
    nav.append(link);
    return link;
  });
  const update = () => {
    let current = 0;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= 150) current = i; });
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    if (atEnd && scrollY > 0) current = sections.length - 1;
    links.forEach((link, i) => {
      link.classList.toggle('current', i === current);
      if (i === current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}

(async () => {
  const targets = [...document.querySelectorAll('[data-file]')];
  const files = await Promise.all(targets.map(async (target) => {
    try {
      const reply = await fetch(target.dataset.file, { cache: 'no-cache' });
      if (!reply.ok) throw new Error();
      return await reply.text();
    } catch {
      return location.protocol === 'file:'
        ? 'Text not loaded. Open this page with **Preview.command** instead of index.html.'
        : `Could not find ${target.dataset.file}`;
    }
  }));
  targets.forEach((target, i) => {
    headingShift = target.tagName === 'HEADER' ? 0 : 1;
    render(target, files[i]);
  });
  contentsBar();
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();
