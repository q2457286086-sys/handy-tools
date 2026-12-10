(function () {
  const VALID_ROUTES = ["home", "compress", "qrcode", "password", "wordcount"];
  const PAGE_TITLES = {
    home: "手边工具 — 免费本地在线小工具箱",
    compress: "图片压缩 — 手边工具",
    qrcode: "二维码生成 — 手边工具",
    password: "随机密码生成 — 手边工具",
    wordcount: "字数统计 — 手边工具",
  };

  let toastTimer = null;

  function showToast(message) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2200);
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  async function copyText(text) {
    if (!text) return false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {
      // Fallback below
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  function getRouteFromHash() {
    const raw = (window.location.hash || "").replace(/^#\/?/, "").trim();
    return VALID_ROUTES.includes(raw) ? raw : "home";
  }

  function renderRoute() {
    const route = getRouteFromHash();
    document.querySelectorAll(".view-section").forEach((sec) => {
      sec.hidden = sec.dataset.view !== route;
    });
    document.querySelectorAll(".nav-link").forEach((link) => {
      const active = link.dataset.route === route;
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
    document.title = PAGE_TITLES[route] || PAGE_TITLES.home;
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  window.ToolApp = {
    showToast,
    formatBytes,
    copyText,
    renderRoute,
  };

  window.addEventListener("hashchange", renderRoute);
  document.addEventListener("DOMContentLoaded", renderRoute);
})();
