(() => {
  const config = window.SOFTIOT_CONFIG;
  if (!config) return;
  const text = [
    ['[data-brand-name]', config.brandName],
    ['[data-company-name]', config.companyName],
    ['[data-company-cin]', config.cin],
    ['[data-brand-tagline]', config.tagline],
    ['[data-secondary-tagline]', config.secondaryTagline]
  ];
  for (const [selector, value] of text) {
    if (!value) continue;
    document.querySelectorAll(selector).forEach(node => { node.textContent = value; });
  }
  if (config.tagline && config.tagline !== 'Communication Beyond Sound.') {
    const heading = document.querySelector('#hero-title');
    if (heading) heading.textContent = config.tagline;
  }

  const logos = [
    ['[data-brand-logo]', config.logo],
    ['[data-company-logo]', config.companyLogo]
  ];
  for (const [selector, src] of logos) {
    if (!src) continue;
    document.querySelectorAll(selector).forEach(image => {
      const fallback = image.getAttribute('src');
      if (src === fallback) return;
      image.addEventListener('error', () => { image.src = fallback; }, { once: true });
      image.src = src;
    });
  }
  if (config.companyName) {
    document.querySelectorAll('[data-company-logo]').forEach(image => { image.alt = config.companyName; });
  }

  const contact = config.contact ?? {};
  if (typeof contact.address === 'string') {
    const address = contact.address.trim();
    document.querySelectorAll('[data-contact-address]').forEach(node => {
      node.textContent = address;
      node.hidden = !address;
    });
  }

  document.querySelectorAll('[data-current-year]').forEach(node => { node.textContent = new Date().getFullYear(); });

  const socials = document.querySelector('.footer-social');
  if (!socials) return;
  const socialUrls = [['LinkedIn', contact.linkedin], ['YouTube', contact.youtube]];
  if (contact.whatsapp && /^\+?[\d ()-]+$/.test(contact.whatsapp)) {
    socialUrls.push(['WhatsApp', 'https://wa.me/' + contact.whatsapp.replace(/\D/g, '')]);
  }
  for (const [label, value] of socialUrls) {
    if (!value || !/^https:\/\//i.test(value)) continue;
    const link = document.createElement('a');
    const item = document.createElement('li');
    link.href = value;
    link.textContent = label;
    item.append(link);
    socials.append(item);
  }
  socials.hidden = !socials.childElementCount;
})();
