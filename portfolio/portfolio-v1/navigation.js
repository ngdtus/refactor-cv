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
