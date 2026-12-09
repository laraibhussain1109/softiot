(() => {
  'use strict';

  const configuration = window.softiotGallery;
  const grid = document.querySelector('#gallery-grid');
  const filters = document.querySelector('#gallery-filters');
  const result = document.querySelector('#gallery-result');
  const dialog = document.querySelector('#gallery-dialog');
  if (!configuration || !grid || !filters || !result || !dialog) return;

  const artworks = {
    device: '<rect x="60" y="48" width="120" height="84" rx="12"/><rect x="70" y="60" width="100" height="59" rx="6"/><path d="M84 103h17l9-20 14 26 11-17h20M104 142h32"/><circle cx="120" cy="54" r="2" fill="currentColor"/>',
    school: '<path d="M65 134h110m-99 0V77l44-25 44 25v57m-74-43h15m-15 13h15m30-13h15m-15 13h15m-39 30v-20h18v20"/><circle cx="120" cy="79" r="5"/>',
    chip: '<rect x="82" y="54" width="76" height="76" rx="11"/><rect x="101" y="73" width="38" height="38" rx="5"/><path d="M105 54V38m15 16V38m15 16V38M105 146v-16m15 16v-16m15 16v-16M82 77H66m16 15H66m16 15H66m108-30h-16m16 15h-16m16 15h-16"/>',
    lab: '<circle cx="120" cy="92" r="33"/><circle cx="120" cy="92" r="15"/><path d="M120 47v90M75 92h90m-45 0 29-26"/><circle cx="149" cy="66" r="4" fill="currentColor"/>',
    concept: '<path d="m120 48 55 31v56l-55 30-55-30V79l55-31Zm0 57 55-26m-55 26L65 79m55 26v60M92 64l56 29v56"/><path d="m146 123 20-11" stroke-dasharray="2 5"/>',
    network: '<path d="m80 113 40-56 40 56H80Z"/><circle cx="120" cy="57" r="13" fill="#142843"/><circle cx="80" cy="113" r="13" fill="#142843"/><circle cx="160" cy="113" r="13" fill="#142843"/><circle cx="120" cy="92" r="55" stroke-dasharray="2 6" opacity=".55"/>',
    events: '<rect x="58" y="52" width="124" height="72" rx="8"/><path d="M120 124v22m-21 0h42m-64-43 27-16 19 8 39-23"/><circle cx="162" cy="72" r="4" fill="currentColor"/>',
    video: '<circle cx="120" cy="92" r="44"/><path d="m111 73 25 19-25 19V73Z" fill="currentColor"/><circle cx="120" cy="92" r="54" stroke-dasharray="2 6" opacity=".5"/>',
  };

  const categories = ['All', ...configuration.categories];
  const hasNativeDialog = typeof dialog.showModal === 'function';
  const closeButton = dialog.querySelector('.gallery-dialog-close');
  const dialogMedia = document.querySelector('#gallery-dialog-media');
  const dialogCount = document.querySelector('#gallery-dialog-count');
  const dialogCategory = document.querySelector('#gallery-dialog-category');
  const dialogTitle = document.querySelector('#gallery-dialog-title');
  const dialogDescription = document.querySelector('#gallery-dialog-description');
  const dialogMeta = document.querySelector('#gallery-dialog-meta');
  const previous = document.querySelector('#gallery-previous');
  const next = document.querySelector('#gallery-next');
  const transcript = document.querySelector('#gallery-dialog-transcript');
  const transcriptText = document.querySelector('#gallery-dialog-transcript-text');

  let visibleItems = [];
  let currentIndex = 0;
  let opener = null;
  let touchStart = null;

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  }

  function categorySlug(category) {
    return category.toLowerCase().replaceAll(' ', '-');
  }

  function artwork(item) {
    const key = Object.hasOwn(artworks, item.art) ? item.art : 'lab';
    const art = element('div', 'gallery-art gallery-art-' + key);
    art.setAttribute('aria-hidden', 'true');
    art.innerHTML = '<svg viewBox="0 0 240 180" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false">' + artworks[key] + '</svg>';
    return art;
  }

  function canPlayVideo(item) {
    return item.kind === 'video' && Boolean(item.path && (item.captionPath || item.transcript));
  }

  function addImage(media, item, path, eager) {
    const image = element('img', 'gallery-image');
    image.alt = item.alt || item.title;
    image.loading = eager ? 'eager' : 'lazy';
    image.decoding = 'async';
    image.addEventListener('load', () => media.classList.add('gallery-image-loaded'), {once: true});
    image.addEventListener('error', () => image.remove(), {once: true});
    image.src = path;
    media.append(image);
  }

  function mediaFor(item, expanded = false) {
    const media = element('div', 'gallery-media');
    if (!expanded && item.thumbnailFit === 'contain') media.classList.add('gallery-media-contain');
    const videoItem = item.kind === 'video';
    const playable = canPlayVideo(item);
    const label = videoItem ? (playable ? 'Video' : 'Video pending') : 'Illustrative placeholder';
    media.append(artwork(item), element('span', 'gallery-media-label', label));

    if (expanded && playable) {
      const video = element('video', 'gallery-video');
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.setAttribute('aria-label', item.title);
      if (item.posterPath) video.poster = item.posterPath;
      if (item.captionPath) {
        const track = document.createElement('track');
        track.kind = 'captions';
        track.srclang = item.captionLanguage || 'en';
        track.label = item.captionLabel || 'English';
        track.src = item.captionPath;
        track.default = true;
        video.append(track);
      }
      video.addEventListener('error', () => {
        video.remove();
        media.classList.remove('gallery-video-ready');
        media.querySelector('.gallery-media-label').textContent = 'Video unavailable';
      }, {once: true});
      video.src = item.path;
      media.append(video);
      media.classList.add('gallery-video-ready');
    } else {
      const imagePath = videoItem ? item.posterPath : item.path;
      if (imagePath) addImage(media, item, imagePath, expanded);
    }
    return media;
  }

  function metadata(item) {
    const parts = [];
    if (item.date) {
      const date = new Date(item.date);
      const readable = Number.isNaN(date.valueOf()) ? item.date : new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'medium', timeZone: 'UTC',
      }).format(date);
      parts.push(readable);
    }
    if (item.location) parts.push(item.location);
    return parts.join(' · ');
  }

  function cardFor(item, index) {
    const card = element('article', 'gallery-card');
    if (item.featured) card.classList.add('gallery-card-featured');
    if (item.id) card.id = 'gallery-' + item.id;

    const media = mediaFor(item);
    card.append(media);
    if (hasNativeDialog) {
      const openButton = element('button', 'gallery-open');
      openButton.type = 'button';
      openButton.setAttribute('aria-label', 'View ' + item.title);
      openButton.setAttribute('aria-haspopup', 'dialog');
      const arrow = element('span', 'gallery-expand', '↗');
      arrow.setAttribute('aria-hidden', 'true');
      openButton.append(arrow);
      openButton.addEventListener('click', () => open(index, openButton));
      media.append(openButton);
    }

    const copy = element('div', 'gallery-card-copy');
    copy.append(element('p', 'gallery-card-category', item.category), element('h3', '', item.title), element('p', '', item.description));
    card.append(copy);
    return card;
  }

  function filterBy(category) {
    visibleItems = configuration.items.filter(item => category === 'All' || item.category === category);
    for (const button of filters.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.textContent === category));
    }
    grid.replaceChildren(...visibleItems.map(cardFor));
    if (!visibleItems.length) {
      grid.append(element('p', 'gallery-empty', 'This collection is awaiting approved media.'));
    }
    result.textContent = visibleItems.length + (visibleItems.length === 1 ? ' entry' : ' entries');
  }

  function loadSlide(index) {
    currentIndex = (index + visibleItems.length) % visibleItems.length;
    const item = visibleItems[currentIndex];
    dialogCount.textContent = (currentIndex + 1) + ' of ' + visibleItems.length + ' · ' + item.title;
    dialogTitle.textContent = item.title;
    dialogCategory.textContent = item.category;
    dialogDescription.textContent = item.description;
    dialogMeta.textContent = metadata(item);
    dialogMeta.hidden = !dialogMeta.textContent;
    dialogMedia.replaceChildren(mediaFor(item, true));
    transcriptText.textContent = item.transcript || '';
    transcript.hidden = !item.transcript;
    transcript.open = false;
    previous.disabled = visibleItems.length < 2;
    next.disabled = visibleItems.length < 2;
  }

  function open(index, trigger) {
    opener = trigger;
    loadSlide(index);
    dialog.showModal();
    closeButton.focus();
  }

  function isInteractiveMedia(target) {
    return target instanceof Element && Boolean(target.closest('video, summary'));
  }

  for (const category of categories) {
    const button = element('button', 'gallery-filter', category);
    button.type = 'button';
    button.setAttribute('aria-controls', grid.id);
    button.addEventListener('click', () => filterBy(category));
    filters.append(button);
  }

  const queryCategory = new URLSearchParams(location.search).get('category');
  filterBy(categories.find(category => categorySlug(category) === queryCategory) || 'All');
  filters.hidden = false;

  if (!hasNativeDialog) return;

  for (const visit of document.querySelectorAll('[data-gallery-item]')) {
    visit.hidden = false;
    visit.setAttribute('aria-haspopup', 'dialog');
    visit.addEventListener('click', event => {
      const item = configuration.items.find(entry => entry.id === visit.dataset.galleryItem);
      if (!item) return;
      event.preventDefault();
      filterBy(item.category);
      open(visibleItems.indexOf(item), visit);
    });
  }

  closeButton.addEventListener('click', () => dialog.close());
  previous.addEventListener('click', () => loadSlide(currentIndex - 1));
  next.addEventListener('click', () => loadSlide(currentIndex + 1));
  dialog.addEventListener('close', () => {
    dialogMedia.replaceChildren();
    if (opener?.isConnected) opener.focus();
    opener = null;
    touchStart = null;
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (visibleItems.length < 2 || isInteractiveMedia(event.target)) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      loadSlide(currentIndex + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  dialogMedia.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.pointerType !== 'touch' || isInteractiveMedia(event.target)) return;
    touchStart = {x: event.clientX, y: event.clientY};
  });
  dialogMedia.addEventListener('pointercancel', () => { touchStart = null; });
  dialogMedia.addEventListener('pointerup', event => {
    if (touchStart && visibleItems.length > 1) {
      const dx = event.clientX - touchStart.x;
      const dy = event.clientY - touchStart.y;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) loadSlide(currentIndex + (dx < 0 ? 1 : -1));
    }
    touchStart = null;
  });
})();
