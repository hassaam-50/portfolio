import { initAmbientCanvas, initMiniCubeDash } from "./arcade.js";

function initTypingEffect() {
  const el = document.getElementById("type-target");
  if (!el) return;

  const phrases = [
    "clean code & bold GFX",
    "2D games & web apps",
    "vibe-coded prototypes",
    "high-contrast visuals",
  ];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    el.textContent = phrases[0];
    return;
  }

  let phraseIdx = 0;
  let charIdx = phrases[0].length;
  let deleting = true;

  function tick() {
    const current = phrases[phraseIdx];
    if (deleting) {
      charIdx -= 1;
      el.textContent = current.slice(0, charIdx);
      if (charIdx <= 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        setTimeout(tick, 320);
        return;
      }
      setTimeout(tick, 38);
    } else {
      charIdx += 1;
      el.textContent = current.slice(0, charIdx);
      if (charIdx >= current.length) {
        deleting = true;
        setTimeout(tick, 1900);
        return;
      }
      setTimeout(tick, 62);
    }
  }

  setTimeout(tick, 1800);
}

function initTerminalTabs() {
  const tabs = document.querySelectorAll(".term-tab");
  const panes = document.querySelectorAll(".code-pane");
  if (!tabs.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = `tab-${tab.dataset.tab}`;
      tabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      panes.forEach((p) => p.classList.remove("active"));

      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      document.getElementById(targetId)?.classList.add("active");
    });
  });
}

function initSpotlightAndCursor() {
  const glow = document.getElementById("cursor-glow");
  const cards = document.querySelectorAll(".spotlight-card");

  window.addEventListener("pointermove", (e) => {
    if (glow) {
      glow.style.opacity = "1";
      glow.style.left = `${e.clientX}px`;
      glow.style.top = `${e.clientY}px`;
    }

    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  }, { passive: true });
}

function initRevealAndScroll() {
  const progressBar = document.getElementById("scroll-progress");
  const header = document.getElementById("site-header");
  const revealEls = document.querySelectorAll(".reveal");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => observer.observe(el));

  function onScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (progressBar) progressBar.style.width = `${pct}%`;
    if (header) header.classList.toggle("scrolled", scrollTop > 20);

    let currentId = "";
    sections.forEach((sec) => {
      if (scrollTop >= sec.offsetTop - 140) {
        currentId = sec.id;
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

function initMobileMenu() {
  const toggle = document.getElementById("mobile-toggle");
  const drawer = document.getElementById("mobile-drawer");
  if (!toggle || !drawer) return;

  function closeDrawer() {
    toggle.setAttribute("aria-expanded", "false");
    drawer.hidden = true;
  }

  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    drawer.hidden = expanded;
  });

  drawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeDrawer);
  });
}

let toastTimer;
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 2600);
}

async function copyDiscordUsername() {
  const handle = "7spiritt";
  const badge = document.getElementById("discord-copy-badge");
  try {
    await navigator.clipboard.writeText(handle);
    if (badge) badge.textContent = "Copied!";
    showToast(`Copied Discord username "${handle}" to clipboard`);
    setTimeout(() => {
      if (badge) badge.textContent = "Copy";
    }, 2200);
  } catch {
    showToast(`Discord username: ${handle}`);
  }
}

function initCommandPalette() {
  const modal = document.getElementById("cmd-modal");
  const trigger = document.getElementById("cmd-trigger");
  const backdrop = document.getElementById("cmd-backdrop");
  const closeBtn = document.getElementById("cmd-close");
  const input = document.getElementById("cmd-input");
  const items = document.querySelectorAll(".cmd-item");
  if (!modal || !input) return;

  function openModal() {
    modal.hidden = false;
    input.value = "";
    items.forEach((item) => {
      item.style.display = "flex";
    });
    setTimeout(() => input.focus(), 20);
  }

  function closeModal() {
    modal.hidden = true;
  }

  trigger?.addEventListener("click", openModal);
  backdrop?.addEventListener("click", closeModal);
  closeBtn?.addEventListener("click", closeModal);

  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (modal.hidden) openModal();
      else closeModal();
    } else if (e.key === "Escape" && !modal.hidden) {
      closeModal();
    }
  });

  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    items.forEach((item) => {
      const text = item.textContent.toLowerCase();
      item.style.display = text.includes(q) ? "flex" : "none";
    });
  });

  items.forEach((item) => {
    item.addEventListener("click", () => {
      const action = item.dataset.action;
      closeModal();
      if (action === "scroll") {
        document.querySelector(item.dataset.target)?.scrollIntoView({ behavior: "smooth" });
      } else if (action === "copy-discord") {
        copyDiscordUsername();
      } else if (action === "url" && item.dataset.url) {
        window.open(item.dataset.url, "_blank", "noopener,noreferrer");
      }
    });
  });
}

function initMagneticButtons() {
  if (window.matchMedia("(pointer: coarse)").matches) return;
  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.16;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.16;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });
    btn.addEventListener("pointerleave", () => {
      btn.style.transform = "";
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initAmbientCanvas("bg-canvas");
  initMiniCubeDash({
    canvasId: "arcade-canvas",
    overlayId: "arcade-overlay",
    startBtnId: "arcade-start-btn",
    toggleBtnId: "arcade-toggle-btn",
    scoreId: "arcade-score",
    bestId: "arcade-best",
  });

  initTypingEffect();
  initTerminalTabs();
  initSpotlightAndCursor();
  initRevealAndScroll();
  initMobileMenu();
  initCommandPalette();
  initMagneticButtons();

  document.getElementById("copy-discord-btn")?.addEventListener("click", copyDiscordUsername);
});
