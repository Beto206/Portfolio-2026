'use strict';



// theme toggle — runs before anything else to prevent flash of wrong theme
(function () {
  const saved = localStorage.getItem("theme") ?? "dark";
  document.documentElement.dataset.theme = saved;
})();



// terminal boot sequence
(function () {
  const screen = document.getElementById("boot-screen");
  if (!screen) return;

  const p1 = document.getElementById("boot-p1");
  const p2 = document.getElementById("boot-p2");
  const p3 = document.getElementById("boot-p3");

  function dismiss() {
    screen.classList.add("fade-out");
    setTimeout(() => screen.remove(), 600);
  }

  screen.addEventListener("click", dismiss, { once: true });
  document.addEventListener("keydown", dismiss, { once: true });

  // type text into an element character by character
  function type(el, text, speed, cb) {
    el.classList.add("visible", "typing");
    let i = 0;
    (function next() {
      if (i < text.length) {
        el.textContent += text[i++];
        setTimeout(next, speed);
      } else {
        el.classList.remove("typing");
        if (cb) cb();
      }
    })();
  }

  // animate the loading bar on line 2 after text is typed
  function animateBar(el, prefix, cb) {
    const BLOCK = "█";
    const TOTAL = 10;
    let step = 0;
    el.classList.add("typing");
    (function next() {
      if (step <= TOTAL) {
        const filled = BLOCK.repeat(step);
        const empty  = "\u00a0".repeat(TOTAL - step); // non-breaking spaces keep width stable
        el.textContent = prefix + "[" + filled + empty + "] " + (step * 10) + "%";
        step++;
        setTimeout(next, 38);
      } else {
        el.classList.remove("typing");
        if (cb) cb();
      }
    })();
  }

  // run sequence after a short initial pause
  setTimeout(() => {
    type(p1, "> Initializing Alberto Mendoza...", 20, () => {
      setTimeout(() => {
        const line2prefix = "> Loading projects... ";
        type(p2, line2prefix, 18, () => {
          animateBar(p2, line2prefix, () => {
            setTimeout(() => {
              type(p3, "> Ready.", 20, () => {
                setTimeout(dismiss, 420);
              });
            }, 120);
          });
        });
      }, 130);
    });
  }, 250);
})();



// element toggle function
const elementToggleFunc = function (elem) { elem.classList.toggle("active"); }



// sidebar variables
const sidebar = document.querySelector("[data-sidebar]");
const sidebarBtn = document.querySelector("[data-sidebar-btn]");

// sidebar toggle functionality for mobile
sidebarBtn.addEventListener("click", function () { elementToggleFunc(sidebar); });



// testimonials variables
const testimonialsItem = document.querySelectorAll("[data-testimonials-item]");
const modalContainer = document.querySelector("[data-modal-container]");
const modalCloseBtn = document.querySelector("[data-modal-close-btn]");
const overlay = document.querySelector("[data-overlay]");

// modal variable
const modalImg = document.querySelector("[data-modal-img]");
const modalTitle = document.querySelector("[data-modal-title]");
const modalText = document.querySelector("[data-modal-text]");

// modal toggle function
const testimonialsModalFunc = function () {
  modalContainer.classList.toggle("active");
  overlay.classList.toggle("active");
}

// add click event to all modal items
testimonialsItem.forEach((item) => {
  item.addEventListener("click", function () {
    modalImg.src = this.querySelector("[data-testimonials-avatar]").src;
    modalImg.alt = this.querySelector("[data-testimonials-avatar]").alt;
    modalTitle.innerHTML = this.querySelector("[data-testimonials-title]").innerHTML;
    modalText.innerHTML = this.querySelector("[data-testimonials-text]").innerHTML;
    testimonialsModalFunc();
  });
});

// add click event to modal close button
modalCloseBtn.addEventListener("click", testimonialsModalFunc);
overlay.addEventListener("click", testimonialsModalFunc);

const projList = document.querySelector(".project-list");
const projModal = document.querySelector("[data-project-modal-container]");
const projOverlay = document.querySelector("[data-project-overlay]");
const projClose = document.querySelector("[data-project-modal-close]");
const projTitle = document.querySelector("[data-project-modal-title]");
const projDesc = document.querySelector("[data-project-modal-desc]");
const projLinksContainer = document.querySelector("[data-project-modal-links]");

