// Demo de SoMeliaR: nada sale del navegador. Enlaces con candado y formularios avisan en vez de enviar.
(function () {
  var banner = document.createElement("div");
  banner.className = "demo-banner";
  banner.textContent = "Demo con datos inventados · Los cambios no se guardan en ningún servidor";
  document.body.prepend(banner);

  var toast = document.createElement("div");
  toast.className = "demo-toast";
  document.body.appendChild(toast);
  var timer;
  function avisar(texto) {
    toast.textContent = texto;
    toast.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove("show"); }, 2200);
  }

  document.addEventListener("click", function (e) {
    var locked = e.target.closest("[data-locked]");
    if (locked) {
      e.preventDefault();
      avisar("🔒 No disponible en la demo");
      return;
    }
    var hx = e.target.closest("[data-demo-hx-get],[data-demo-hx-post]");
    if (hx) {
      e.preventDefault();
      avisar("🔒 No disponible en la demo");
    }
  }, true);

  document.addEventListener("submit", function (e) {
    e.preventDefault();
    avisar("🔒 En la demo no se envían formularios");
  }, true);
})();
