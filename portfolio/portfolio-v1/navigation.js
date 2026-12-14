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

function cancelSectionScroll() {
  cancelAnimationFrame(scrollFrame);
}

for (const event of ["wheel", "touchstart", "keydown", "popstate"]) {
  window.addEventListener(event, cancelSectionScroll, { passive: true });
}
reducedMotion.addEventListener("change", cancelSectionScroll);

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
    cancelSectionScroll();
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
    target.focus({ preventScroll: true });

    const duration = Math.min(850, Math.max(450, Math.abs(distance) * 0.5));
    const startedAt = performance.now();

    function scrollStep(now) {
      const progress = Math.min(1, Math.max(0, (now - startedAt) / duration));
      const eased = progress * progress * (3 - 2 * progress);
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

const textObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add("text-reveal");
    textObserver.unobserve(entry.target);
  }
}, { rootMargin: "0px 0px -24px 0px" });

const textBlocks = document.querySelectorAll(
  ".profile p, .section h2, .project-details h3, .project-details p:not(.label), " +
  ".skill-list, .education, address"
);
textBlocks.forEach((block) => textObserver.observe(block));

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
