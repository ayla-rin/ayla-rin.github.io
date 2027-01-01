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

// A 3D model from an .stl file. The viewer loads only on pages that need it.
const cadViewer = new URL('cad-viewer.js', document.currentScript.src).href;
let cadReady;
function cad({ caption, path, up }) {
  const box = el('div', 'cad');
  box.setAttribute('role', 'img');
  box.setAttribute('aria-label', caption ? `${caption} (3D model)` : '3D model');
  const fail = (error) => {
    console.error(path, error);
    box.replaceWith(placeholder(path));
  };
  cadReady ||= new Promise((done, failed) => {
    const script = el('script');
    script.onload = done;
    script.onerror = failed;
    script.src = cadViewer;
    document.head.append(script);
  });
  cadReady.then(() => window.showCad(box, path, up, fail)).catch(fail);
  return box;
}

// A photo or video. Swaps itself for a grey placeholder if the file isn't there.
function media({ caption, path, up, lazy }) {
  if (/\.stl$/i.test(path)) return cad({ caption, path, up });
  const isVideo = /\.(mp4|mov|webm|m4v)$/i.test(path);
  const node = el(isVideo ? 'video' : 'img');
  if (isVideo) {
    node.controls = true;
    node.playsInline = true;
    node.preload = 'metadata';
    node.setAttribute('aria-label', caption);
  } else {
    node.alt = caption;
    if (lazy) node.loading = 'lazy';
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

// Moves a gallery along by itself until someone clicks, taps or tabs into it.
// It also waits while the mouse is over it or it is off screen.
function autoplay(box, caption, advance, count) {
  const seconds = Number(getComputedStyle(document.documentElement).getPropertyValue('--gallery-seconds'));
  if (!(seconds > 0) || count < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let visible = false;
  let hovering = false;
  caption.setAttribute('aria-live', 'off');
  const observer = new IntersectionObserver((entries) => { visible = entries.at(-1).isIntersecting; }, { threshold: 0.3 });
  observer.observe(box);
  const timer = setInterval(() => { if (visible && !hovering && !document.hidden) advance(); }, seconds * 1000);
  const stop = () => {
    clearInterval(timer);
    observer.disconnect();
    caption.setAttribute('aria-live', 'polite');
  };
  box.addEventListener('pointerenter', (e) => { hovering = e.pointerType === 'mouse'; });
  box.addEventListener('pointerleave', () => { hovering = false; });
  for (const event of ['pointerdown', 'focusin', 'keydown']) box.addEventListener(event, stop, { once: true });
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
  // Each photo is built once and kept, so going back to it is instant.
  const slides = [];
  const slide = (i) => {
    if (!slides[i]) {
      slides[i] = el('div', 'slide');
      const { size } = items[i];
      if (size && size !== 'full') slides[i].style.width = slides[i].style.height = size;
      slides[i].append(media(items[i]));
    }
    return slides[i];
  };
  let index = 0;
  const show = (i) => {
    index = (i + items.length) % items.length;
    frame.replaceChildren(slide(index));
    caption.textContent = items[index].caption;
    slide((index + 1) % items.length);   // gets the next one loading
  };
  back.onclick = () => show(index - 1);
  next.onclick = () => show(index + 1);
  if (items.length) show(0);
  box.append(back, fig, next);
  autoplay(box, caption, () => show(index + 1), items.length);
  return box;
}

// A wall of photos. Clicking one opens it large, with its caption and year below.
function photography(photos) {
  const box = el('div', 'photography');
  const view = el('dialog', 'viewer');
  view.setAttribute('aria-label', 'Photo');
  const fig = el('figure');
  const caption = el('figcaption');
  let index = 0;
  const show = (i) => {
    const step = i < index ? -1 : 1;
    index = (i + photos.length) % photos.length;
    while (photos[index].url) index = (index + step + photos.length) % photos.length;   // skips linked photos
    const { caption: title, year } = photos[index];
    caption.textContent = [title, year].filter(Boolean).join(', ');
    fig.replaceChildren(media(photos[index]), caption);
  };
  const button = (text, label, action) => {
    const node = el('button', '', text);
    node.setAttribute('aria-label', label);
    node.onclick = action;
    return node;
  };
  const close = button('\u00d7', 'Close', () => view.close());
  close.className = 'close';
  view.append(close, button('<', 'Previous photo', () => show(index - 1)), fig, button('>', 'Next photo', () => show(index + 1)));
  view.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
  view.addEventListener('click', (e) => { if (e.target === view || e.target === fig) view.close(); });

  const count = Number(getComputedStyle(document.documentElement).getPropertyValue('--photography-columns')) || 3;
  const columns = Array.from({ length: count }, () => el('div', 'column'));
  photos.forEach((photo, i) => {
    const open = el(photo.url ? 'a' : 'button');   // a linked photo opens its link instead
    open.setAttribute('aria-label', photo.url ? `Photo, ${photo.caption || i + 1}. Opens the post` : `Open photo: ${photo.caption || i + 1}`);
    open.style.order = i;   // keeps your order when phones show one column
    open.append(media({ ...photo, lazy: true }));
    if (photo.url) open.href = photo.url;
    else open.onclick = () => { show(i); view.showModal(); };
    columns[i % count].append(open);
  });
  box.append(...columns, view);
  return box;
}

// Plays frame1.jpg, frame2.jpg, ... from a folder, looping. Click to pause.
function stopmotion(text) {
  const setting = (name) => (text.match(new RegExp(`^${name}:\\s*(.+)$`, 'm')) || [])[1]?.trim();
  const folder = (setting('folder') || '').replace(/\/$/, '');
  const speed = Number(setting('speed')) || 4;
  const caption = setting('caption') || '';

  const box = el('div', 'photos joins-next');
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

// Keeps a {fill} photo as tall as the space left beside the photo-beside.
function fillBeside(box) {
  const fit = () => {
    const beside = box.parentElement?.querySelector('.photo-beside');
    const photo = box.querySelector('img, video');
    if (!beside || !photo) return;
    const bottom = beside.querySelector('img, video, .placeholder, .cad')?.getBoundingClientRect().bottom;
    const floating = getComputedStyle(beside).float !== 'none';
    const space = Math.round(bottom - photo.getBoundingClientRect().top);
    const height = floating ? `${Math.max(space, 0)}px` : '';
    if (photo.style.height !== height) photo.style.height = height;
  };
  new ResizeObserver(fit).observe(document.body);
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
    .map(([, caption, path, url, options = '']) => ({
      caption,
      path: path.trim(),
      url: url?.trim(),
      size: options.replace(/up\s+-?[xyz]/i, '').trim(),
      up: options.match(/up\s+(-?[xyz])/i)?.[1].toLowerCase()   // 3D models: {up y}
    }));
  if (name === 'gallery') return gallery(items);
  if (name === 'photography') return photography(items.map(({ size, ...photo }) => ({ ...photo, year: size })));   // {2026}
  const box = el('div', name);   // "photos" or "photo-beside"
  if (name === 'photo-beside' && items[0]?.size) {
    // Here the size is a share of the whole content width, like --beside-width.
    if (items[0].size !== 'full') box.style.setProperty('--beside-width', items[0].size);
    delete items[0].size;
  }
  if (name === 'photo-below' && /^fill\b/.test(items[0]?.size || '')) {
    // {fill} crops the photo to end level with the photo-beside; {fill 20%} sets which part shows.
    box.classList.add('fill');
    box.style.setProperty('--fill-focus', items[0].size.slice(4).trim() || '50%');
    delete items[0].size;
    fillBeside(box);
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
    if (!parts[i + 1]) continue;
    const box = block(parts[i + 1], parts[i + 2]);
    const last = target.lastElementChild;
    // Photos straight after a stop motion share its row.
    if (parts[i + 1] === 'photos' && last?.classList.contains('joins-next')) last.append(...box.childNodes);
    else target.append(box);
  }
}

function contentsBar() {
  const nav = document.querySelector('nav');
  const sections = [...document.querySelectorAll('section[data-nav]')];
  const links = sections.map((section) => {
    const link = el('a', '', section.dataset.nav);
    link.href = section.dataset.link || `#${section.id}`;   // data-link opens another page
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
