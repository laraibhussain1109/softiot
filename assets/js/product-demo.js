(() => {
  const config = window.SOFTIOT_CONFIG?.product;

  for (const group of document.querySelectorAll('[data-product-tabs]')) {
    const list = group.querySelector('[role="tablist"]');
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
    if (!panels.length || panels.some((panel) => !panel)) continue;

    function selectTab(activeIndex) {
      tabs.forEach((tab, index) => {
        const active = index === activeIndex;
        tab.tabIndex = active ? 0 : -1;
        tab.setAttribute('aria-selected', String(active));
        panels[index].hidden = !active;
      });
    }

    tabs.forEach((tab, index) => {
      panels[index].setAttribute('role', 'tabpanel');
      panels[index].setAttribute('aria-labelledby', tab.id);
      panels[index].tabIndex = 0;
      tab.addEventListener('click', () => selectTab(index));
      tab.addEventListener('keydown', (event) => {
        const targetIndex = {
          ArrowLeft: (index + tabs.length - 1) % tabs.length,
          ArrowRight: (index + 1) % tabs.length,
          Home: 0,
          End: tabs.length - 1
        }[event.key];
        if (targetIndex === undefined) return;
        event.preventDefault();
        selectTab(targetIndex);
        tabs[targetIndex].focus();
      });
    });

    selectTab(0);
    list.hidden = false;
  }

  const architecture = document.querySelector('[data-architecture]');
  if (architecture) {
    const detail = document.querySelector('[data-architecture-detail]');
    const stages = [...architecture.querySelectorAll('li')];
    const buttons = stages.map((stage) => stage.querySelector('button'));
    const descriptions = stages.map((stage) => stage.querySelector('p'));

    function selectStep(activeIndex) {
      buttons.forEach((button, index) => {
        button.setAttribute('aria-pressed', String(index === activeIndex));
      });
      detail.textContent = descriptions[activeIndex].textContent;
    }

    buttons.forEach((button, index) => {
      descriptions[index].hidden = true;
      button.addEventListener('click', () => selectStep(index));
    });
    selectStep(0);
    architecture.dataset.enhanced = '';
    detail.hidden = false;

    if ('IntersectionObserver' in window) {
      const technology = architecture.closest('.product-technology');
      const observer = new IntersectionObserver(([entry]) => {
        technology.classList.toggle('product-in-view', entry.isIntersecting);
      });
      observer.observe(architecture);
    }
  }

  function assetPath(value) {
    if (!value) return '';
    try {
      const url = new URL(value, document.baseURI);
      const base = new URL('.', document.baseURI);
      return url.href.startsWith(base.href) ? url.href : '';
    } catch {
      return '';
    }
  }

  const heroImage = document.querySelector('[data-hero-device]');
  const heroConfig = config?.hero;
  const heroSource = assetPath(heroConfig?.src);
  if (heroImage && heroSource && heroConfig.alt?.trim() && heroConfig.caption?.trim()) {
    const approvedImage = new Image();
    approvedImage.addEventListener('load', () => {
      heroImage.src = heroSource;
      heroImage.alt = heroConfig.alt;
      const heroFigure = heroImage.closest('figure');
      heroFigure.classList.add('has-product-photo');
      const caption = heroFigure.querySelector('figcaption');
      const marker = caption.querySelector('span');
      caption.replaceChildren(marker, document.createTextNode(heroConfig.caption));
    }, { once: true });
    approvedImage.src = heroSource;
  }

  const figure = document.querySelector('[data-showcase-view]');
  const viewControls = document.querySelector('[data-showcase-buttons]');
  const views = config?.views;
  if (figure && views?.length) {
    const concept = figure.querySelector('[data-showcase-concept]');
    const photo = figure.querySelector('[data-showcase-photo]');
    const caption = figure.querySelector('[data-showcase-caption]');
    const placeholder = figure.querySelector('[data-showcase-placeholder]');
    const hotspotGroup = figure.querySelector('[data-showcase-hotspots]');
    const hotspots = [...hotspotGroup.querySelectorAll('button')];
    const title = document.querySelector('[data-showcase-title]');
    const description = document.querySelector('[data-showcase-description]');
    const viewButtons = [];
    let selectedIndex = -1;

    function showView(index) {
      selectedIndex = index;
      const view = views[index];
      const imagePath = assetPath(view.src);
      const conceptViews = ['front', 'camera', 'screen'];
      figure.dataset.showcaseView = view.id;
      viewButtons.forEach((button, position) => {
        button.setAttribute('aria-pressed', String(position === index));
      });
      hotspots.forEach((button) => button.setAttribute('aria-pressed', 'false'));
      title.textContent = view.title;
      description.textContent = view.description;
      placeholder.textContent = view.title + ' media placeholder';
      caption.textContent = (conceptViews.includes(view.id) ? 'Concept illustration · ' : 'Media placeholder · ') + view.title;
      photo.hidden = true;
      concept.hidden = false;
      hotspotGroup.hidden = view.id !== 'front';

      if (!imagePath || !view.alt) return;
      const image = new Image();
      image.onload = () => {
        if (index !== selectedIndex) return;
        photo.alt = view.alt;
        photo.src = imagePath;
        photo.hidden = false;
        concept.hidden = true;
        hotspotGroup.hidden = true;
        caption.textContent = view.title;
      };
      image.src = imagePath;
    }

    views.forEach((view, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = view.title;
      button.addEventListener('click', () => showView(index));
      viewControls.append(button);
      viewButtons.push(button);
    });

    for (const hotspot of hotspots) {
      hotspot.addEventListener('click', () => {
        const view = views.find(({ id }) => id === hotspot.dataset.showcaseHotspot);
        if (!view) return;
        const wasSelected = hotspot.getAttribute('aria-pressed') === 'true';
        hotspots.forEach((button) => button.setAttribute('aria-pressed', 'false'));
        if (wasSelected) {
          description.textContent = views[selectedIndex].description;
          return;
        }
        hotspot.setAttribute('aria-pressed', 'true');
        description.textContent = view.description;
      });
    }
    showView(0);
    viewControls.hidden = false;
  }

  const practice = document.querySelector('[data-practice]');
  if (practice) {
    const next = document.querySelector('[data-next-lesson]');
    const indexLabel = document.querySelector('[data-lesson-index]');
    const lessonTitle = document.querySelector('[data-lesson-title]');
    const lessonDescription = document.querySelector('[data-lesson-description]');
    const feedback = document.querySelector('[data-practice-feedback]');
    const progressText = document.querySelector('[data-demo-progress-text]');
    const progress = document.getElementById('demo-progress');
    const lessons = [
      {
        title: 'Watch the example',
        description: 'In a device lesson, you start by watching a model sign and studying its shape or movement.',
        feedback: 'Sample feedback: Try keeping your whole hand inside the camera frame.'
      },
      {
        title: 'Adjust your gesture',
        description: 'Use the visual feedback to decide what to adjust for another attempt.',
        feedback: 'Sample feedback: Try holding the gesture steady for a little longer.'
      },
      {
        title: 'Practice again',
        description: 'Repeated practice lets you review corrections at your own pace.',
        feedback: 'Sample feedback: Practice complete. You can repeat the lesson from the beginning.'
      }
    ];
    let lesson = 0;

    practice.addEventListener('click', () => {
      progress.value = lesson + 1;
      progressText.textContent = (lesson + 1) + ' of ' + lessons.length;
      feedback.textContent = lessons[lesson].feedback;
      next.textContent = lesson + 1 === lessons.length ? 'Restart practice' : 'Next lesson';
      next.hidden = false;
      next.focus();
      practice.hidden = true;
    });

    next.addEventListener('click', () => {
      lesson = (lesson + 1) % lessons.length;
      if (!lesson) {
        progress.value = 0;
        progressText.textContent = '0 of ' + lessons.length;
      }
      indexLabel.textContent = 'Lesson ' + (lesson + 1) + ' of ' + lessons.length;
      lessonTitle.textContent = lessons[lesson].title;
      lessonDescription.textContent = lessons[lesson].description;
      feedback.textContent = 'Select a sample attempt to see an example of visual feedback.';
      practice.hidden = false;
      practice.focus();
      next.hidden = true;
    });

    document.querySelector('[data-lesson-actions]').hidden = false;
  }

  const samples = document.querySelector('[data-sample-actions]');
  if (samples) {
    const buttons = [...samples.querySelectorAll('button')];
    const output = document.querySelector('[data-translation-output]');
    for (const button of buttons) {
      button.addEventListener('click', () => {
        buttons.forEach((sample) => sample.setAttribute('aria-pressed', String(sample === button)));
        output.textContent = button.dataset.translationSample;
      });
    }
    samples.hidden = false;
  }

  const videoSection = document.querySelector('[data-demo-video]');
  const videoConfig = config?.video;
  const videoSource = assetPath(videoConfig?.src);
  const captions = assetPath(videoConfig?.captions);
  if (videoSection && videoSource && captions && videoConfig.transcript?.trim()) {
    const video = videoSection.querySelector('video');
    const track = document.createElement('track');
    const poster = assetPath(videoConfig.poster);
    if (poster) video.poster = poster;
    track.kind = 'captions';
    track.srclang = 'en';
    track.label = 'English';
    track.src = captions;
    track.default = true;
    video.append(track);
    video.src = videoSource;
    videoSection.querySelector('h3').textContent = videoConfig.title || 'Device demonstration';
    videoSection.querySelector('details p').textContent = videoConfig.transcript;
    video.addEventListener('error', () => {
      const status = document.createElement('p');
      status.textContent = 'The video is unavailable. The transcript is available below.';
      video.replaceWith(status);
    });
    videoSection.hidden = false;
  }
})();