function toggleProjModal(forceOpen) {
  if (!projModal || !projOverlay) return;
  const open = typeof forceOpen === "boolean" ? forceOpen : !projModal.classList.contains("active");
  projModal.classList.toggle("active", open);
  projOverlay.classList.toggle("active", open);
}

function buildLinkButton(label, url) {
  const a = document.createElement("a");
  a.className = "form-btn";
  a.target = "_blank";
  a.rel = "noopener";
  a.href = url;
  a.textContent = label;
  return a;
}

function renderLinksFromDataset(card) {
  const links = [];
  // up to three explicit links
  for (let i = 1; i <= 3; i++) {
    const label = card.dataset[`link${i}Label`];
    const url = card.dataset[`link${i}Url`];
    if (label && url) links.push({ label, url });
  }
  // fallback to legacy fields if present
  if (links.length === 0) {
    if (card.dataset.projUrl) links.push({ label: "Open Project", url: card.dataset.projUrl });
    if (card.dataset.reportUrl) links.push({ label: "Open Report", url: card.dataset.reportUrl });
  }

  if (projLinksContainer) {
    projLinksContainer.innerHTML = "";
    links.slice(0, 3).forEach(({ label, url }) => {
      projLinksContainer.appendChild(buildLinkButton(label, url));
    });
  }
}

function openProjectCard(card) {
  const title = card.dataset.projTitle || card.querySelector(".project-title")?.textContent?.trim() || "Project";
  const desc = card.dataset.projDesc || "";
  if (projTitle) projTitle.textContent = title;
  if (projDesc) projDesc.textContent = desc;
  renderLinksFromDataset(card);
  toggleProjModal(true);
}

// Event delegation — click and keyboard (Enter/Space) support
projList?.addEventListener("click", (e) => {
  const card = e.target.closest(".project-item");
  if (!card) return;
  e.preventDefault();
  openProjectCard(card);
});

projList?.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const card = e.target.closest(".project-item");
  if (!card) return;
  e.preventDefault();
  openProjectCard(card);
});

// Close modal
projClose?.addEventListener("click", () => toggleProjModal(false));
projOverlay?.addEventListener("click", () => toggleProjModal(false));


// custom select variables
const select = document.querySelector("[data-select]");
const selectItems = document.querySelectorAll("[data-select-item]");
const selectValue = document.querySelector("[data-select-value]");
const filterBtn = document.querySelectorAll("[data-filter-btn]");

select.addEventListener("click", function () { elementToggleFunc(this); });

// add event in all select items
selectItems.forEach((item) => {
  item.addEventListener("click", function () {
    const selectedValue = this.innerText.toLowerCase();
    selectValue.innerText = this.innerText;
    elementToggleFunc(select);
    filterFunc(selectedValue);
  });
});

// filter variables
const filterItems = document.querySelectorAll("[data-filter-item]");

const filterFunc = function (selectedValue) {
  // Phase 1: animate out cards that are leaving
  const toHide = [...filterItems].filter(item => {
    const cat = (item.dataset.category || "").toLowerCase();
    return item.classList.contains("active") &&
           selectedValue !== "all" &&
           selectedValue !== cat;
  });
  toHide.forEach(item => item.classList.add("card-exit"));

  // Phase 2: after exit animation completes, swap all cards and animate in
  setTimeout(() => {
    // Remove every active + exit class in one pass
    filterItems.forEach(item => {
      item.classList.remove("active", "card-exit");
      item.style.removeProperty("--card-delay");
    });

    // Re-add active with staggered delay so cards fly into their new positions
    let visibleIndex = 0;
    filterItems.forEach(item => {
      const cat = (item.dataset.category || "").toLowerCase();
      if (selectedValue === "all" || selectedValue === cat) {
        item.style.setProperty("--card-delay", (visibleIndex * 55) + "ms");
        void item.offsetWidth; // force style flush so animation restarts cleanly
        item.classList.add("active");
        visibleIndex++;
      }
    });
  }, 200); // matches cardExit duration + small buffer
}

// add event in all filter button items for large screen
let lastClickedBtn = filterBtn[0];

