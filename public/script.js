// ========== SITE CONFIG — Edit these ==========
const OWNER_NAME    = "SaiCharan Challapalli";
const CONTACT_EMAIL = "challapalli.si@northeastern.edu";       // ← Contact form sends here
const DISPLAY_EMAIL = "challapalli.si@northeastern.edu";       // ← Shown in contact card
const LINKEDIN_URL  = "https://www.linkedin.com/in/saicharan-challapalli-546771422";          // ← Your LinkedIn profile URL (footer)
const GITHUB_URL    = "https://github.com/saicharanchallapalli10-crypto";                    // ← Your GitHub profile URL (footer)
// ==============================================

// ── Config wiring ──
document.querySelectorAll("[data-config-linkedin]").forEach(el => {
  if (LINKEDIN_URL !== "#") el.href = LINKEDIN_URL;
});
document.querySelectorAll("[data-config-github]").forEach(el => {
  if (GITHUB_URL !== "#") el.href = GITHUB_URL;
});
document.querySelectorAll("[data-config-email-display]").forEach(el => {
  el.textContent = DISPLAY_EMAIL;
  el.href = `mailto:${DISPLAY_EMAIL}`;
});

// ── Hamburger menu (mobile) ──
const hamburger = document.querySelector("[data-hamburger]");
const navLinks = document.getElementById("nav-links");

function closeHamburger() {
  if (!hamburger || !navLinks) return;
  hamburger.classList.remove("is-open");
  navLinks.classList.remove("is-open");
  hamburger.setAttribute("aria-expanded", "false");
  hamburger.setAttribute("aria-label", "Open navigation");
}

if (hamburger && navLinks) {
  hamburger.addEventListener("click", () => {
    const opening = !hamburger.classList.contains("is-open");
    hamburger.classList.toggle("is-open", opening);
    navLinks.classList.toggle("is-open", opening);
    hamburger.setAttribute("aria-expanded", String(opening));
    hamburger.setAttribute("aria-label", opening ? "Close navigation" : "Open navigation");
  });

  document.addEventListener("click", e => {
    const nav = document.querySelector(".top-nav");
    if (nav && !nav.contains(e.target)) closeHamburger();
  });
}

document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeHamburger();
});

// ── View routing ──
// Portfolio and Contact are reached only via nav links — the hero never flows
// into them on scroll. The footer lives outside this switcher and is always shown.
const VIEW_IDS = ["home", "portfolio", "contact"];
const topNav = document.querySelector(".top-nav");
const hasViews = VIEW_IDS.some(id => document.getElementById(id));

// Portfolio elements (declared before the router so setView can reset the detail view)
const projectGrid = document.getElementById("project-grid");
const projectDetailView = document.getElementById("project-detail-view");
const projectEmpty = document.getElementById("project-empty");

function getViewFromHash() {
  const id = window.location.hash.replace("#", "");
  return VIEW_IDS.includes(id) ? id : "home";
}

function setView(id, updateHash = true) {
  const target = document.getElementById(id);
  if (!target || target.classList.contains("is-active")) {
    closeHamburger();
    return;
  }

  VIEW_IDS.forEach(viewId => {
    const view = document.getElementById(viewId);
    if (!view) return;
    view.classList.remove("is-active");
    view.hidden = true;
  });

  target.hidden = false;
  void target.offsetWidth; // reflow so the opacity transition runs
  target.classList.add("is-active");

  // Entering Portfolio always starts on the tile grid, never a stale detail view
  if (id === "portfolio") closeDetail();

  if (topNav) topNav.classList.remove("is-scrolled");
  window.scrollTo(0, 0);
  closeHamburger();

  if (updateHash) history.replaceState(null, "", `#${id}`);
}

if (hasViews) {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", e => {
      const id = link.getAttribute("href").slice(1);
      if (VIEW_IDS.includes(id)) {
        e.preventDefault();
        setView(id);
      }
    });
  });

  window.addEventListener("hashchange", () => setView(getViewFromHash(), false));

  // Nav gains a touch more opacity once the user scrolls down
  window.addEventListener("scroll", () => {
    if (!topNav) return;
    topNav.classList.toggle("is-scrolled", window.scrollY > 40);
  }, { passive: true });

  // Initial view from the hash (so deep links / redirects land correctly)
  setView(getViewFromHash(), false);
}

// ── Portfolio (rendered from PROJECTS) ──
// Preview image (tile top + detail fallback); dashed placeholder when none is set.
function previewMarkup(p, cls) {
  if (p.previewImage) {
    return `<img class="${cls}" src="${p.previewImage}" alt="${p.name} preview">`;
  }
  return `<div class="${cls} is-placeholder">[ Preview Image ]</div>`;
}

