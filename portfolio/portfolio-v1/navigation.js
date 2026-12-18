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

let lastScrollInput = -Infinity;
let lastWheelInput = -Infinity;
const scrollSettleDelay = 160;

function timeUntilScrollSettles() {
  return scrollSettleDelay - (performance.now() - Math.max(lastScrollInput, lastWheelInput));
}

window.addEventListener("scroll", () => {
  lastScrollInput = performance.now();
  scheduleUpdate();
}, { passive: true });
window.addEventListener("resize", scheduleUpdate);
window.addEventListener("pageshow", scheduleUpdate);
new ResizeObserver(() => {
  document.documentElement.style.setProperty("--scroll-header-height", `${header.offsetHeight}px`);
  scheduleUpdate();
}).observe(header);
updateNavigation();

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let scrollFrame;

function cancelSectionScroll() {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = undefined;
}

// Let the browser handle touchpad momentum and mouse-wheel scrolling.
window.addEventListener("wheel", () => {
  lastWheelInput = performance.now();
  cancelSectionScroll();
}, { passive: true });

for (const event of ["pointerdown", "touchstart", "resize", "popstate", "hashchange"]) {
  window.addEventListener(event, cancelSectionScroll, { passive: true });
}
window.addEventListener("keydown", (event) => {
  if (["Tab", "Escape", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) {
    cancelSectionScroll();
  }
});
reducedMotion.addEventListener("change", cancelSectionScroll);

for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.addEventListener("click", (event) => {
    if (event.defaultPrevented || reducedMotion.matches || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    const start = window.scrollY;
    function destination() {
      const maxScroll = document.scrollingElement.scrollHeight - document.documentElement.clientHeight;
      return Math.min(maxScroll, Math.max(0,
        window.scrollY + target.getBoundingClientRect().top - header.offsetHeight
      ));
    }
    const distance = destination() - start;
    event.preventDefault();
    cancelSectionScroll();
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
    target.focus({ preventScroll: true });

    if (Math.abs(distance) < 1) return;

    const duration = Math.min(820, 230 + Math.sqrt(Math.abs(distance)) * 10);
    const startedAt = performance.now();

    function scrollStep(now) {
      const progress = Math.min(1, Math.max(0, (now - startedAt) / duration));
      const eased = 1 - (1 - progress) ** 3;
      window.scrollTo({ top: start + (destination() - start) * eased, behavior: "instant" });
      scrollFrame = progress < 1 ? requestAnimationFrame(scrollStep) : undefined;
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

const skillTicker = document.querySelector(".skill-ticker");
const tickerTrack = skillTicker.querySelector(".skill-ticker-track");
const tickerBelt = skillTicker.querySelector(".skill-ticker-belt");
const tickerList = skillTicker.querySelector(".skill-ticker-list");
const tickerCopy = tickerList.cloneNode(true);
tickerCopy.setAttribute("aria-hidden", "true");
skillTicker.classList.add("is-running");

let tickerWidth = 0;
let tickerOffset = 0;
let tickerFrame;
let tickerTime;
let tickerVisible = false;
let tickerHovered = false;
let tickerSpeed = -.045;
let flingSpeed = 0;
let tickerDrag;

function moveTicker(distance) {
  if (!tickerWidth) return;
  tickerOffset = (((tickerOffset + distance) % tickerWidth) + tickerWidth) % tickerWidth;
  tickerBelt.style.setProperty("--ticker-offset", `${tickerOffset - tickerWidth}px`);
}

function animateTicker(now) {
  const elapsed = Math.min(32, now - (tickerTime ?? now));
  tickerTime = now;
  if (!tickerDrag) {
    const targetSpeed = timeUntilScrollSettles() > 0 ? 0 : tickerHovered ? -.014 : -.045;
    tickerSpeed += (targetSpeed - tickerSpeed) * (1 - Math.exp(-elapsed / 150));
    moveTicker((tickerSpeed + flingSpeed) * elapsed);
    flingSpeed *= Math.exp(-elapsed / 410);
  }
  tickerFrame = requestAnimationFrame(animateTicker);
}

function updateTickerAnimation() {
  cancelAnimationFrame(tickerFrame);
  tickerTime = undefined;
  if (tickerVisible && !reducedMotion.matches) {
    tickerFrame = requestAnimationFrame(animateTicker);
  } else {
    flingSpeed = 0;
    tickerDrag = undefined;
  }
}

const tickerResize = new ResizeObserver(() => {
  tickerWidth = tickerList.getBoundingClientRect().width;
  if (!tickerWidth) return;
  const copiesNeeded = Math.ceil(tickerTrack.clientWidth / tickerWidth);
  while (tickerBelt.childElementCount <= copiesNeeded) {
    tickerBelt.append(tickerCopy.cloneNode(true));
  }
  while (tickerBelt.childElementCount > copiesNeeded + 1) {
    tickerBelt.lastElementChild.remove();
  }
  moveTicker(0);
});
tickerResize.observe(tickerList);
tickerResize.observe(tickerTrack);

new IntersectionObserver(([entry]) => {
  tickerVisible = entry.isIntersecting;
  updateTickerAnimation();
}).observe(tickerTrack);
reducedMotion.addEventListener("change", updateTickerAnimation);

tickerTrack.addEventListener("pointerenter", (event) => {
  tickerHovered = event.pointerType === "mouse";
});
tickerTrack.addEventListener("pointerleave", () => { tickerHovered = false; });
tickerTrack.addEventListener("pointerdown", (event) => {
  if (reducedMotion.matches || event.button !== 0 || !event.isPrimary) return;
  tickerTrack.setPointerCapture(event.pointerId);
  tickerDrag = {
    id: event.pointerId, x: event.clientX, y: event.clientY,
    time: event.timeStamp, speed: 0, moving: event.pointerType === "mouse",
  };
  flingSpeed = 0;
});
tickerTrack.addEventListener("pointermove", (event) => {
  if (event.pointerId !== tickerDrag?.id) return;
  const distance = event.clientX - tickerDrag.x;
  if (!tickerDrag.moving) {
    if (Math.abs(distance) < Math.max(6, Math.abs(event.clientY - tickerDrag.y))) return;
    tickerDrag.moving = true;
  }
  const speed = distance / Math.max(8, event.timeStamp - tickerDrag.time);
  tickerDrag.speed += (speed - tickerDrag.speed) * .7;
  tickerDrag.x = event.clientX;
  tickerDrag.time = event.timeStamp;
  moveTicker(distance);
});
tickerTrack.addEventListener("lostpointercapture", (event) => {
  if (event.pointerId === tickerDrag?.id) tickerDrag = undefined;
});
tickerTrack.addEventListener("pointerup", (event) => {
  if (event.pointerId !== tickerDrag?.id) return;
  if (event.timeStamp - tickerDrag.time < 100) {
    const releaseSpeed = tickerDrag.speed;
    flingSpeed = Math.max(-1.4, Math.min(1.4, releaseSpeed));
  }
  tickerDrag = undefined;
});

if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const revealStarts = new WeakMap();
  const revealObserver = new IntersectionObserver((entries) => {
    const now = performance.now();
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      if (!target.classList.contains("is-awaiting-reveal")) continue;
      const section = target.closest("#work, #skills, #approach, #contact");
      if (section) {
        const startedAt = revealStarts.get(section) ?? now;
        revealStarts.set(section, startedAt);
        target.style.setProperty("--reveal-elapsed", `${now - startedAt}ms`);
      }
      target.classList.replace("is-awaiting-reveal", "is-revealed");
      revealObserver.unobserve(target);
    }
  }, { rootMargin: "0px 0px 8% 0px" });

  const revealBlocks = document.querySelectorAll(
    "#work-title, #skills-title, #approach-title, #contact-title, .project-card, .skill, .education, .skill-ticker, .approach-card, " +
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
  let closeTimer;

  function previewSkill(event) {
    if (event.pointerType !== "mouse" || skill.open ||
        timeUntilScrollSettles() > 0) return;
    previewing = true;
    skill.open = true;
  }

  skill.addEventListener("pointerenter", (event) => {
    clearTimeout(closeTimer);
    previewSkill(event);
  });
  skill.addEventListener("pointermove", (event) => {
    if (event.movementX || event.movementY) previewSkill(event);
  });

  skill.querySelector("summary").addEventListener("click", (event) => {
    if (!previewing) return;
    previewing = false;
    clearTimeout(closeTimer);
    event.preventDefault();
  });

  function closePreview() {
    if (!previewing) return;
    const remaining = timeUntilScrollSettles();
    if (remaining > 0) {
      closeTimer = setTimeout(closePreview, remaining);
      return;
    }
    previewing = false;
    skill.open = false;
  }

  skill.addEventListener("pointerleave", () => {
    clearTimeout(closeTimer);
    closeTimer = setTimeout(closePreview, 100);
  });
}
