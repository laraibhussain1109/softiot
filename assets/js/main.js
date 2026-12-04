(() => {
  const config = window.SOFTIOT_CONFIG;
  if (!config) return;
  if (config.companyName) {
    document.querySelectorAll('[data-brand-name]').forEach(node => { node.textContent = config.companyName; });
  }
  if (config.logo) {
    document.querySelectorAll('[data-brand-logo]').forEach(image => {
      image.addEventListener('error', () => { image.src = 'assets/images/branding/mark.svg'; }, {once:true});
      image.src = config.logo;
    });
  }
  if (config.tagline) {
    document.querySelectorAll('[data-brand-tagline]').forEach(node => { node.textContent = config.tagline; });
    if (config.tagline !== 'Communication Beyond Sound.') {
      const heading = document.querySelector('#hero-title');
      if (heading) heading.textContent = config.tagline;
    }
  }
  if (config.secondaryTagline) {
    document.querySelectorAll('[data-secondary-tagline]').forEach(node => { node.textContent = config.secondaryTagline; });
  }
  document.querySelectorAll('[data-current-year]').forEach(node => { node.textContent = new Date().getFullYear(); });

  const socials = document.querySelector('.footer-social');
  if (!socials) return;
  const contact = config.contact ?? {};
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
