/*
 * app.js — language switching, mobile menu, contact form.
 * Language order of choice: ?lang= in the URL → saved choice → browser language → kk.
 * Switching changes the texts in place, so the visitor stays on the same page and section.
 */
(function () {
  "use strict";

  var LANGS = ["kk", "ru", "en"];
  var DEFAULT_LANG = "kk";
  var STORAGE_KEY = "site-lang";
  var current = DEFAULT_LANG;

  function safeGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* private mode: ignore */ }
  }

  function pickLanguage() {
    var fromUrl = new URLSearchParams(window.location.search).get("lang");
    if (LANGS.indexOf(fromUrl) !== -1) return fromUrl;
    var saved = safeGet(STORAGE_KEY);
    if (LANGS.indexOf(saved) !== -1) return saved;
    var browser = (navigator.language || "").slice(0, 2).toLowerCase();
    if (LANGS.indexOf(browser) !== -1) return browser;
    return DEFAULT_LANG;
  }

  function t(key) {
    var dict = (window.CONTENT && window.CONTENT[current]) || {};
    if (dict[key] !== undefined) return dict[key];
    var fallback = (window.CONTENT && window.CONTENT.en) || {};
    return fallback[key] !== undefined ? fallback[key] : "";
  }

  function applyLanguage(lang) {
    current = lang;
    document.documentElement.lang = lang;
    document.title = t("meta.title");

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });

    // data-i18n-attr="attr:key;attr2:key2"
    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var parts = pair.split(":");
        if (parts.length === 2) el.setAttribute(parts[0].trim(), t(parts[1].trim()));
      });
    });

    // Hide an optional block when its text is empty in this language.
    document.querySelectorAll("[data-optional]").forEach(function (el) {
      el.hidden = !t(el.getAttribute("data-optional"));
    });

    document.querySelectorAll(".lang-switch button").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lang") === lang ? "true" : "false");
    });

    // Keep ?lang= in the address so a shared link opens in the same language; keep the #section.
    var url = new URL(window.location.href);
    url.searchParams.set("lang", lang);
    window.history.replaceState(null, "", url.toString());

    safeSet(STORAGE_KEY, lang);
    clearFormMessages();
    renderContactLinks();
  }

  /* ---------- mobile menu ---------- */
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");

  function closeMenu() {
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  }
  menuBtn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") closeMenu();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  /* ---------- language buttons ---------- */
  document.querySelectorAll(".lang-switch button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyLanguage(btn.getAttribute("data-lang"));
    });
  });

  /* ---------- contact links ---------- */
  function renderContactLinks() {
    var list = document.getElementById("contact-links-list");
    var c = window.CONTACT || {};
    list.innerHTML = "";
    var items = [];
    if (c.email) items.push({ href: "mailto:" + c.email, label: c.email });
    if (c.github) items.push({ href: c.github, label: "GitHub" });
    if (c.linkedin) items.push({ href: c.linkedin, label: "LinkedIn" });
    items.forEach(function (it) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = it.href;
      a.textContent = it.label;
      if (it.href.indexOf("http") === 0) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
      li.appendChild(a);
      list.appendChild(li);
    });
    list.parentElement.hidden = items.length === 0;
  }

  /* ---------- contact form (opens the visitor's mail app; nothing is sent to a server) ---------- */
  var form = document.getElementById("contact-form");
  var statusEl = document.getElementById("form-status");
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setError(field, key) {
    var input = document.getElementById("f-" + field);
    var msg = document.getElementById("e-" + field);
    msg.textContent = key ? t(key) : "";
    input.setAttribute("aria-invalid", key ? "true" : "false");
  }
  function clearFormMessages() {
    ["name", "email", "message"].forEach(function (f) { setError(f, null); });
    statusEl.textContent = "";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.elements["name"].value.trim();
    var email = form.elements["email"].value.trim();
    var message = form.elements["message"].value.trim();
    var firstBad = null;

    setError("name", name ? null : "contact.err.name");
    if (!name) firstBad = firstBad || "f-name";
    setError("email", EMAIL_RE.test(email) ? null : "contact.err.email");
    if (!EMAIL_RE.test(email)) firstBad = firstBad || "f-email";
    setError("message", message.length >= 10 ? null : "contact.err.message");
    if (message.length < 10) firstBad = firstBad || "f-message";

    if (firstBad) {
      statusEl.textContent = "";
      document.getElementById(firstBad).focus();
      return;
    }

    var to = (window.CONTACT || {}).email;
    if (!to) {
      statusEl.textContent = t("contact.unavailable");
      return;
    }
    var subject = encodeURIComponent("Website: " + name);
    var body = encodeURIComponent(message + "\n\n— " + name + " <" + email + ">");
    statusEl.textContent = t("contact.ok");
    window.location.href = "mailto:" + to + "?subject=" + subject + "&body=" + body;
  });

  /* ---------- graceful failure for images, if any are added later ---------- */
  document.querySelectorAll("img").forEach(function (img) {
    img.addEventListener("error", function () { img.classList.add("img-broken"); });
  });

  applyLanguage(pickLanguage());
})();
