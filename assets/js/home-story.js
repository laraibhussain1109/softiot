(() => {
  'use strict';

  const journey = document.querySelector('[data-research-journey]');
  const milestones = window.SOFTIOT_MILESTONES;

  if (journey && Array.isArray(milestones) && milestones.length) {
    const items = document.createDocumentFragment();

    for (const milestone of milestones) {
      if (!milestone.title || !milestone.description) continue;

      const item = document.createElement('li');
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      const title = document.createElement('span');
      const status = document.createElement('span');
      const description = document.createElement('p');
      const completed = milestone.status === 'completed';

      title.textContent = milestone.title;
      status.className = completed ? 'story-status' : 'story-status story-status-plan';
      status.textContent = milestone.label || (completed ? 'Completed' : 'Roadmap');
      description.textContent = milestone.description;
      details.open = milestone.title === 'Working prototype development';
      summary.append(title, status);
      details.append(summary, description);
      item.append(details);
      items.append(item);
    }

    if (items.childElementCount) journey.replaceChildren(items);
  }

  const institutions = window.SOFTIOT_CONFIG?.institutions;

  if (!Array.isArray(institutions)) return;

  for (const card of document.querySelectorAll('[data-institution]')) {
    const institution = institutions[Number(card.dataset.institution)];
    if (!institution) continue;

    const mark = card.querySelector('.story-institution-mark');
    if (institution.name) card.querySelector('h3').textContent = institution.name;
    if (institution.label) card.querySelector('.story-institution-role').textContent = institution.label;
    if (institution.location) card.querySelector('.story-institution-location').textContent = institution.location;
    if (institution.initials) mark.textContent = institution.initials;
    if (!institution.logo) continue;

    const logo = new Image();
    logo.alt = institution.logoAlt || '';
    logo.loading = 'lazy';
    logo.decoding = 'async';
    logo.addEventListener('error', () => {
      mark.textContent = institution.initials || '';
      mark.setAttribute('aria-hidden', 'true');
    }, { once: true });
    // Insert before requesting so lazy loading can observe the logo in the viewport.
    mark.replaceChildren(logo);
    if (logo.alt) mark.removeAttribute('aria-hidden');
    logo.src = institution.logo;
  }
})();