filterBtn.forEach((btn) => {
  btn.addEventListener("click", function () {
    const selectedValue = this.innerText.toLowerCase();
    selectValue.innerText = this.innerText;
    filterFunc(selectedValue);
    lastClickedBtn.classList.remove("active");
    this.classList.add("active");
    lastClickedBtn = this;
  });
});



// contact form variables
const form = document.querySelector("[data-form]");
const formInputs = document.querySelectorAll("[data-form-input]");
const formBtn = document.querySelector("[data-form-btn]");

// add event to all form input field
formInputs.forEach((input) => {
  input.addEventListener("input", () => {
    formBtn.toggleAttribute("disabled", !form.checkValidity());
  });
});



// page navigation variables
const navigationLinks = document.querySelectorAll("[data-nav-link]");
const pages = document.querySelectorAll("[data-page]");

// add event to all nav link
navigationLinks.forEach((link) => {
  link.addEventListener("click", function () {
    const target = this.dataset.navPage;
    if (!target) return;
    pages.forEach((p) => p.classList.toggle("active", p.dataset.page === target));
    navigationLinks.forEach((l) => l.classList.toggle("active", l.dataset.navPage === target));
    window.scrollTo(0, 0);
  });
});



// scroll-triggered entrance animations
// Only animate elements that start below the visible viewport (no flash on load)
(function () {
  const targets = document.querySelectorAll(".timeline-item, .service-item");
  const vh = window.innerHeight;

  targets.forEach((el, i) => {
    if (el.getBoundingClientRect().top > vh) {
      el.classList.add("animate-on-scroll");
      // stagger siblings within the same parent list
      el.style.transitionDelay = `${(i % 5) * 0.08}s`;
    }
  });

  const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        scrollObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".animate-on-scroll").forEach((el) => scrollObserver.observe(el));
})();



// metric count-up animation — triggers once when the strip scrolls into view
(function () {
  const metricsList = document.querySelector("[data-metrics]");
  if (!metricsList) return;

  const values = metricsList.querySelectorAll(".metric-value");

  function countUp(el) {
    const target = +el.dataset.target;
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const duration = 1400;
    const steps = 50;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      // ease-out curve: fast start, slow finish
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = step === steps ? target : Math.round(eased * target);
      el.textContent = prefix + current + suffix;
      if (step >= steps) clearInterval(timer);
    }, duration / steps);
  }

  const metricObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        values.forEach((v, i) => setTimeout(() => countUp(v), i * 150));
        metricObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  metricObserver.observe(metricsList);
})();


// scroll progress bar with knob + click-to-scroll
(function () {
  const track = document.getElementById("scroll-track");
  const bar   = document.getElementById("scroll-bar");
  const knob  = document.getElementById("scroll-knob");
  if (!track || !bar || !knob) return;

  function updateProgress() {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    const pct = total > 0 ? (window.scrollY / total * 100) : 0;
    bar.style.width  = pct + "%";
    knob.style.left  = pct + "%";
  }

  window.addEventListener("scroll", updateProgress, { passive: true });

  track.addEventListener("click", (e) => {
    const pct = e.clientX / window.innerWidth;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: pct * total, behavior: "smooth" });
  });
})();


// typewriter effect — cycles phrases under name in sidebar
(function () {
  const el = document.querySelector("[data-typewriter]");
  if (!el) return;

  const phrases = ["Builder.", "PM Thinker.", "Problem Solver.", "Operator."];
  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;
  const PAUSE_FULL = 1800;  // ms to wait when phrase is complete
  const PAUSE_EMPTY = 400;  // ms to wait before typing next phrase
  const TYPE_SPEED = 80;
  const DELETE_SPEED = 45;

  function tick() {
    const current = phrases[phraseIndex];

    if (!deleting) {
      charIndex++;
      el.textContent = current.slice(0, charIndex);
      if (charIndex === current.length) {
        deleting = true;
        setTimeout(tick, PAUSE_FULL);
        return;
      }
    } else {
      charIndex--;
      el.textContent = current.slice(0, charIndex);
      if (charIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        setTimeout(tick, PAUSE_EMPTY);
        return;
      }
    }

    setTimeout(tick, deleting ? DELETE_SPEED : TYPE_SPEED);
  }

  setTimeout(tick, 1200); // initial delay so it doesn't fire immediately on load
})();


