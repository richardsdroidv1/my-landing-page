(function () {
  var KEY = "ltp_disclaimer_ack";
  var root = document.documentElement;
  var overlay = document.getElementById("ltp-disclaimer");
  var button = document.getElementById("ltp-disclaimer-continue");

  function acknowledged() {
    try {
      return sessionStorage.getItem(KEY) === "1";
    } catch (err) {
      return false;
    }
  }

  function pageRegions() {
    return document.querySelectorAll("nav, main, footer, #root");
  }

  function setPageBlocked(blocked) {
    var regions = pageRegions();
    for (var i = 0; i < regions.length; i += 1) {
      if (blocked) regions[i].setAttribute("inert", "");
      else regions[i].removeAttribute("inert");
    }
  }

  function hideModal() {
    if (overlay) {
      overlay.hidden = true;
      overlay.setAttribute("aria-hidden", "true");
    }
    root.classList.remove("ltp-disclaimer-open");
    root.classList.add("ltp-disclaimer-acked");
    setPageBlocked(false);
  }

  function showModal() {
    if (!overlay || !button) return;
    overlay.hidden = false;
    overlay.removeAttribute("aria-hidden");
    root.classList.add("ltp-disclaimer-open");
    root.classList.remove("ltp-disclaimer-acked");
    setPageBlocked(true);
    button.focus();
  }

  if (!overlay || !button) return;

  if (acknowledged()) {
    hideModal();
    return;
  }

  showModal();

  button.addEventListener("click", function () {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch (err) {
      // Continue even if storage is unavailable.
    }
    hideModal();
  });

  overlay.addEventListener("click", function (event) {
    if (event.target === overlay) {
      event.preventDefault();
      button.focus();
    }
  });

  document.addEventListener(
    "keydown",
    function (event) {
      if (!root.classList.contains("ltp-disclaimer-open")) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        button.focus();
        return;
      }
      if (event.key === "Tab") {
        event.preventDefault();
        button.focus();
      }
    },
    true
  );
})();
