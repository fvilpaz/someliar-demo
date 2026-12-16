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

  // --- Datos del visitante: solo en este navegador, caducan a las 24 h ---
  var KEY = "someliar-demo", DIA = 24 * 3600 * 1000;
  function leer() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY));
      if (d && Date.now() - d.t < DIA) return d;
    } catch (err) {}
    return { t: Date.now(), stock: {} };
  }
  function guardar(d) { localStorage.setItem(KEY, JSON.stringify(d)); }
  var VINOS = window.DEMO_VINOS || {};
  var estado = leer();
  function stockDe(id) { return id in estado.stock ? estado.stock[id] : (VINOS[id] || {}).stock; }
  function bajo(id) { var m = (VINOS[id] || {}).minimo; return m != null && stockDe(id) < m; }
  function fmt(n) { return String(Math.round(n * 100) / 100).replace(".", ","); }

  if (document.getElementById("live-search")) bodegaViva();

  function bodegaViva() {
    var tarjetas = Array.prototype.slice.call(document.querySelectorAll(".row > [data-search]"));
    tarjetas.forEach(function (col) {
      var enlace = col.querySelector('a[href^="vino-"]');
      col.dataset.id = enlace.getAttribute("href").match(/vino-(\d+)/)[1];
      col.dataset.familia = (VINOS[col.dataset.id] || {}).familia || "";
      pintar(col);
      var mov = col.querySelector('[title="Registrar movimiento"]');
      if (mov) { mov.removeAttribute("data-locked"); mov.dataset.mov = col.dataset.id; }
    });

    // Filtros por familia
    var familia = "Todos";
    var botones = Array.prototype.slice.call(document.querySelectorAll("a.btn-sm[data-locked]")).filter(function (b) {
      return b.textContent.trim() === "Todos" || tarjetas.some(function (c) { return c.dataset.familia === b.textContent.trim(); })
        || /^(Burbujas|Champagne|Blanco|Tinto|Grandes|Rosado|Dulce|Generoso|Fuera|Vinos de)/.test(b.textContent.trim());
    });
    botones.forEach(function (b) {
      b.removeAttribute("data-locked");
      b.addEventListener("click", function (e) {
        e.preventDefault();
        familia = b.textContent.trim();
        botones.forEach(function (x) {
          var activo = x === b;
          x.classList.toggle("btn-dark", activo);
          x.classList.toggle("btn-outline-dark", !activo);
        });
        filtrar();
      });
    });
    function filtrar() {
      tarjetas.forEach(function (c) {
        c.classList.toggle("demo-oculto", familia !== "Todos" && c.dataset.familia !== familia);
      });
    }

    // Orden
    var select = document.querySelector("select[onchange]");
    if (select) {
      select.removeAttribute("onchange");
      select.addEventListener("change", function () {
        var fila = tarjetas[0].parentNode;
        var nombre = function (c) { return VINOS[c.dataset.id].nombre; };
        var orden = {
          nombre: function (a, b) { return nombre(a).localeCompare(nombre(b), "es"); },
          nombre_desc: function (a, b) { return nombre(b).localeCompare(nombre(a), "es"); },
          familia: function (a, b) { return a.dataset.familia.localeCompare(b.dataset.familia, "es") || nombre(a).localeCompare(nombre(b), "es"); },
          stock: function (a, b) { return stockDe(a.dataset.id) - stockDe(b.dataset.id); }
        }[select.value];
        tarjetas.slice().sort(orden).forEach(function (c) { fila.appendChild(c); });
      });
    }

    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-mov]");
      if (!b) return;
      e.preventDefault();
      abrirMovimiento(b.dataset.mov, function () {
        tarjetas.forEach(function (c) { if (c.dataset.id === b.dataset.mov) pintar(c); });
      });
    });
  }

  function pintar(col) {
    var badge = col.querySelector(".badge.fs-6");
    if (!badge) return;
    var id = col.dataset.id;
    badge.textContent = fmt(stockDe(id)) + " uds.";
    badge.classList.toggle("bg-danger", bajo(id));
    badge.classList.toggle("bg-success", !bajo(id));
  }

  // Ventana de movimiento (salida = venta, entrada, ajuste), como en la app
  function abrirMovimiento(id, alTerminar) {
    var v = VINOS[id];
    var capa = document.createElement("div");
    capa.className = "demo-modal";
    capa.innerHTML =
      '<form class="demo-modal-caja">' +
      '<h5 class="mb-1">Registrar movimiento</h5>' +
      '<p class="text-muted small mb-3"></p>' +
      '<label class="form-label small">Tipo</label>' +
      '<select class="form-select mb-2" name="tipo"><option value="salida">Salida (venta)</option>' +
      '<option value="entrada">Entrada</option><option value="ajuste">Ajuste (stock real)</option></select>' +
      '<label class="form-label small">Cantidad</label>' +
      '<input class="form-control mb-3" name="cantidad" type="number" min="0" step="0.25" value="1" required>' +
      '<div class="d-flex gap-2 justify-content-end">' +
      '<button type="button" class="btn btn-outline-secondary btn-sm" data-cerrar>Cancelar</button>' +
      '<button type="submit" class="btn btn-dark btn-sm">Guardar</button></div></form>';
    capa.querySelector("p").textContent = v.nombre + " · stock actual: " + fmt(stockDe(id)) + " uds.";
    document.body.appendChild(capa);
    capa.querySelector("input").focus();
    capa.addEventListener("click", function (e) {
      if (e.target === capa || e.target.hasAttribute("data-cerrar")) capa.remove();
    });
    capa.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      e.stopPropagation();
      var f = e.target, n = parseFloat(f.cantidad.value) || 0;
      var antes = stockDe(id), estabaBajo = bajo(id);
      var nuevo = f.tipo.value === "entrada" ? antes + n : f.tipo.value === "salida" ? Math.max(0, antes - n) : n;
      estado.stock[id] = nuevo;
      guardar(estado);
      capa.remove();
      alTerminar();
      if (bajo(id) && !estabaBajo) avisar("⚠️ " + v.nombre + " ha bajado del mínimo (" + v.minimo + " uds.)");
      else avisar("Movimiento guardado: " + fmt(nuevo) + " uds.");
    });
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
    if (e.target.closest(".demo-modal")) return;
    e.preventDefault();
    avisar("🔒 En la demo no se envían formularios");
  }, true);
})();
