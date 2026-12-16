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
  estado.nuevos = estado.nuevos || {};   // los que crea "Analizar stock" en la demo
  var ROTULO = { borrador: ["Borrador", "bg-secondary"], pendiente: ["Pendiente de revisión", "bg-warning text-dark"],
                 enviado: ["Enviado", "bg-success"], recibido: ["Recibido", "bg-primary"] };
  function baseDe(id) { return PEDIDOS[id] || estado.nuevos[id]; }
  function urlPedido(id, est) {
    return PEDIDOS[id] ? "pedido-" + id + "-" + est + ".html" : "pedido-nuevo-" + est + ".html#" + id;
  }
  function pedidoDe(id) {
    var base = baseDe(id), mio = estado.pedidos[id] || {};
    return { estado: mio.estado || base.estado, lineas: base.lineas.map(function (l, i) {
      var cant = mio.cant && i in mio.cant ? mio.cant[i] : (l.final != null ? l.final : l.sugerida);
      return { vino: l.vino, sugerida: l.sugerida, cant: cant, precio: l.precio };
    }) };
  }
  function totalDe(p) { return p.lineas.reduce(function (t, l) { return t + l.cant * l.precio; }, 0); }
  function esc(t) { var d = document.createElement("div"); d.textContent = t; return d.innerHTML; }
  function fecha(ms) {
    var f = new Date(ms), dos = function (n) { return ("0" + n).slice(-2); };
    return dos(f.getDate()) + "/" + dos(f.getMonth() + 1) + "/" + f.getFullYear() + " " + dos(f.getHours()) + ":" + dos(f.getMinutes());
  }

  var ruta = location.pathname;
  var enFicha = ruta.match(/pedido-(\d+)(?:-(\w+))?\.html$/);
  var enNuevo = ruta.match(/pedido-nuevo-(\w+)\.html$/);
  if (enFicha && PEDIDOS[enFicha[1]]) fichaPedido(enFicha[1], enFicha[2] || PEDIDOS[enFicha[1]].estado);
  if (enNuevo && estado.nuevos[location.hash.slice(1)]) {
    rellenarNuevo(location.hash.slice(1));
    fichaPedido(location.hash.slice(1), enNuevo[1]);
  }
  if (/\/(pedidos|historico)\.html$/.test(ruta)) listaPedidos();
  if (/\/analizar\.html$/.test(ruta)) analizarStock();
  var aviso = sessionStorage.getItem("demo-mensaje");
  if (aviso) { sessionStorage.removeItem("demo-mensaje"); setTimeout(function () { avisar(aviso); }, 300); }

  // Un pedido nuevo usa la página molde: se cambian cabecera, resumen y líneas
  function rellenarNuevo(id) {
    var n = estado.nuevos[id], est = pedidoDe(id).estado;
    var h2 = document.querySelector("h2");
    if (h2) h2.textContent = "Pedido #" + id + " — " + n.proveedor;
    document.title = document.title.replace(/Pedido #\d+/, "Pedido #" + id);
    var miga = document.querySelector(".breadcrumb-item.active");
    if (miga) miga.textContent = "Pedido #" + id;
    var dds = document.querySelectorAll("dl dd");
    if (dds[0]) dds[0].textContent = n.proveedor;
    if (dds[1]) dds[1].textContent = n.email;
    if (dds[2]) dds[2].textContent = fecha(n.fecha);
    var tbody = document.querySelector(".card-body table tbody");
    if (!tbody) return;
    tbody.innerHTML = n.lineas.map(function (l, i) {
      return est === "borrador"
        ? "<tr><td>" + esc(l.vino) + "</td><td>" + l.sugerida + '</td><td><input type="number" name="cantidad_' + i +
          '" value="' + l.sugerida + '" class="form-control form-control-sm" min="0"></td><td>' + fmt(l.precio) + "€</td><td>-</td></tr>"
        : "<tr><td>" + esc(l.vino) + "</td><td>" + l.sugerida + "</td><td><strong>" + l.sugerida + "</strong></td><td>" + fmt(l.precio) + "€</td></tr>";
    }).join("");
  }

  function fichaPedido(id, deLaPagina) {
    var p = pedidoDe(id);
    if (p.estado !== deLaPagina) { location.replace(urlPedido(id, p.estado)); return; }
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
      var ir = function () { location.replace(urlPedido(id, mio.estado)); };
      if (mio.estado === "enviado") verEmail(id, ir); else ir();
    }, true);
  }

  // El texto del email: el mismo generador local de la app (_generar_mock)
  function textoEmail(id) {
    var base = baseDe(id), p = pedidoDe(id), linea = new Array(51).join("="), total = 0;
    var t = "PEDIDO DE BODEGA — " + fecha(Date.now()).slice(0, 10) + "\nProveedor: " + base.proveedor +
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
    var enLista = ruta.indexOf("pedidos.html") >= 0;
    // Filas de los pedidos creados en la demo, arriba (la app ordena del más nuevo al más viejo)
    var primera = document.querySelector('tbody tr a[href^="pedido-"]');
    if (enLista && primera) {
      var molde = primera.closest("tr");
      Object.keys(estado.nuevos).sort(function (x, y) { return x - y; }).forEach(function (id) {
        var n = estado.nuevos[id], fila = molde.cloneNode(true), td = fila.querySelectorAll("td");
        td[0].textContent = id;
        td[1].textContent = n.proveedor;
        td[3].innerHTML = '<i class="bi bi-robot text-warning"></i>';
        td[4].textContent = fecha(n.fecha);
        fila.querySelector("a").setAttribute("href", "pedido-nuevo-borrador.html#" + id);
        molde.parentNode.insertBefore(fila, molde.parentNode.firstChild);
      });
    }
    document.querySelectorAll('a[href^="pedido-"]').forEach(function (a) {
      var m = a.getAttribute("href").match(/pedido-(?:nuevo-\w+\.html#)?(\d+)/);
      var id = m && m[1], fila = a.closest("tr");
      if (!id || !baseDe(id) || !fila) return;
      var p = pedidoDe(id), badge = fila.querySelector(".badge");
      if (!PEDIDOS[id]) a.setAttribute("href", urlPedido(id, p.estado));
      if (badge && enLista) {
        badge.className = "badge " + ROTULO[p.estado][1];
        badge.textContent = ROTULO[p.estado][0];
        var celdas = fila.querySelectorAll("td");
        if (celdas[5]) celdas[5].textContent = fmt(totalDe(p)) + "€";
      }
    });
  }

  // --- Analizar stock: lo mismo que obtener_vinos_bajo_minimo + agrupar_por_proveedor, con el stock del visitante ---
  function bajoMinimo() {
    return Object.keys(VINOS).filter(function (id) { return bajo(id); }).map(function (id) {
      var v = VINOS[id], st = stockDe(id);
      return { id: id, vino: v.texto, stock: st, minimo: v.minimo, optimo: v.optimo,
               sugerida: Math.max(0, Math.round(v.optimo - st)), precio: v.precio, proveedor: v.proveedor };
    });
  }
  function analizarStock() {
    var h2 = document.querySelector("h2");
    if (!h2) return;
    while (h2.nextSibling) h2.parentNode.removeChild(h2.nextSibling);
    var lista = bajoMinimo(), grupos = {}, orden = [], sinProv = [];
    lista.forEach(function (it) {
      if (!it.proveedor) { sinProv.push(it); return; }
      if (!grupos[it.proveedor.id]) { grupos[it.proveedor.id] = { proveedor: it.proveedor, lineas: [] }; orden.push(it.proveedor.id); }
      grupos[it.proveedor.id].lineas.push(it);
    });
    var html;
    if (!lista.length) {
      html = '<div class="alert alert-success"><i class="bi bi-check-circle"></i> <strong>¡Todo en orden!</strong> No hay vinos bajo mínimo.</div>' +
             '<a href="index.html" class="btn btn-outline-primary">Volver al Dashboard</a>';
    } else {
      html = '<div class="alert alert-warning"><strong>Se han detectado ' + lista.length + ' vino(s) bajo mínimo.</strong> ' +
             'Revisa el análisis y pulsa "Generar Pedidos" para crear borradores automáticos.</div>';
      orden.forEach(function (pid) {
        var g = grupos[pid];
        html += '<div class="card mb-3"><div class="card-header"><i class="bi bi-truck"></i> ' + esc(g.proveedor.nombre) +
          ' <small class="text-muted">(' + g.lineas.length + ' vinos)</small></div><div class="card-body p-0">' +
          '<table class="table table-hover mb-0 table-scroll-md"><thead><tr><th>Vino</th><th>Stock Actual</th><th>Mínimo</th>' +
          '<th>Óptimo</th><th>Sugerido</th><th>Precio</th></tr></thead><tbody>' +
          g.lineas.map(function (it) {
            return "<tr><td>" + esc(it.vino) + '</td><td><strong class="text-danger">' + fmt(it.stock) + "</strong></td><td>" +
              it.minimo + "</td><td>" + it.optimo + "</td><td><strong>" + it.sugerida + "</strong></td><td>" + fmt(it.precio) + "€</td></tr>";
          }).join("") + "</tbody></table></div></div>";
      });
      if (sinProv.length) {
        html += '<div class="alert alert-danger"><strong>Vinos sin proveedor asignado:</strong><ul class="mb-0 mt-2">' +
          sinProv.map(function (it) { return "<li>" + esc(it.vino) + " (stock: " + fmt(it.stock) + ", mín: " + it.minimo + ")</li>"; }).join("") +
          "</ul></div>";
      }
      html += '<form data-demo-analizar><button type="submit" class="btn btn-lg btn-warning"><i class="bi bi-robot"></i> Generar Pedidos Borrador</button> ' +
              '<a href="index.html" class="btn btn-lg btn-outline-secondary">Cancelar</a></form>';
    }
    h2.insertAdjacentHTML("afterend", html);

    document.addEventListener("submit", function (e) {
      if (!e.target.hasAttribute("data-demo-analizar")) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      var ids = Object.keys(PEDIDOS).concat(Object.keys(estado.nuevos)).map(Number);
      var siguiente = Math.max.apply(null, ids.concat([0])) + 1;
      orden.forEach(function (pid) {
        var g = grupos[pid];
        estado.nuevos[siguiente++] = {
          estado: "borrador", proveedor: g.proveedor.nombre, email: g.proveedor.email, contacto: g.proveedor.contacto,
          fecha: Date.now(),
          lineas: g.lineas.map(function (it) { return { vino: it.vino, sugerida: it.sugerida, final: null, precio: it.precio }; })
        };
      });
      guardar(estado);
      var msg = "Análisis completado. Se han generado " + orden.length + " pedido(s) borrador.";
      if (sinProv.length) msg += " Sin proveedor: " + sinProv.map(function (it) { return it.vino; }).join(", ");
      sessionStorage.setItem("demo-mensaje", msg);
      location.href = "pedidos.html";
    }, true);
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