function renderTiles() {
  if (!projectGrid) return;

  if (!PROJECTS.length) {
    projectGrid.innerHTML = "";
    if (projectEmpty) projectEmpty.hidden = false;
    return;
  }
  if (projectEmpty) projectEmpty.hidden = true;

  projectGrid.innerHTML = PROJECTS.map((p, i) => `
    <article class="tile" data-index="${i}">
      <div class="tile__media">${previewMarkup(p, `tile__image tile__image--${p.tileImageFit || "contain"}`)}</div>
      <div class="tile__body">
        <h3 class="tile__name">${p.name}</h3>
        <p class="tile__desc">${p.shortDescription}</p>
        <div class="tile__foot">
          <span class="tile__date">${p.dateRange}</span>
          <button class="tile__cta" type="button" data-details="${i}">Get Details <span aria-hidden="true">→</span></button>
        </div>
      </div>
    </article>
  `).join("");

  projectGrid.querySelectorAll("[data-details]").forEach(btn => {
    const i = Number(btn.dataset.details);
    btn.addEventListener("click", () => location.assign('/projects/' + PROJECTS[i].slug));
  });
}

const DEFAULT_CAMERA = {
  orbit: "16deg 80deg 84%",
  target: "0.136m 0.0044m 0.097m",
  fieldOfView: "22deg",
};

// Resolve the camera framing for a project, allowing a per-project `camera` override
// (e.g. target: "auto" to center on the model's own bounding box) while leaving the
// shared DEFAULT_CAMERA framing untouched for every other tile.
function resolveCamera(p) {
  return {
    orbit: (p.camera && p.camera.orbit) || DEFAULT_CAMERA.orbit,
    target: (p.camera && p.camera.target) || DEFAULT_CAMERA.target,
    fieldOfView: (p.camera && p.camera.fieldOfView) || DEFAULT_CAMERA.fieldOfView,
  };
}

// Right column of the detail: framed 3D viewer (with fullscreen + reset), or the preview image.
function detailVisualMarkup(p) {
  if (p.model3D) {
    const cam = resolveCamera(p);
    const modelBadge = p.modelNote ? `<span class="pcb-viewer__badge">${p.modelNote.badge}</span>` : "";
    const modelNote = p.modelNote ? `<p class="pcb-viewer__note">${p.modelNote.text}</p>` : "";
    return `
      <div class="pcb-viewer-shell" id="pcb-viewer-shell">
        <model-viewer id="pcb-viewer" class="pcb-viewer" src="${p.model3D}" alt="3D model of ${p.name}"
          camera-controls touch-action="pan-y" interaction-prompt="auto" tone-mapping="aces"
          environment-image="neutral" exposure="1.0" shadow-intensity="0.38"
          camera-orbit="${cam.orbit}" camera-target="${cam.target}"
          data-cam-orbit="${cam.orbit}" data-cam-target="${cam.target}" data-cam-fov="${cam.fieldOfView}"
          field-of-view="${cam.fieldOfView}" loading="lazy">
          <div class="pcb-viewer__loading" slot="poster">
            <div class="pcb-viewer__spinner" aria-hidden="true"></div>
            <span>Loading 3D PCB</span>
          </div>
        </model-viewer>
        ${modelBadge}
        <button class="pcb-viewer__fullscreen" type="button" aria-label="Toggle fullscreen" data-fullscreen>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
            <path d="M8 3H3v5M16 3h5v5M8 21H3v-5M21 16v5h-5"/>
          </svg>
        </button>
      </div>
      <button class="pcb-viewer__reset" type="button" data-reset>Reset View</button>
      <p class="pcb-viewer__hint">Drag to rotate, scroll to zoom, and pan with touch or right-click.</p>
      ${modelNote}
    `;
  }
  // A project may supply a dedicated detail image (distinct from its tile preview),
  // and optionally a second image rendered below it (e.g. an internal/wiring view).
  if (p.detailImage) {
    const primary = `<img class="detail-visual" src="${p.detailImage}" alt="${p.name}">`;
    const secondary = p.detailImage2
      ? `<img class="detail-visual detail-visual--secondary" src="${p.detailImage2}" alt="${p.name} — additional view">`
      : "";
    return primary + secondary;
  }
  return previewMarkup(p, "detail-visual");
}

function openDetail(i) {
  const p = PROJECTS[i];
  if (!p || !projectDetailView) return;

  const eyebrow = p.eyebrow ? `<p class="detail-eyebrow">${p.eyebrow}</p>` : "";
  const chips = (p.chips && p.chips.length)
    ? `<div class="detail-chips">${p.chips.map(c => `<span class="chip">${c}</span>`).join("")}</div>`
    : "";
  const paragraphs = (p.paragraphs || []).map(t => `<p class="detail-lede">${t}</p>`).join("");
  const decisions = (p.keyDecisions && p.keyDecisions.length)
    ? `<div class="detail-decisions">
         <p class="detail-decisions__head">${p.keyDecisionsHeading || "Key design decisions"}</p>
         <ul>${p.keyDecisions.map(d => `<li>${d}</li>`).join("")}</ul>
       </div>`
    : "";
  const projectLinkHtml = (p.projectLink)
    ? `<div class="detail-project-link"><a href="${p.projectLink.url}" target="_blank" rel="noopener noreferrer">${p.projectLink.text}</a></div>`
    : "";
  // Collapsed-by-default revision notes, rendered directly beneath the visual.
  const revisionNotes = (p.revisionNotes && p.revisionNotes.groups && p.revisionNotes.groups.length)
    ? `<details class="revision-notes">
         <summary>${p.revisionNotes.title}</summary>
         ${p.revisionNotes.groups.map(g => `
           <div class="revision-notes__group">
             <h4 class="revision-notes__head">${g.heading}</h4>
             <ul>${g.items.map(item => `<li>${item}</li>`).join("")}</ul>
           </div>`).join("")}
       </details>`
    : "";

  projectDetailView.innerHTML = `
    <button class="detail-back" type="button" data-back>← Back to projects</button>
    <h3 class="detail-title">${p.name}</h3>
    <div class="detail-grid">
      <div class="detail-info-col">
        ${eyebrow}
        ${chips}
        ${paragraphs}
        ${decisions}
      </div>
      <div class="detail-visual-col">${detailVisualMarkup(p)}${revisionNotes}${projectLinkHtml}</div>
    </div>
  `;

  projectDetailView.querySelector("[data-back]").addEventListener("click", closeDetail);
  wireViewer();

  if (projectGrid) projectGrid.hidden = true;
  projectDetailView.hidden = false;
  void projectDetailView.offsetWidth;
  projectDetailView.classList.add("is-active");
  window.scrollTo(0, 0);
}

