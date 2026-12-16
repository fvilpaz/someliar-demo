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
  function fmt(n) { return String(Math.round(n * 100) / 100); }  // como fmt_num de la app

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

  // --- Pedidos: borrador → pendiente → enviado → recibido, como en la app ---
  var PEDIDOS = window.DEMO_PEDIDOS || {};
  estado.pedidos = estado.pedidos || {};
  var ROTULO = { borrador: ["Borrador", "bg-secondary"], pendiente: ["Pendiente de revisión", "bg-warning text-dark"],
                 enviado: ["Enviado", "bg-success"], recibido: ["Recibido", "bg-primary"] };
  function pedidoDe(id) {
    var base = PEDIDOS[id], mio = estado.pedidos[id] || {};
    return { estado: mio.estado || base.estado, lineas: base.lineas.map(function (l, i) {
      var cant = mio.cant && i in mio.cant ? mio.cant[i] : (l.final != null ? l.final : l.sugerida);
      return { vino: l.vino, sugerida: l.sugerida, cant: cant, precio: l.precio };
    }) };
  }
  function totalDe(p) { return p.lineas.reduce(function (t, l) { return t + l.cant * l.precio; }, 0); }

  var enFicha = location.pathname.match(/pedido-(\d+)(?:-(\w+))?\.html$/);
  if (enFicha && PEDIDOS[enFicha[1]]) fichaPedido(enFicha[1], enFicha[2] || PEDIDOS[enFicha[1]].estado);
  if (/\/(pedidos|historico)\.html$/.test(location.pathname)) listaPedidos();

  function fichaPedido(id, deLaPagina) {
    var p = pedidoDe(id);
    if (p.estado !== deLaPagina) { location.replace("pedido-" + id + "-" + p.estado + ".html"); return; }
    // Cantidades guardadas por el visitante
    var filas = document.querySelectorAll(".card-body table tbody tr");
    p.lineas.forEach(function (l, i) {
      var fila = filas[i]; if (!fila) return;
      var input = fila.querySelector('input[type="number"]');
      if (input) input.value = l.cant;
      var fuerte = fila.querySelector("strong");
      if (fuerte) fuerte.textContent = l.cant;
    });
    var total = document.querySelector("dd.fs-4");
    if (total) total.textContent = fmt(totalDe(p)) + "€";

    document.addEventListener("submit", function (e) {
      var accion = e.target.getAttribute("data-demo-action") || "";
      var mio = estado.pedidos[id] = estado.pedidos[id] || {};
      if (p.estado === "borrador" && e.target.querySelector('input[name^="cantidad_"]')) {
        mio.cant = {};
        e.target.querySelectorAll('input[name^="cantidad_"]').forEach(function (inp, i) {
          mio.cant[i] = Math.max(0, parseInt(inp.value, 10) || 0);
        });
        mio.estado = "pendiente";
      } else if (/\/enviar\/$/.test(accion)) {
        mio.estado = "enviado";
      } else if (/\/recibir\/$/.test(accion)) {
        mio.estado = "recibido";
      } else return;
      e.preventDefault();
      e.stopImmediatePropagation();
      guardar(estado);
      if (mio.estado === "enviado") verEmail(id, function () { location.replace("pedido-" + id + "-enviado.html"); });
      else location.replace("pedido-" + id + "-" + mio.estado + ".html");
    }, true);
  }

  // El texto del email: el mismo generador local de la app (_generar_mock)
  function textoEmail(id) {
    var base = PEDIDOS[id], p = pedidoDe(id), linea = new Array(51).join("="), total = 0;
    var hoy = new Date(), dd = ("0" + hoy.getDate()).slice(-2), mm = ("0" + (hoy.getMonth() + 1)).slice(-2);
    var t = "PEDIDO DE BODEGA — " + dd + "/" + mm + "/" + hoy.getFullYear() + "\nProveedor: " + base.proveedor +
            "\nContacto: " + base.contacto + "\n" + linea + "\n\n";
    p.lineas.forEach(function (l) {
      var sub = l.cant * l.precio; total += sub;
      t += "• " + l.vino + " — " + l.cant + " uds. x " + l.precio + "€ = " + sub.toFixed(2) + "€\n";
    });
    return t + "\n" + linea + "\nTOTAL ESTIMADO: " + total.toFixed(2) + "€\n\n" +
      "Este pedido ha sido generado automáticamente por el sistema de gestión de bodega SoMeliaR. " +
      "Por favor, confirme disponibilidad y plazos de entrega.\n\nUn saludo,\nEl equipo de Bodega";
  }
  function verEmail(id, alCerrar) {
    var capa = document.createElement("div");
    capa.className = "demo-modal";
    capa.innerHTML = '<div class="demo-modal-caja demo-modal-ancha"><h5 class="mb-1">Email al proveedor</h5>' +
      '<p class="text-muted small mb-2">En la demo no se envía: este es el texto que recibiría el proveedor.</p>' +
      '<pre class="demo-email"></pre><div class="text-end"><button class="btn btn-dark btn-sm">Entendido</button></div></div>';
    capa.querySelector("pre").textContent = textoEmail(id);
    document.body.appendChild(capa);
    capa.querySelector("button").addEventListener("click", alCerrar);
  }

  function listaPedidos() {
    document.querySelectorAll('a[href^="pedido-"]').forEach(function (a) {
      var id = (a.getAttribute("href").match(/pedido-(\d+)/) || [])[1];
      var fila = a.closest("tr");
      if (!id || !PEDIDOS[id] || !fila) return;
      var p = pedidoDe(id), badge = fila.querySelector(".badge");
      if (badge && location.pathname.indexOf("pedidos.html") >= 0) {
        badge.className = "badge " + ROTULO[p.estado][1];
        badge.textContent = ROTULO[p.estado][0];
        var celdas = fila.querySelectorAll("td");
        if (celdas[5]) celdas[5].textContent = fmt(totalDe(p)) + "€";
      }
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
