document.documentElement.classList.add("js");

// Hide the logo or icons until their files are added to the folder
document.querySelectorAll("img[data-optional]").forEach(img => {
  const hide = () => img.hidden = true;
  img.addEventListener("error", hide);
  if (img.complete && img.naturalWidth === 0) hide();
});

// Phone menu
const menuBtn = document.querySelector(".menu-btn");
const nav = document.getElementById("nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.textContent = open ? "Close" : "Menu";
}
menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

function press(buttons, active) {
  buttons.forEach(b => b.setAttribute("aria-pressed", String(b === active)));
}

// Article topic filter
const filters = document.querySelectorAll("[data-filter]");
filters.forEach(btn => btn.addEventListener("click", () => {
  press(filters, btn);
  const f = btn.dataset.filter;
  document.querySelectorAll(".post").forEach(p => p.hidden = f !== "all" && p.dataset.topic !== f);
}));

// Sign up / Log in
const form = document.getElementById("auth-form");
const statusEl = document.getElementById("status");
const tabs = document.querySelectorAll("[data-mode]");
let mode = "signup";

function setMode(next) {
  mode = next;
  const signup = mode === "signup";
  press(tabs, document.querySelector(`[data-mode="${mode}"]`));
  document.querySelectorAll(".signup-only").forEach(el => el.hidden = !signup);
  form.elements.password.autocomplete = signup ? "new-password" : "current-password";
  form.elements.password.value = "";
  document.getElementById("auth-submit").textContent = signup ? "Join the community" : "Log in";
  form.querySelectorAll("[aria-invalid]").forEach(el => el.removeAttribute("aria-invalid"));
  statusEl.textContent = "";
}
tabs.forEach(t => t.addEventListener("click", () => setMode(t.dataset.mode)));
document.querySelectorAll("[data-auth]").forEach(a =>
  a.addEventListener("click", () => setMode(a.dataset.auth)));

form.addEventListener("submit", e => {
  e.preventDefault();
  const { name, email, password } = form.elements;
  const checks = [
    [name, mode === "login" || name.value.trim() !== "", "Enter your name."],
    [email, email.value !== "" && email.checkValidity(), "Enter a valid email address, like name@company.com."],
    [password, mode === "signup" ? password.value.length >= 8 : password.value !== "",
      mode === "signup" ? "Use a password with at least 8 characters." : "Enter your password."]
  ];
  checks.forEach(([field]) => field.removeAttribute("aria-invalid"));
  const failed = checks.find(([, ok]) => !ok);
  if (failed) {
    failed[0].setAttribute("aria-invalid", "true");
    failed[0].focus();
    statusEl.textContent = failed[2];
    return;
  }
  // ACCOUNTS ARE NOT CONNECTED YET.
  // Connect a secure sign-in service here. Never email passwords or send them
  // to a simple form service, and never save them in this website's files.
  password.value = "";
  statusEl.textContent = mode === "signup"
    ? "Sign up isn't open yet. No account was created and nothing was saved."
    : "Log in isn't available yet. Nothing was sent.";
});

// Social links: show a message until a real link is added
document.querySelectorAll("[data-social]").forEach(a => a.addEventListener("click", e => {
  if (a.getAttribute("href") === "#") {
    e.preventDefault();
    document.getElementById("social-status").textContent = a.dataset.social + " link coming soon.";
  }
}));

// Open the right form if the address ends in #login
if (location.hash === "#login") { setMode("login"); document.getElementById("join").scrollIntoView(); }

document.getElementById("year").textContent = new Date().getFullYear();

// Smooth entrance: elements fade and rise one by one, on load and as you scroll
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const groups = [
    ".site-header .bar",
    "h1 > span, .lead, .actions",
    "#articles h2, .topics, .post",
    "#join h2, #join .auth",
    "#about .portrait, #about .two > div > *",
    "footer .foot > *"
  ];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      io.unobserve(el);
      el.classList.add("in");
      el.addEventListener("transitionend", function done(e) {
        if (e.propertyName !== "opacity") return;
        el.removeEventListener("transitionend", done);
        el.classList.remove("reveal", "in");
        el.style.removeProperty("--d");
      });
    });
  }, { threshold: 0.1 });
  groups.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add("reveal");
      el.style.setProperty("--d", Math.min(i * 140, 900) + "ms");
      io.observe(el);
    });
  });
})();