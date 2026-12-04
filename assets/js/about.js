(() => {
  const graphic = document.querySelector(".about-hero-graphic");
  if (graphic && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      graphic.classList.toggle("is-visible", entry.isIntersecting);
    });
    observer.observe(graphic);
  }

  const profiles = window.SOFTIOT_TEAM;
  if (!Array.isArray(profiles)) return;

  const profileById = new Map(profiles.map((profile) => [profile.id, profile]));

  function addPortrait(card, profile) {
    if (!profile.showPortrait || !profile.portrait) return;

    const portrait = card.querySelector(".about-portrait");
    const image = document.createElement("img");
    image.alt = profile.name;
    image.loading = "lazy";
    image.decoding = "async";
    image.style.objectPosition = profile.objectPosition || "50% 50%";
    image.addEventListener("error", () => image.remove(), { once: true });
    image.src = profile.portrait;
    portrait.append(image);
  }

  function addProfileDetails(card, profile) {
    if (profile.biography) {
      const biography = document.createElement("p");
      biography.textContent = profile.biography;
      card.append(biography);
    }

    const links = document.createElement("div");
    links.className = "about-team-links";
    if (/^https:\/\/([\w-]+\.)?linkedin\.com\//i.test(profile.linkedin || "")) {
      const linkedin = document.createElement("a");
      linkedin.href = profile.linkedin;
      linkedin.textContent = "LinkedIn";
      linkedin.setAttribute("aria-label", `LinkedIn profile for ${profile.name}`);
      links.append(linkedin);
    }
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email || "")) {
      const email = document.createElement("a");
      email.href = `mailto:${profile.email}`;
      email.textContent = "Email";
      email.setAttribute("aria-label", `Email ${profile.name}`);
      links.append(email);
    }
    if (links.childElementCount) card.append(links);
  }

  document.querySelectorAll("[data-team-id]").forEach((card) => {
    const profile = profileById.get(card.dataset.teamId);
    if (!profile) return;
    for (const key of ["name", "role", "institution", "department", "initials"]) {
      const field = card.querySelector(`[data-team-${key}]`);
      field.textContent = profile[key] || "";
      field.hidden = !profile[key];
    }
    addPortrait(card, profile);
    addProfileDetails(card, profile);
  });
})();
