(function () {
  var toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  document.body.appendChild(toast);
  var timer;
  function show(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove("show"); }, 2200);
  }
  function copy(text, done) {
    function fallback() {
      var area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      try {
        area.select();
        if (document.execCommand("copy") === true) {
          done();
        } else {
          show("Copy failed.");
        }
      } catch (e) {
        show("Copy failed.");
      } finally {
        document.body.removeChild(area);
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }
  document.body.addEventListener("click", function (event) {
    var button = event.target.closest("[data-copy-text]");
    if (button) {
      event.preventDefault();
      copy(button.getAttribute("data-copy-text"), function () { show("Copied."); });
      return;
    }
    button = event.target.closest("[data-hermes-send]");
    if (button) {
      event.preventDefault();
      var prompt = button.getAttribute("data-hermes-send");
      var status = button.closest(".actions").querySelector(".hermes-status");
      if (window.hermes && typeof window.hermes.send === "function") {
        status.textContent = "Sending to Hermes...";
        window.hermes.send(prompt).then(function (result) {
          status.textContent = "Sent. " + String(result);
        }).catch(function () { status.textContent = "Send failed."; });
      } else {
        copy(prompt, function () {
          show("Copied. Paste it into your chat.");
          status.textContent = "Copied to clipboard.";
        });
      }
      return;
    }
    button = event.target.closest("[data-toggle-safe-area]");
    if (button) {
      var area = button.closest(".stage").querySelector(".safe");
      if (area) {
        var shown = area.classList.toggle("show");
        button.textContent = shown ? "Hide safe area" : "Show safe area";
        button.setAttribute("aria-pressed", String(shown));
      }
      return;
    }
    button = event.target.closest("[data-filter-status]");
    if (button) {
      var nextStatus = button.getAttribute("data-filter-status");
      activeStatus = activeStatus === nextStatus ? "" : nextStatus;
      document.querySelectorAll("[data-filter-status]").forEach(function (chip) {
        chip.setAttribute("aria-pressed", String(chip.getAttribute("data-filter-status") === activeStatus));
      });
      applyFilters();
    }
  });
  var activeStatus = "";
  var activePlatform = "";
  var platformSelect = typeof document.querySelector === "function"
    ? document.querySelector("[data-filter-platform]")
    : null;
  function applyFilters() {
    if (typeof document.querySelectorAll !== "function") return;
    var visible = 0;
    document.querySelectorAll(".grid .card").forEach(function (card) {
      var matchStatus = !activeStatus || card.getAttribute("data-status") === activeStatus;
      var matchPlatform = !activePlatform || card.getAttribute("data-platform") === activePlatform;
      var showCard = matchStatus && matchPlatform;
      card.hidden = !showCard;
      if (showCard) visible += 1;
    });
    document.querySelectorAll(".copy-grid .copy-card").forEach(function (card) {
      card.hidden = Boolean(activePlatform && card.getAttribute("data-platform") !== activePlatform);
    });
    var empty = typeof document.querySelector === "function" ? document.querySelector(".filter-empty") : null;
    if (empty) empty.hidden = visible > 0;
  }
  if (platformSelect) {
    platformSelect.addEventListener("change", function () {
      activePlatform = platformSelect.value || "";
      applyFilters();
    });
  }
})();
