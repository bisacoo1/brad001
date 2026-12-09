// Small, dependency-free interactions for the portfolio.
document.documentElement.classList.add("js");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const bootIntro = document.querySelector("#boot-intro");
const bootSkip = document.querySelector(".boot-skip");
const bootBreach = bootIntro && bootIntro.querySelector(".boot-breach");
let bootTimer = null;
const bootTimeouts = [];

// Skip boot intro when returning from writeups page
const skipBootIntro = sessionStorage.getItem("skipBootIntro") === "true";
if (skipBootIntro) sessionStorage.removeItem("skipBootIntro");

function closeBootIntro() {
  if (!bootIntro || bootIntro.classList.contains("is-leaving")) return;
  window.clearTimeout(bootTimer);
  bootTimeouts.forEach((timeout) => window.clearTimeout(timeout));
  bootIntro.classList.add("is-leaving");
  window.setTimeout(() => bootIntro.remove(), reducedMotion ? 0 : 340);
}

function bootDelay(callback, delay) {
  const timeout = window.setTimeout(callback, delay);
  bootTimeouts.push(timeout);
  return timeout;
}

function typeBootCommand(element, delay) {
  const text = element.dataset.text || "";
  let index = 0;
  bootDelay(function typeNext() {
    element.textContent = text.slice(0, index);
    index += 1;
    if (index <= text.length) typeBootCommandNext();
  }, delay);

  function typeBootCommandNext() {
    bootDelay(function typeNextCharacter() {
      element.textContent = text.slice(0, index);
      index += 1;
      if (index <= text.length) typeBootCommandNext();
    }, 45);
  }
}

if (bootIntro) {
  if (skipBootIntro) {
    closeBootIntro();
  } else {
    bootSkip.addEventListener("click", closeBootIntro);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeBootIntro();
    }, { once: true });

    if (reducedMotion) {
      bootIntro.querySelectorAll(".boot-typed").forEach((element) => {
        element.textContent = element.dataset.text || "";
      });
      bootIntro.querySelectorAll(".boot-output").forEach((element) => {
        element.classList.add("is-visible");
      });
      closeBootIntro();
    } else {
      const typedCommands = [...bootIntro.querySelectorAll(".boot-typed")];
      const bootOutputs = [...bootIntro.querySelectorAll(".boot-output")];
      typeBootCommand(typedCommands[0], 220);
      bootDelay(() => bootOutputs[0].classList.add("is-visible"), 700);
      typeBootCommand(typedCommands[1], 1250);
      bootDelay(() => bootOutputs[1].classList.add("is-visible"), 1900);
      typeBootCommand(typedCommands[2], 2450);
      bootDelay(() => bootIntro.classList.add("is-breached"), 3350);
      bootDelay(() => bootBreach.classList.add("is-active"), 3350);
      bootDelay(() => bootBreach.classList.add("is-tracing"), 5000);
      bootDelay(() => bootBreach.classList.add("is-restoring"), 6200);
      bootDelay(() => bootBreach.classList.add("is-resolved"), 7400);
      bootTimer = window.setTimeout(closeBootIntro, 8500);
    }
  }
}
const commandElements = document.querySelectorAll(".typed-command");
const revealElements = document.querySelectorAll(".skill-card, .log-panel, .project-card, .contact-panel");
const heroName = document.querySelector("#hero-name");

if (heroName) {
  const introSeenKey = "portfolio-name-intro-seen";
  let shouldTypeName = false;
  try {
    shouldTypeName = localStorage.getItem(introSeenKey) !== "true";
    if (shouldTypeName) localStorage.setItem(introSeenKey, "true");
  } catch (error) {
    console.error("Could not save the portfolio intro state.", error);
    shouldTypeName = true;
  }

  if (shouldTypeName) {
    const fullName = heroName.textContent;
    heroName.textContent = "";
    let index = 0;
    const typeName = () => {
      heroName.textContent = fullName.slice(0, index);
      index += 1;
      if (index <= fullName.length) window.setTimeout(typeName, 85);
    };
    typeName();
  }
}

function typeCommand(element) {
  if (element.dataset.typed === "true") return;
  element.dataset.typed = "true";
  const command = element.dataset.command || element.textContent.trim();
  if (reducedMotion) {
    element.textContent = command;
    element.classList.add("is-done");
    return;
  }

  element.textContent = "";
  element.classList.add("is-typing");
  let index = 0;
  const typeNext = () => {
    element.textContent = command.slice(0, index);
    index += 1;
    if (index <= command.length) {
      window.setTimeout(typeNext, 42);
    } else {
      element.classList.remove("is-typing");
      element.classList.add("is-done");
    }
  };
  typeNext();
}