// Wire the 3D viewer controls for the currently-rendered detail view
function wireViewer() {
  const viewer = projectDetailView.querySelector("#pcb-viewer");
  const shell = projectDetailView.querySelector("#pcb-viewer-shell");
  if (!viewer || !shell) return;

  const markLoaded = () => shell.classList.add("is-loaded");
  if (viewer.loaded) markLoaded();
  else viewer.addEventListener("load", markLoaded, { once: true });

  const fsBtn = projectDetailView.querySelector("[data-fullscreen]");
  if (fsBtn) {
    fsBtn.addEventListener("click", () => {
      if (document.fullscreenElement === shell) document.exitFullscreen();
      else shell.requestFullscreen?.();
    });
  }

  const resetBtn = projectDetailView.querySelector("[data-reset]");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      viewer.setAttribute("camera-orbit", viewer.dataset.camOrbit || DEFAULT_CAMERA.orbit);
      viewer.setAttribute("camera-target", viewer.dataset.camTarget || DEFAULT_CAMERA.target);
      viewer.setAttribute("field-of-view", viewer.dataset.camFov || DEFAULT_CAMERA.fieldOfView);
      viewer.jumpCameraToGoal?.();
    });
  }
}

function closeDetail() {
  if (!projectDetailView) return;
  projectDetailView.classList.remove("is-active");
  projectDetailView.hidden = true;
  projectDetailView.innerHTML = "";
  if (projectGrid) projectGrid.hidden = false;
  window.scrollTo(0, 0);
}

renderTiles();

// ── Contact form (mailto baseline) ──
const contactForm = document.getElementById("contact-form");
const formSuccess = document.getElementById("form-success");

if (contactForm && formSuccess) {
  contactForm.addEventListener("submit", e => {
    e.preventDefault();
    const name = contactForm.elements.name.value.trim();
    const email = contactForm.elements.email.value.trim();
    const message = contactForm.elements.message.value.trim();
    if (!name || !email || !message) return;

    // ↓ Recipient set by CONTACT_EMAIL at the top of this file
    const subject = encodeURIComponent(`Message from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

    formSuccess.hidden = false;
    contactForm.reset();
  });
}

// ── Home: recent-projects timeline ──
// Reuses the same PROJECTS array the portfolio grid renders from, so entries
// here stay in sync automatically. The array is ordered newest-first.
const aboutTimeline = document.getElementById("about-timeline");
const TIMELINE_LIMIT = 4;

// The tile descriptions are multi-sentence; the timeline shows only the first.
// A period only counts as a sentence break when followed by whitespace + a
// capital letter (or end of string), so decimals like "3.5mm" don't split it.
function firstSentence(text) {
  const s = String(text).trim();
  const match = s.match(/^[\s\S]*?[.!?](?=\s+[A-Z]|\s*$)/);
  return (match ? match[0] : s).trim();
}

function renderTimeline() {
  if (!aboutTimeline) return;

  aboutTimeline.innerHTML = PROJECTS.slice(0, TIMELINE_LIMIT).map(p => `
    <li class="timeline__item">
      <h3 class="timeline__title">${p.name}</h3>
      <p class="timeline__desc">${firstSentence(p.shortDescription)}</p>
      <p class="timeline__date">${p.dateRange}</p>
    </li>
  `).join("");
}

renderTimeline();

// ── Scroll reveal ──
// Fades [data-reveal] elements up as they enter the viewport. Users who prefer
// reduced motion (or browsers without IntersectionObserver) just get them shown.
const revealTargets = document.querySelectorAll("[data-reveal]");

if (revealTargets.length) {
  // Opt in to the hidden starting state only now that JS is confirmed running,
  // so a JS failure can never leave the section permanently invisible.
  document.documentElement.classList.add("js-reveal");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach(el => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        // Toggle in both directions: fade in on enter, fade out on exit.
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });

    revealTargets.forEach(el => revealObserver.observe(el));
  }
}
