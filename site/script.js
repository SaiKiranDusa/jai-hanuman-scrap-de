const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");
const materialSelect = document.querySelector('[name="material"]');

const requestedMaterial = new URLSearchParams(window.location.search).get("material");
if (materialSelect && requestedMaterial && Array.from(materialSelect.options).some((option) => option.value === requestedMaterial)) {
  materialSelect.value = requestedMaterial;
}

const isEmbedded = window.parent !== window;
if (isEmbedded) {
  document.documentElement.classList.add("embedded");
  document.querySelectorAll('a[href^="http"]').forEach((link) => {
    if (new URL(link.href).origin !== window.location.origin) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
  });

  // A fragment alone scrolls only the iframe. scrollIntoView also brings
  // the section into the outer viewport when Wix owns the scrollbar.
  const showSection = () => {
    const id = window.location.hash.slice(1) || "top";
    document.getElementById(id)?.scrollIntoView({ block: "start" });
  };
  window.addEventListener("hashchange", showSection);
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    // Following the same fragment twice doesn't trigger hashchange.
    if (link && link.hash === window.location.hash && event.button === 0 &&
        !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      showSection();
    }
  });

  // Entering the gallery from the footer must also reset Wix's scroll position.
  if (window.location.hash || document.body.classList.contains("gallery-page")) {
    showSection();
  }
}

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open menu" : "Close menu");
  primaryNav.classList.toggle("is-open", !isExpanded);
});

primaryNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
    primaryNav.classList.remove("is-open");
  }
});

document.querySelectorAll("[data-material]").forEach((card) => {
  card.addEventListener("click", () => {
    materialSelect.value = card.dataset.material;
    document.querySelector("#request").scrollIntoView({ block: "start" });
    materialSelect.focus({ preventScroll: true });
  });
});

const pickupForm = document.querySelector("#pickup-form");
if (pickupForm) {
  pickupForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const status = document.querySelector("#form-status");
    const values = new FormData(form);
    const name = String(values.get("name")).trim();
    const phone = String(values.get("phone")).replace(/\D/g, "");
    const area = String(values.get("area")).trim();
    const material = String(values.get("material"));
    const message = String(values.get("message")).trim();

    if (!/^\d{10}$/.test(phone)) {
      status.textContent = "Please enter a valid 10-digit mobile number.";
      form.elements.phone.focus();
      return;
    }

    const enquiry = [
      "Hi Jai Hanuman Scrap Dealers, I’d like to enquire about a scrap pickup.",
      `Name: ${name}`,
      `Mobile: ${phone}`,
      `Area: ${area}`,
      `Scrap: ${material}`,
      message ? `Details: ${message}` : "",
    ].filter(Boolean).join("\n");

    const whatsappUrl = `https://wa.me/919949778853?text=${encodeURIComponent(enquiry)}`;
    if (isEmbedded) {
      const whatsappWindow = window.open(whatsappUrl, "_blank");
      if (whatsappWindow) {
        whatsappWindow.opener = null;
        status.textContent = "WhatsApp opened with your enquiry. Please send the message to confirm.";
      } else {
        status.textContent = "Your browser blocked the WhatsApp window. Allow pop-ups and submit again.";
      }
    } else {
      status.textContent = "Opening WhatsApp with your enquiry. Please send the message to confirm.";
      window.location.href = whatsappUrl;
    }
  });
}

document.querySelectorAll("[data-gallery-scroll]").forEach((button) => {
  button.addEventListener("click", () => {
    const gallery = document.querySelector("#scrap-gallery");
    if (!gallery) {
      return;
    }
    const direction = button.dataset.galleryScroll === "next" ? 1 : -1;
    gallery.scrollBy({ left: direction * gallery.clientWidth * 0.78, behavior: "smooth" });
  });
});
