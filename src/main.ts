import "./style.css";

const toggle = document.querySelector<HTMLButtonElement>("[data-nav-toggle]");
const nav = document.querySelector<HTMLElement>("[data-nav]");

function setNavOpen(open: boolean): void {
  if (!toggle || !nav) return;
  nav.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("nav-open", open);
}

toggle?.addEventListener("click", () => {
  setNavOpen(toggle.getAttribute("aria-expanded") !== "true");
});

nav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setNavOpen(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setNavOpen(false);
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 1100) setNavOpen(false);
});

const form = document.querySelector<HTMLFormElement>("[data-whatsapp-form]");
const formStatus = document.querySelector<HTMLElement>("[data-form-status]");

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const name = String(data.get("name") ?? "").trim();
  const phone = String(data.get("phone") ?? "").trim();
  const issue = String(data.get("issue") ?? "").trim();

  if (!name || !phone || !issue) {
    if (formStatus) {
      formStatus.textContent = "Add your name, phone, and the problem.";
      formStatus.classList.add("is-error");
    }
    return;
  }
  formStatus?.classList.remove("is-error");

  const text = `Hello Sai Laptop Service. My name is ${name}. Phone: ${phone}. I need help with: ${issue}.`;
  const url = `https://wa.me/919972447766?text=${encodeURIComponent(text)}`;
  const opened = window.open(url, "_blank", "noopener,noreferrer");
  if (!opened) window.location.href = url;
  if (formStatus) formStatus.textContent = "Opening WhatsApp with your message.";
});

const blogGrid = document.querySelector<HTMLElement>("[data-blog-grid]");
const blogSearch = document.querySelector<HTMLInputElement>("[data-blog-search]");
const blogEmpty = document.querySelector<HTMLElement>("[data-blog-empty]");
const blogChips = [...document.querySelectorAll<HTMLButtonElement>("[data-blog-filter]")];

if (blogGrid) {
  let topic = "all";

  const todayInKolkata = (): string =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

  const applyBlogFilter = (): void => {
    const cards = [...blogGrid.querySelectorAll<HTMLElement>("[data-blog-card]")];
    const today = todayInKolkata();
    const query = (blogSearch?.value ?? "").trim().toLowerCase();
    let shown = 0;
    for (const card of cards) {
      const publish = card.dataset.publish;
      if (publish && publish > today) {
        card.hidden = true;
        continue;
      }
      const topics = (card.dataset.topics ?? "").split(/\s+/);
      const haystack = (card.dataset.text ?? "").toLowerCase();
      const topicMatch = topic === "all" || topics.includes(topic);
      const textMatch = query.length === 0 || haystack.includes(query);
      const visible = topicMatch && textMatch;
      card.hidden = !visible;
      if (visible) shown += 1;
    }
    if (blogEmpty) blogEmpty.hidden = shown !== 0;
  };

  document.addEventListener("blog-cards-added", applyBlogFilter);

  for (const chip of blogChips) {
    chip.addEventListener("click", () => {
      topic = chip.dataset.blogFilter ?? "all";
      for (const item of blogChips) {
        const selected = item === chip;
        item.classList.toggle("is-on", selected);
        item.setAttribute("aria-pressed", String(selected));
      }
      applyBlogFilter();
    });
  }

  blogSearch?.addEventListener("input", applyBlogFilter);
}

const loadReviews = document.querySelector<HTMLButtonElement>("[data-load-reviews]");
loadReviews?.addEventListener("click", () => {
  document.querySelectorAll<HTMLElement>("[data-review-more]").forEach((row) => {
    row.hidden = false;
  });
  loadReviews.hidden = true;
});

const lightbox = document.querySelector<HTMLDialogElement>("[data-gallery-lightbox]");
const galleryTriggers = [...document.querySelectorAll<HTMLButtonElement>("[data-gallery-trigger]")];

if (lightbox && galleryTriggers.length > 0) {
  const lightboxImg = lightbox.querySelector<HTMLImageElement>("[data-lightbox-img]");
  const lightboxCaption = lightbox.querySelector<HTMLElement>("[data-lightbox-caption]");
  const closeBtn = lightbox.querySelector<HTMLButtonElement>("[data-lightbox-close]");
  const prevBtn = lightbox.querySelector<HTMLButtonElement>("[data-lightbox-prev]");
  const nextBtn = lightbox.querySelector<HTMLButtonElement>("[data-lightbox-next]");
  let activeIndex = 0;

  const showPhoto = (index: number): void => {
    activeIndex = (index + galleryTriggers.length) % galleryTriggers.length;
    const trigger = galleryTriggers[activeIndex];
    const thumb = trigger.querySelector<HTMLImageElement>("img");
    const caption = trigger.closest("figure")?.querySelector("figcaption");
    if (lightboxImg && thumb) {
      lightboxImg.src = thumb.currentSrc || thumb.src;
      lightboxImg.alt = thumb.alt;
    }
    if (lightboxCaption) {
      const title = caption?.querySelector("strong")?.textContent?.trim() ?? "";
      const detail = caption?.querySelector("span")?.textContent?.trim() ?? "";
      lightboxCaption.textContent = detail ? `${title} — ${detail}` : title;
    }
  };

  galleryTriggers.forEach((trigger, index) => {
    trigger.addEventListener("click", () => {
      showPhoto(index);
      if (!lightbox.open) lightbox.showModal();
    });
  });

  closeBtn?.addEventListener("click", () => lightbox.close());
  prevBtn?.addEventListener("click", () => showPhoto(activeIndex - 1));
  nextBtn?.addEventListener("click", () => showPhoto(activeIndex + 1));

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox || (event.target as HTMLElement).classList.contains("gallery-lightbox-frame")) {
      lightbox.close();
    }
  });

  lightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showPhoto(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showPhoto(activeIndex + 1);
    }
  });
}