// 3D tilt on project cards
(function () {
  function attachTilt(card) {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transition = "none";
      card.style.transform  = `perspective(600px) rotateX(${y * -14}deg) rotateY(${x * 14}deg) scale(1.03)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transition = "transform 0.5s ease";
      card.style.transform  = "";
    });
  }

  document.querySelectorAll(".project-item").forEach(attachTilt);
})();


// cursor spotlight
(function () {
  const spotlight = document.getElementById("cursor-spotlight");
  if (!spotlight) return;

  let raf;
  document.addEventListener("mousemove", (e) => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      spotlight.style.left    = e.clientX + "px";
      spotlight.style.top     = e.clientY + "px";
      spotlight.style.opacity = "1";
    });
  });

  document.addEventListener("mouseleave", () => {
    spotlight.style.opacity = "0";
  });
})();


// ─── Timeline section filter ──────────────────────────────────────────────────
(function () {
  const resumeArticle = document.querySelector("[data-page='resume']");
  if (!resumeArticle) return;

  const sections = [...resumeArticle.querySelectorAll("section.timeline[data-tl-section]")];
  if (!sections.length) return;

  // Inject filter bar before the first timeline section
  const bar = document.createElement("div");
  bar.className = "tl-filter-bar";

  const filters = [
    { label: "All",        value: "all"        },
    { label: "Education",  value: "education"  },
    { label: "Work",       value: "work"       },
    { label: "Leadership", value: "leadership" },
  ];

  filters.forEach(({ label, value }) => {
    const btn = document.createElement("button");
    btn.className = "tl-filter-btn" + (value === "all" ? " active" : "");
    btn.setAttribute("type", "button");
    btn.dataset.tlFilter = value;
    btn.textContent = label;

    btn.addEventListener("click", () => {
      bar.querySelectorAll(".tl-filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      sections.forEach(sec => {
        const show = value === "all" || sec.dataset.tlSection === value;
        sec.classList.toggle("tl-hidden", !show);
      });
    });

    bar.appendChild(btn);
  });

  sections[0].before(bar);
})();


// ─── Timeline Enhancements ────────────────────────────────────────────────────

// 1. Accordion + content injection
document.querySelectorAll(".timeline-item").forEach(item => {
  const title = item.querySelector(".timeline-item-title");
  const span  = item.querySelector("span");
  const text  = item.querySelector(".timeline-text");
  if (!title) return;

  // ── Header (always visible) ─────────────────────
  const header = document.createElement("button");
  header.className = "timeline-header";
  header.setAttribute("type", "button");
  header.setAttribute("aria-expanded", "false");

  const textWrap = document.createElement("div");
  textWrap.className = "tl-header-text";
  textWrap.appendChild(title);
  if (span) textWrap.appendChild(span);

  const chevron = document.createElement("span");
  chevron.className = "tl-chevron";
  chevron.setAttribute("aria-hidden", "true");
  chevron.innerHTML = '<ion-icon name="chevron-down-outline"></ion-icon>';

  header.appendChild(textWrap);
  header.appendChild(chevron);

  // ── "What I learned" — always visible teaser ────
  const learned = item.dataset.learned || "";
  let learnedEl = null;
  if (learned) {
    learnedEl = document.createElement("p");
    learnedEl.className = "tl-learned";
    learnedEl.textContent = learned;
  }

  // ── Collapsible body ─────────────────────────────
  // grid-template-rows: 0fr requires exactly ONE direct child with
  // overflow:hidden to collapse cleanly — that's .tl-body-inner
  const body = document.createElement("div");
  body.className = "timeline-item-body";

  const inner = document.createElement("div");
  inner.className = "tl-body-inner";

  // Order inside: degree pills (edu only) → impact chips → description → skills
  const degree = item.dataset.degree || "";
  if (degree) {
    const degreeWrap = document.createElement("div");
    degreeWrap.className = "tl-degree-wrap";
    degree.split("|").map(s => s.trim()).filter(Boolean).forEach(d => {
      const pill = document.createElement("span");
      pill.className = "tl-degree-pill";
      pill.textContent = d;
      degreeWrap.appendChild(pill);
    });
    inner.appendChild(degreeWrap);
  }

  const impacts = (item.dataset.impacts || "").split("·").map(s => s.trim()).filter(Boolean);
  if (impacts.length) {
    const chips = document.createElement("div");
    chips.className = "tl-impact-chips";
    impacts.forEach(imp => {
      const chip = document.createElement("span");
      chip.className = "tl-impact-chip";
      chip.textContent = imp;
      chips.appendChild(chip);
    });
    inner.appendChild(chips);
  }

  if (text && text.textContent.trim()) inner.appendChild(text);

  const skills = (item.dataset.skills || "").split("·").map(s => s.trim()).filter(Boolean);
  if (skills.length) {
    const skillsEl = document.createElement("div");
    skillsEl.className = "tl-skills";
    skills.forEach(skill => {
      const tag = document.createElement("span");
      tag.className = "tl-skill-tag";
      tag.textContent = skill;
      skillsEl.appendChild(tag);
    });
    inner.appendChild(skillsEl);
  }

  body.appendChild(inner);

  // ── Rebuild item ─────────────────────────────────
  item.innerHTML = "";
  item.appendChild(header);
  item.appendChild(body);
  if (learnedEl) item.appendChild(learnedEl); // quote anchors below collapse

  header.addEventListener("click", () => {
    const expanded = item.classList.toggle("expanded");
    header.setAttribute("aria-expanded", String(expanded));
  });
});

// 2. Icon node injection (after accordion rebuild)
document.querySelectorAll("section.timeline").forEach(section => {
  const heading  = section.querySelector("h3")?.textContent.toLowerCase() ?? "";
  const iconName = heading.includes("edu")
    ? "school-outline"
    : heading.includes("exp")
    ? "briefcase-outline"
    : "trophy-outline";

  section.querySelectorAll(".timeline-item").forEach(item => {
    const node = document.createElement("span");
    node.className = "tl-node";
    node.setAttribute("aria-hidden", "true");
    node.innerHTML = `<ion-icon name="${iconName}"></ion-icon>`;
    item.appendChild(node);
  });
});

// 3. Drawing line: precise height from first icon centre to last icon centre
(function () {
  function updateLineHeight(list) {
    const items = [...list.querySelectorAll(":scope > .timeline-item")];
    if (items.length < 2) return;
    const listTop  = list.getBoundingClientRect().top;
    const lastTop  = items[items.length - 1].getBoundingClientRect().top;
    const h = (lastTop - listTop) + 11; // 11 = half icon height
    list.style.setProperty("--tl-line-height", Math.max(0, h) + "px");
  }

  // Set initial heights and update whenever the list resizes (accordion open/close)
  const ro = new ResizeObserver(entries => entries.forEach(e => updateLineHeight(e.target)));
  document.querySelectorAll(".timeline-list").forEach(list => {
    updateLineHeight(list);
    ro.observe(list);
  });

  // Trigger draw animation when list scrolls into view
  const lineObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("line-drawn");
        lineObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.05 });
  document.querySelectorAll(".timeline-list").forEach(list => lineObserver.observe(list));
})();


// ── Skills Filter Bar ────────────────────────────────────────────────────────
(function () {
  const skillSection = document.querySelector("section.skill");
  if (!skillSection) return;
  const vizWrap = skillSection.querySelector(".skills-viz-wrap");
  if (!vizWrap) return;

  const bar = document.createElement("div");
  bar.className = "tl-filter-bar";

  [
    { label: "All",          value: "all" },
    { label: "Expert",       value: "expert" },
    { label: "Intermediate", value: "intermediate" },
    { label: "Foundational", value: "foundational" },
  ].forEach(({ label, value }) => {
    const btn = document.createElement("button");
    btn.className = "tl-filter-btn" + (value === "all" ? " active" : "");
    btn.textContent = label;
    btn.addEventListener("click", () => {
      bar.querySelectorAll(".tl-filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      skillSection.querySelectorAll(".skill-card").forEach(card => {
        const match = value === "all" || card.querySelector(`.badge-${value}`);
        card.style.display = match ? "" : "none";
      });
    });
    bar.appendChild(btn);
  });

  vizWrap.before(bar);
})();


// ── Skills Radar Chart ───────────────────────────────────────────────────────
(function () {
  const radar = document.getElementById("skills-radar");
  if (!radar) return;

  const ns  = "http://www.w3.org/2000/svg";
  const cx  = 160, cy = 160, maxR = 118;

  const skills = [
    { name: "Business\nStrategy",   value: 0.92 },
    { name: "AI Tools",             value: 0.90 },
    { name: "Stakeholder\nComms",   value: 0.88 },
    { name: "Product\nThinking",    value: 0.62 },
    { name: "SQL",                  value: 0.62 },
    { name: "Python",               value: 0.38 },
  ];
  const N = skills.length;

  function pt(i, r) {
    const angle = (i * 2 * Math.PI / N) - Math.PI / 2;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  }

  function polyPoints(scale) {
    return skills.map((s, i) => {
      const p = pt(i, maxR * s.value * scale);
      return `${p.x},${p.y}`;
    }).join(" ");
  }

  function mkEl(tag, attrs) {
    const el = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  }

  // Grid rings
  [0.25, 0.5, 0.75, 1].forEach(t => {
    const pts = skills.map((_, i) => { const p = pt(i, maxR * t); return `${p.x},${p.y}`; }).join(" ");
    radar.appendChild(mkEl("polygon", {
      points: pts,
      fill: "none",
      stroke: "hsla(0,0%,100%,0.07)",
      "stroke-width": "1",
    }));
  });

  // Axis lines
  skills.forEach((_, i) => {
    const p = pt(i, maxR);
    radar.appendChild(mkEl("line", {
      x1: cx, y1: cy, x2: p.x, y2: p.y,
      stroke: "hsla(0,0%,100%,0.07)",
      "stroke-width": "1",
    }));
  });

  // Data fill polygon
  const dataPoly = mkEl("polygon", {
    points: polyPoints(0),
    fill: "hsla(185,100%,55%,0.12)",
    stroke: "hsl(185,100%,55%)",
    "stroke-width": "2",
    "stroke-linejoin": "round",
  });
  radar.appendChild(dataPoly);

  // Dots on each vertex
  const dots = skills.map((s, i) => {
    const p = pt(i, maxR * s.value);
    const c = mkEl("circle", {
      cx: p.x, cy: p.y, r: "4",
      fill: "hsl(185,100%,55%)",
      opacity: "0",
    });
    radar.appendChild(c);
    return c;
  });

  // Axis labels
  skills.forEach((s, i) => {
    const p  = pt(i, maxR + 22);
    const tx = mkEl("text", {
      x: p.x, y: p.y,
      "text-anchor": "middle",
      "dominant-baseline": "middle",
      fill: "hsl(0,0%,78%)",
      "font-size": "10",
      "font-family": "Poppins, sans-serif",
    });
    const lines = s.name.split("\n");
    if (lines.length > 1) {
      lines.forEach((line, li) => {
        const ts = document.createElementNS(ns, "tspan");
        ts.setAttribute("x", p.x);
        ts.setAttribute("dy", li === 0 ? "-6" : "13");
        ts.textContent = line;
        tx.appendChild(ts);
      });
    } else {
      tx.textContent = s.name;
    }
    radar.appendChild(tx);
  });

  // Animated draw on scroll into view
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  let animStart = null;
  const DURATION = 750;

  function draw(ts) {
    if (!animStart) animStart = ts;
    const progress = Math.min((ts - animStart) / DURATION, 1);
    const e = easeOut(progress);

    dataPoly.setAttribute("points", polyPoints(e));
    dots.forEach((d, i) => {
      const p = pt(i, maxR * skills[i].value * e);
      d.setAttribute("cx", p.x);
      d.setAttribute("cy", p.y);
      d.setAttribute("opacity", String(e));
    });

    if (progress < 1) requestAnimationFrame(draw);
  }

  const radarObs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      requestAnimationFrame(draw);
      radarObs.disconnect();
    }
  }, { threshold: 0.3 });
  radarObs.observe(radar);
})();


// light / dark theme toggle
const themeToggleBtn = document.querySelector("[data-theme-toggle]");

themeToggleBtn?.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("theme", next);
});