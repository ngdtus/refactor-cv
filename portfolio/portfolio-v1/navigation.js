const header = document.querySelector(".site-header");
const navigation = Array.from(header.querySelectorAll('nav a[href^="#"]'), (link) => ({
  link,
  section: document.getElementById(link.hash.slice(1)),
}));
const contact = navigation.at(-1);
let activeItem;
let framePending = false;

function updateNavigation() {
  framePending = false;
  const viewportHeight = document.documentElement.clientHeight;
  const headerBottom = header.getBoundingClientRect().bottom;
  const readingPosition = headerBottom + (viewportHeight - headerBottom) * 0.3;
  const pageHeight = document.scrollingElement.scrollHeight;
  const atPageEnd = pageHeight > viewportHeight &&
    pageHeight - window.scrollY - viewportHeight <= 1;
  const nextItem = atPageEnd ? contact : navigation.findLast(({ section }) =>
    section.getBoundingClientRect().top <= readingPosition
  );

  if (nextItem === activeItem) return;
  activeItem?.link.removeAttribute("aria-current");
  nextItem?.link.setAttribute("aria-current", "location");
  activeItem = nextItem;
}

function scheduleUpdate() {
  if (framePending) return;
  framePending = true;
  requestAnimationFrame(updateNavigation);
}

window.addEventListener("scroll", scheduleUpdate, { passive: true });
window.addEventListener("resize", scheduleUpdate);
window.addEventListener("pageshow", scheduleUpdate);
updateNavigation();

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let scrollFrame;
let wheelFrame;
let wheelPosition;
let wheelSmoothedTarget;
let wheelTarget;
let wheelTime;

function cancelSectionScroll() {
  cancelAnimationFrame(scrollFrame);
}

function cancelSmoothScroll() {
  cancelSectionScroll();
  cancelAnimationFrame(wheelFrame);
  wheelFrame = undefined;
}

function animateWheel(now) {
  const step = Math.max(0, now - wheelTime) / 150;
  const decay = Math.exp(-step);
  // Smooth the input and the scroll position so each wheel impulse ramps in and out.
  wheelPosition = wheelTarget + decay *
    (wheelPosition - wheelTarget + step * (wheelSmoothedTarget - wheelTarget));
  wheelSmoothedTarget = wheelTarget + decay * (wheelSmoothedTarget - wheelTarget);
  wheelTime = now;

  const finished = Math.abs(wheelTarget - wheelPosition) < 0.25 &&
    Math.abs(wheelTarget - wheelSmoothedTarget) < 0.25;
  if (finished) wheelPosition = wheelTarget;
  window.scrollTo({ top: wheelPosition, behavior: "instant" });
  wheelFrame = finished ? undefined : requestAnimationFrame(animateWheel);
}

window.addEventListener("wheel", (event) => {
  const deltaMode = event.deltaMode;
  if (reducedMotion.matches || !event.cancelable || event.defaultPrevented ||
      event.ctrlKey || event.metaKey || event.shiftKey ||
      Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
    cancelSmoothScroll();
    return;
  }

  const viewport = document.documentElement;
  const maxScroll = document.scrollingElement.scrollHeight - viewport.clientHeight;
  if (maxScroll <= 0) return;

  event.preventDefault();
  cancelSectionScroll();
  if (wheelFrame === undefined) {
    wheelPosition = wheelSmoothedTarget = wheelTarget = window.scrollY;
    wheelTime = performance.now();
    wheelFrame = requestAnimationFrame(animateWheel);
  }

  const unit = deltaMode === WheelEvent.DOM_DELTA_LINE ?
    parseFloat(getComputedStyle(viewport).lineHeight) :
    deltaMode === WheelEvent.DOM_DELTA_PAGE ? viewport.clientHeight : 1;
  wheelTarget = Math.min(maxScroll, Math.max(0, wheelTarget + event.deltaY * unit));
}, { passive: false });

for (const event of ["pointerdown", "touchstart", "keydown", "popstate"]) {
  window.addEventListener(event, cancelSmoothScroll, { passive: true });
}
reducedMotion.addEventListener("change", cancelSmoothScroll);

for (const link of document.querySelectorAll('.site-header a[href^="#"], .back-top')) {
  link.addEventListener("click", (event) => {
    if (event.defaultPrevented || reducedMotion.matches || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const target = document.getElementById(link.hash.slice(1));
    const start = window.scrollY;
    const maxScroll = document.scrollingElement.scrollHeight - document.documentElement.clientHeight;
    const end = Math.min(maxScroll, Math.max(0,
      start + target.getBoundingClientRect().top - header.offsetHeight
    ));
    const distance = end - start;
    if (Math.abs(distance) < 1) return;

    event.preventDefault();
    cancelSmoothScroll();
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
    target.focus({ preventScroll: true });

    const duration = Math.min(750, Math.max(350, Math.abs(distance) * 0.48));
    let startedAt;

    function scrollStep(now) {
      startedAt ??= now;
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = progress ** 3 * (10 - 15 * progress + 6 * progress ** 2);
      window.scrollTo({ top: start + distance * eased, behavior: "instant" });
      if (progress < 1) scrollFrame = requestAnimationFrame(scrollStep);
    }

    scrollFrame = requestAnimationFrame(scrollStep);
  });
}

const hanoiTime = document.getElementById("hanoi-time");
const hanoiClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Ho_Chi_Minh",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

function updateHanoiTime() {
  const time = hanoiClock.format();
  hanoiTime.dateTime = time + "+07:00";
  hanoiTime.textContent = time;
}

updateHanoiTime();
setInterval(updateHanoiTime, 1000);

if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const revealStarts = new WeakMap();
  const revealObserver = new IntersectionObserver((entries) => {
    const now = performance.now();
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      if (!target.classList.contains("is-awaiting-reveal")) continue;
      const section = target.closest(".work, .skills, .contact-panel");
      if (section) {
        const startedAt = revealStarts.get(section) ?? now;
        revealStarts.set(section, startedAt);
        target.style.setProperty("--reveal-elapsed", `${now - startedAt}ms`);
      }
      target.classList.replace("is-awaiting-reveal", "is-revealed");
      revealObserver.unobserve(target);
    }
  });

  const revealBlocks = document.querySelectorAll(
    ".section h2, .project-card, .skill, .education, " +
    ".contact-details, .contact-links li, .contact-footer > *"
  );
  for (const block of revealBlocks) {
    block.classList.add("is-awaiting-reveal");
    revealObserver.observe(block);
  }

  document.addEventListener("focusin", (event) => {
    const block = event.target.closest(".is-awaiting-reveal, .is-revealed");
    if (!block) return;
    block.classList.remove("is-awaiting-reveal", "is-revealed");
    revealObserver.unobserve(block);
  });

  reducedMotion.addEventListener("change", () => {
    if (!reducedMotion.matches) return;
    revealObserver.disconnect();
    for (const block of revealBlocks) {
      block.classList.remove("is-awaiting-reveal", "is-revealed");
    }
  });
}

for (const skill of document.querySelectorAll(".skill")) {
  let previewing = false;

  skill.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse" || skill.open) return;
    previewing = true;
    skill.open = true;
  });

  skill.addEventListener("pointerleave", () => {
    if (!previewing) return;
    previewing = false;
    skill.open = false;
  });
}
