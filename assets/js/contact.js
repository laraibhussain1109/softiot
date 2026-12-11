(() => {
  "use strict";

  const form = document.querySelector("#contact-form");
  if (!form) return;

  const site = window.SOFTIOT_CONFIG ?? {};
  const config = site.contact ?? {};
  const email = configuredEmail(config.email);
  const endpoint = httpsUrl(config.endpoint);
  const category = form.elements.namedItem("type");
  const pathways = Array.from(document.querySelectorAll(".contact-pathways [data-enquiry]"));
  const submit = form.querySelector("[data-enquiry-submit]");
  const submitLabel = submit.querySelector("[data-enquiry-submit-label]");
  const copy = form.querySelector("[data-enquiry-copy]");
  const status = form.querySelector("[data-enquiry-status]");
  const draft = form.querySelector("[data-enquiry-draft]");
  const draftText = draft.querySelector("textarea");
  const fields = Array.from(form.querySelectorAll(".enquiry-fields :is(input, textarea, select)"));
  const consentCompany = form.querySelector("[data-enquiry-consent-company]");
  const companyName = typeof site.companyName === "string" && site.companyName.trim()
    ? site.companyName.trim()
    : consentCompany.textContent;
  consentCompany.textContent = companyName;

  const requiredMessages = {
    name: "Enter your full name.",
    email: "Enter your email address.",
    type: "Choose an enquiry type.",
    subject: "Enter a subject.",
    message: "Enter your message.",
    consent: `Confirm that ${companyName} may contact you about this enquiry.`
  };

  function configuredEmail(value) {
    const candidate = typeof value === "string" ? value.trim() : "";
    const checker = document.createElement("input");
    checker.type = "email";
    checker.value = candidate;
    if (checker.value !== candidate || !candidate.split("@")[1]?.includes(".") || !checker.checkValidity()) return "";
    return candidate;
  }

  function httpsUrl(value) {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const url = new URL(value);
      return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
    } catch {
      return "";
    }
  }

  function phoneNumber(value) {
    if (typeof value !== "string") return "";
    const candidate = value.replace(/[\s().-]/g, "");
    return /^\+?\d{5,15}$/.test(candidate) ? candidate : "";
  }

  function mailRecipient(value) {
    return encodeURIComponent(value).replace("%40", "@");
  }

  function renderContactChannels() {
    const channels = document.querySelector("[data-contact-channels]");
    const phone = phoneNumber(config.phone);
    const whatsapp = phoneNumber(config.whatsapp);
    const links = {
      email: email ? `mailto:${mailRecipient(email)}` : "",
      phone: phone ? `tel:${phone}` : "",
      linkedin: httpsUrl(config.linkedin),
      youtube: httpsUrl(config.youtube),
      whatsapp: whatsapp ? `https://wa.me/${whatsapp.replace(/^\+/, "")}` : "",
      maps: httpsUrl(config.maps)
    };

    channels.querySelectorAll("[data-contact-link]").forEach(link => {
      const name = link.dataset.contactLink;
      if (!links[name]) return;
      link.href = links[name];
      if (name === "email") link.textContent = email;
      if (name === "phone") link.textContent = config.phone.trim();
      link.hidden = false;
    });

    channels.hidden = Object.values(links).every(value => !value);
  }

  function updatePathways() {
    pathways.forEach(link => {
      if (link.dataset.enquiry === category.value) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function validateField(field) {
    const error = document.getElementById(`${field.id}-error`);
    const missing = field.type === "checkbox" ? !field.checked : !field.value.trim();
    let message = "";
    if (field.required && missing) {
      message = requiredMessages[field.name];
    } else if (field.validity.typeMismatch && field.type === "email") {
      message = "Enter an email address such as name@example.com.";
    } else if (!field.validity.valid) {
      message = field.validationMessage;
    }
    error.textContent = message;
    error.hidden = !message;
    if (message) {
      field.setAttribute("aria-invalid", "true");
    } else {
      field.removeAttribute("aria-invalid");
    }
    return !message;
  }

  function createEnquiry() {
    const invalidFields = fields.filter(field => !validateField(field));
    if (invalidFields.length) {
      status.textContent = "Check the highlighted fields.";
      invalidFields[0].focus();
      return null;
    }

    const values = new FormData(form);
    const get = (name) => String(values.get(name) ?? "").trim();
    const selected = category.selectedOptions[0].textContent;
    const contact = [
      `Enquiry type: ${selected}`,
      `Full name: ${get("name")}`,
      `Email address: ${get("email")}`
    ];
    if (get("phone")) contact.push(`Phone: ${get("phone")}`);
    if (get("organization")) contact.push(`Organization: ${get("organization")}`);
    contact.push(`Consent for ${companyName} to contact me about this enquiry: Yes`);
    return {
      values,
      subject: get("subject"),
      body: `${contact.join("\n")}\n\nMessage\n${get("message")}`
    };
  }

  function showDraft(enquiry) {
    draftText.value = `Subject: ${enquiry.subject}\n\n${enquiry.body}`;
    draft.hidden = false;
  }

  async function deliverEnquiry(enquiry) {
    submit.disabled = true;
    copy.disabled = true;
    status.textContent = "Sending your enquiry…";
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15000);
    enquiry.values.set("type", category.selectedOptions[0].textContent);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: enquiry.values,
        headers: { Accept: "application/json" },
        credentials: "omit",
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`Enquiry provider returned ${response.status}`);
      status.textContent = "The enquiry service accepted your message.";
    } catch {
      showDraft(enquiry);
      status.textContent = "We could not confirm delivery. You can copy your enquiry or try again.";
    } finally {
      window.clearTimeout(timer);
      submit.disabled = false;
      copy.disabled = false;
    }
  }

  const params = new URLSearchParams(window.location.search);
  const selected = params.get("type") || params.get("enquiry") || params.get("category");
  if (Array.from(category.options).some(option => option.value === selected)) {
    category.value = selected;
  }

  updatePathways();
  renderContactChannels();
  form.noValidate = true;
  submit.disabled = false;
  copy.disabled = false;
  submitLabel.textContent = endpoint ? "Send Enquiry" : email ? "Open Email Draft" : "Prepare Enquiry";
  document.getElementById("enquiry-help").textContent = endpoint
    ? "Send your enquiry through our form service or copy it to share yourself. Fields marked optional may be left blank."
    : email
      ? "Open a draft in your email app or copy it to share yourself. Fields marked optional may be left blank."
      : "Prepare a copy of your enquiry to share. Fields marked optional may be left blank.";

  form.addEventListener("input", event => {
    if (event.target.getAttribute("aria-invalid") === "true") validateField(event.target);
    if (!submit.disabled) {
      draft.hidden = true;
      status.textContent = "";
    }
  });
  category.addEventListener("change", updatePathways);

  document.querySelectorAll("[data-enquiry]").forEach(link => {
    link.addEventListener("click", event => {
      if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      category.value = link.dataset.enquiry;
      category.dispatchEvent(new Event("input", { bubbles: true }));
      updatePathways();
      window.history.replaceState(null, "", link.href);
      document.getElementById("enquiry-title").focus({ preventScroll: true });
      document.getElementById("enquiry").scrollIntoView({ block: "start" });
    });
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (submit.disabled) return;
    const enquiry = createEnquiry();
    if (!enquiry) return;
    if (endpoint) {
      void deliverEnquiry(enquiry);
      return;
    }
    showDraft(enquiry);
    if (email) {
      status.textContent = "Your email draft is ready. Send it from your email app or copy it below.";
      window.location.href = `mailto:${mailRecipient(email)}?subject=${encodeURIComponent(enquiry.subject)}&body=${encodeURIComponent(enquiry.body.replace(/\r?\n/g, "\r\n"))}`;
    } else {
      status.textContent = "Your enquiry draft is ready to copy.";
    }
  });

  copy.addEventListener("click", async () => {
    const enquiry = createEnquiry();
    if (!enquiry) return;
    showDraft(enquiry);
    try {
      await navigator.clipboard.writeText(draftText.value);
      status.textContent = "Enquiry copied to your clipboard.";
    } catch {
      draftText.focus();
      draftText.select();
      status.textContent = "The draft is selected. Use your device’s copy command to copy it.";
    }
  });
})();
