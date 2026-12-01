/*
 * Image viewer for links marked with data-lightbox.
 * Opens the linked image over the page instead of leaving it.
 * Close: click outside the image, press Esc, or use the Close button.
 * Zoom (shown when the image is scaled down, e.g. on phones): tap the image
 * or use the Zoom button, then scroll to pan.
 * Without JavaScript the links still open the image file directly.
 */
(function () {
  "use strict";

  var links = document.querySelectorAll("a[data-lightbox]");
  if (!links.length || typeof HTMLDialogElement !== "function") return;

  var ZOOM_MAX = 900; // zoomed width in CSS pixels (readable text, less panning)

  var dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.setAttribute("aria-label", "Image viewer");
  dialog.innerHTML =
    '<div class="lightbox-bar">' +
    '  <button type="button" class="lightbox-btn" data-action="zoom" aria-pressed="false">Zoom in</button>' +
    '  <button type="button" class="lightbox-btn" data-action="close">Close <span aria-hidden="true">&times;</span></button>' +
    "</div>" +
    '<div class="lightbox-stage">' +
    '  <figure class="lightbox-figure">' +
    '    <img class="lightbox-img" alt="">' +
    '    <figcaption class="lightbox-caption"></figcaption>' +
    "  </figure>" +
    "</div>";
  document.body.appendChild(dialog);

  var stage = dialog.querySelector(".lightbox-stage");
  var img = dialog.querySelector(".lightbox-img");
  var caption = dialog.querySelector(".lightbox-caption");
  var zoomBtn = dialog.querySelector('[data-action="zoom"]');
  var closeBtn = dialog.querySelector('[data-action="close"]');
  var trigger = null;

  function zoomWidth() {
    return Math.min(img.naturalWidth || ZOOM_MAX, ZOOM_MAX);
  }

  function setZoom(on, focusX, focusY) {
    dialog.classList.toggle("is-zoomed", on);
    img.style.width = on ? zoomWidth() + "px" : "";
    zoomBtn.setAttribute("aria-pressed", String(on));
    zoomBtn.textContent = on ? "Fit to screen" : "Zoom in";
    if (on) {
      // Keep the tapped spot in view after zooming.
      var x = (focusX == null ? 0 : focusX) * img.offsetWidth - stage.clientWidth / 2;
      var y = (focusY == null ? 0 : focusY) * img.offsetHeight - stage.clientHeight / 2;
      stage.scrollTo(Math.max(0, x), Math.max(0, y));
    } else {
      stage.scrollTo(0, 0);
    }
    updateZoomButton();
  }

  // Only offer zoom when the image is shown smaller than its zoomed size.
  function updateZoomButton() {
    var zoomed = dialog.classList.contains("is-zoomed");
    var canZoom = img.naturalWidth > 0 && img.offsetWidth < zoomWidth() - 4;
    zoomBtn.hidden = !(zoomed || canZoom);
    dialog.classList.toggle("can-zoom", canZoom && !zoomed);
  }

  function open(link) {
    var thumb = link.querySelector("img");
    var fig = link.closest("figure");
    var text = "";
    if (fig && fig.querySelector("figcaption")) {
      var cap = fig.querySelector("figcaption").cloneNode(true);
      cap.querySelectorAll(".hint").forEach(function (h) { h.remove(); });
      text = cap.textContent.trim();
    }
    trigger = link;
    setZoom(false);
    img.alt = thumb ? thumb.alt : "";
    img.src = link.href;
    caption.textContent = text;
    caption.hidden = !text;
    dialog.showModal();
    closeBtn.focus();
    if (img.complete) updateZoomButton();
  }

  function close() {
    if (dialog.open) dialog.close();
  }

  links.forEach(function (link) {
    link.addEventListener("click", function (e) {
      // Let Ctrl/Cmd/Shift/middle-click open the file in a new tab as usual.
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      open(link);
    });
  });

  img.addEventListener("load", updateZoomButton);
  window.addEventListener("resize", function () { if (dialog.open) updateZoomButton(); });

  dialog.addEventListener("click", function (e) {
    var action = e.target.closest("[data-action]");
    if (action) {
      if (action.dataset.action === "close") close();
      else setZoom(!dialog.classList.contains("is-zoomed"));
      return;
    }
    if (e.target === img) {
      var zoomed = dialog.classList.contains("is-zoomed");
      if (zoomed) setZoom(false);
      else if (!zoomBtn.hidden) setZoom(true, e.offsetX / img.offsetWidth, e.offsetY / img.offsetHeight);
      return;
    }
    if (e.target.closest(".lightbox-caption")) return;
    close(); // anywhere outside the image
  });

  dialog.addEventListener("close", function () {
    setZoom(false);
    img.removeAttribute("src");
    if (trigger) trigger.focus();
    trigger = null;
  });
})();
