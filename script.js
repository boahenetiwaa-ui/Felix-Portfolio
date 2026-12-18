// Felix's portfolio: shared scripts for all pages.
const CONTACT = { whatsapp: "233536235201" };

document.addEventListener("DOMContentLoaded", () => {
  setupTheme();
  setupMenuToggle();
  setupProjectFilter();
  setupContactForm();
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
});

/* Feature 1: saved theme (dark or light), remembered with localStorage */
function setupTheme() {
  const button = document.getElementById("theme-toggle");
  if (!button) return;
  const root = document.documentElement;

  function render() {
    const isLight = root.dataset.theme === "light";
    button.setAttribute("aria-pressed", String(isLight));
    button.textContent = isLight ? "Dark mode" : "Light mode";
  }

  button.addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) { /* storage unavailable */ }
    render();
  });
  render();
}

/* Feature 2: mobile menu toggle */
function setupMenuToggle() {
  const button = document.querySelector(".nav-toggle");
  const list = document.getElementById("nav-list");
  if (!button || !list) return;

  function close() {
    list.classList.remove("open");
    button.setAttribute("aria-expanded", "false");
    button.textContent = "Menu";
  }

  button.addEventListener("click", () => {
    const open = list.classList.toggle("open");
    button.setAttribute("aria-expanded", String(open));
    button.textContent = open ? "Close" : "Menu";
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && list.classList.contains("open")) { close(); button.focus(); }
  });
}

/* Feature 3: filter projects by type */
function setupProjectFilter() {
  const grid = document.getElementById("project-grid");
  if (!grid) return;
  const chips = document.querySelectorAll(".chip");
  const items = Array.from(grid.querySelectorAll(".project"));
  const count = document.getElementById("result-count");

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const type = chip.dataset.filter;
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      let shown = 0;
      items.forEach((item) => {
        const visible = type === "all" || item.dataset.type === type;
        item.hidden = !visible;
        if (visible) shown++;
      });
      count.textContent = shown + (shown === 1 ? " project shown" : " projects shown");
    });
  });
}

/* Feature 4: contact form validation, then opens WhatsApp with the message */
function setupContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const rules = {
    name: (v) => (v.trim().length < 2 ? "Enter your name." : ""),
    phone: (v) =>
      /^0\d{9}$/.test(v.replace(/\s+/g, ""))
        ? ""
        : "Enter a 10-digit phone number starting with 0, like 0241234567.",
    topic: (v) => (v === "" ? "Choose a reason for your message." : ""),
    message: (v) => (v.trim().length < 10 ? "Write at least 10 characters." : "")
  };

  function check(field) {
    const input = form.elements[field];
    const wrapper = input.closest(".field");
    const message = rules[field](input.value);
    wrapper.querySelector(".error-msg").textContent = message;
    wrapper.classList.toggle("has-error", message !== "");
    input.setAttribute("aria-invalid", String(message !== ""));
    return message === "";
  }

  Object.keys(rules).forEach((field) => {
    const input = form.elements[field];
    input.addEventListener("blur", () => check(field));
    input.addEventListener("input", () => {
      if (input.closest(".field").classList.contains("has-error")) check(field);
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const results = Object.keys(rules).map(check);
    const success = document.getElementById("form-success");
    if (results.includes(false)) {
      success.hidden = true;
      const bad = form.querySelector(".has-error input, .has-error select, .has-error textarea");
      if (bad) bad.focus();
      return;
    }
    const text =
      "Hi Felix, I'm " + form.elements["name"].value.trim() +
      ". Reason: " + form.elements["topic"].value +
      ". " + form.elements["message"].value.trim() +
      " You can reach me on " + form.elements["phone"].value.trim() + ".";
    success.hidden = false;
    window.open("https://wa.me/" + CONTACT.whatsapp + "?text=" + encodeURIComponent(text), "_blank", "noopener");
    form.reset();
  });
}