if ("IntersectionObserver" in window && !reducedMotion) {
  const commandObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        typeCommand(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.35 });
  commandElements.forEach((element) => commandObserver.observe(element));

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealElements.forEach((element) => {
    element.classList.add("reveal");
    revealObserver.observe(element);
  });
} else {
  commandElements.forEach(typeCommand);
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const sectionLinks = [...navLinks.querySelectorAll('a[href^="#"]')];
const navSections = sectionLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

let navUpdateFrame = 0;
function updateActiveNav() {
  if (navUpdateFrame) return;
  navUpdateFrame = window.requestAnimationFrame(() => {
    navUpdateFrame = 0;
    const activeLine = window.innerHeight * 0.3;
    let activeSection = navSections[0];
    navSections.forEach((section) => {
      if (section.getBoundingClientRect().top <= activeLine) activeSection = section;
    });

    sectionLinks.forEach((link) => {
      const isActive = link.hash === `#${activeSection.id}`;
      link.classList.toggle("active", isActive);
      if (isActive) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  });
}

window.addEventListener("scroll", updateActiveNav, { passive: true });
window.addEventListener("resize", updateActiveNav);
updateActiveNav();

function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  navLinks.classList.remove("is-open");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
  navLinks.classList.toggle("is-open", !isOpen);
});
navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

const terminalForm = document.querySelector("#terminal-form");
const terminalInput = document.querySelector("#terminal-input");
const terminalOutput = document.querySelector("#terminal-output");
const terminalCommands = ["help", "whoami", "ls", "clear", "contact"];

function runTerminalCommand(rawCommand) {
  const command = rawCommand.trim().toLowerCase();
  if (!command) return;
  if (command === "clear") {
    terminalOutput.replaceChildren();
    return;
  }

  const result = document.createElement("p");
  result.className = "terminal-result";
  if (command === "help") {
    result.textContent = `Available commands: ${terminalCommands.join(" · ")}`;
  } else if (command === "whoami") {
    result.textContent = "John Lloyd Ambrad — Developer · CTF Player · Lifelong Learner.";
  } else if (command === "ls") {
    result.textContent = "skills/  credentials.log  projects/  writeups/  contact";
  } else if (command === "contact") {
    result.textContent = "Reach me at johnambrad061318@gmail.com";
  } else {
    result.textContent = `Command not found: ${command}. Try "help".`;
  }
  terminalOutput.append(result);
}

terminalForm.addEventListener("submit", (event) => {
  event.preventDefault();
  runTerminalCommand(terminalInput.value);
  terminalInput.value = "";
  terminalOutput.scrollIntoView({ block: "nearest", behavior: reducedMotion ? "auto" : "smooth" });
});

const certificateDialog = document.querySelector("#certificate-dialog");
const certificateDialogTitle = document.querySelector("#certificate-dialog-title");
const certificateDialogImage = document.querySelector("#certificate-dialog-image");
const certificateDialogClose = document.querySelector(".certificate-dialog-close");
let certificateDialogTrigger = null;

document.querySelectorAll(".certificate-preview-trigger").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    certificateDialogTrigger = trigger;
    certificateDialogTitle.textContent = trigger.dataset.certificateTitle || "Certificate preview";
    certificateDialogImage.src = trigger.dataset.certificate;
    certificateDialogImage.alt = trigger.dataset.certificateTitle || "Certificate";
    certificateDialog.showModal();
  });
});

certificateDialogClose.addEventListener("click", () => certificateDialog.close());
certificateDialog.addEventListener("click", (event) => {
  if (event.target === certificateDialog) certificateDialog.close();
});
certificateDialog.addEventListener("close", () => {
  if (certificateDialogTrigger) certificateDialogTrigger.focus();
  certificateDialogImage.removeAttribute("src");
  certificateDialogImage.removeAttribute("alt");
});

const toast = document.querySelector("#toast");
const copyButton = document.querySelector("#copy-email");
let toastTimer;

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const temporaryInput = document.createElement("textarea");
  temporaryInput.value = text;
  temporaryInput.setAttribute("readonly", "");
  temporaryInput.style.position = "fixed";
  temporaryInput.style.opacity = "0";
  document.body.append(temporaryInput);
  temporaryInput.select();
  const copied = document.execCommand("copy");
  temporaryInput.remove();
  if (!copied) throw new Error("Clipboard copy was not permitted.");
}

copyButton.addEventListener("click", async () => {
  try {
    await copyText(copyButton.dataset.email);
    toast.textContent = "Copied!";
  } catch {
    toast.textContent = "Copy failed. Select the address and copy it manually.";
  }
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2400);
});

document.querySelector("#current-year").textContent = String(new Date().getFullYear());

// Collapsible sections for writeups
document.querySelectorAll(".collapsible summary").forEach((summary) => {
  summary.addEventListener("click", (event) => {
    event.preventDefault();
    const collapsible = summary.parentElement;
    collapsible.toggleAttribute("open");
  });
});
