// Demo de SoMeliaR: nada sale del navegador. Enlaces con candado y formularios avisan en vez de enviar.
(function () {
  var LANG = localStorage.getItem("someliar-demo-lang") === "en" ? "en" : "es";
  function L(es, en) { return LANG === "en" ? en : es; }
  var banner = document.createElement("div");
  banner.className = "demo-banner";
  banner.textContent = L("Demo con datos inventados · Los cambios no se guardan en ningún servidor",
                         "Demo with made-up data · Nothing is saved on any server") + " ";
  var idioma = document.createElement("span");
  idioma.className = "demo-lang";
  [["es", "ES", "Ver en castellano"], ["en", "EN", "View in English"]].forEach(function (o, i) {
    if (i) idioma.appendChild(document.createTextNode("|"));
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = o[1];
    if (o[0] === LANG) { b.className = "activo"; b.setAttribute("aria-pressed", "true"); }
    else {
      b.title = o[2];
      b.addEventListener("click", function () {
        localStorage.setItem("someliar-demo-lang", o[0]);
        location.reload();
      });
    }
    idioma.appendChild(b);
  });
  banner.appendChild(idioma);
  document.body.prepend(banner);

  // Pie: el origen del proyecto y los enlaces (el menú lateral de la app ya trae GitHub y LinkedIn; se añade el CV)
  var CV = "https://fvilpaz.github.io/cv/";
  var credito = document.querySelector(".sidebar-credit-links");
  if (credito) credito.insertAdjacentHTML("beforeend",
    '<a href="' + CV + '" target="_blank" rel="noopener"><i class="bi bi-file-earmark-person"></i> CV</a>');
  var principal = document.querySelector("main.app-main") || document.body;
  principal.insertAdjacentHTML("beforeend",
    '<footer class="demo-footer">' +
    '<p>Empezó como una broma para un compañero y acabó teniendo uso real en la bodega. Está en una fase temprana.</p>' +
    '<p class="demo-footer-links"><a href="https://github.com/fvilpaz" target="_blank" rel="noopener">GitHub</a>' +
    '<a href="https://www.linkedin.com/in/fernando-vilas-paz-1626901a9" target="_blank" rel="noopener">LinkedIn</a>' +
    '<a href="' + CV + '" target="_blank" rel="noopener">CV</a></p></footer>');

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
      b.dataset.familia = b.textContent.trim();   // el nombre original, aunque luego se traduzca
      b.addEventListener("click", function (e) {
        e.preventDefault();
        familia = b.dataset.familia;
        botones.forEach(function (x) {
          var activo = x === b;
          x.classList.toggle("btn-dark", activo);
          x.classList.toggle("btn-outline-dark", !activo);
        });
        filtrar();
      });
    });
    var deHash = decodeURIComponent((location.hash.match(/familia=([^&]+)/) || [])[1] || "");
    botones.forEach(function (b) { if (deHash && b.textContent.trim() === deHash) b.click(); });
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
    capa.querySelector("p").textContent = v.nombre + L(" · stock actual: ", " · current stock: ") + fmt(stockDe(id)) + L(" uds.", " units");
    document.body.appendChild(capa);
    capa.querySelector("input").focus();
    capa.addEventListener("click", function (e) {
      if (e.target === capa || e.target.hasAttribute("data-cerrar")) capa.remove();
    });
    capa.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      e.stopPropagation();
      var f = e.target;
      registrar(id, f.tipo.value, parseFloat(f.cantidad.value) || 0);
      capa.remove();
      alTerminar();
    });
  }

  // Un movimiento: cambia el stock, lo apunta en el historial del vino y avisa si baja del mínimo
  function registrar(id, tipo, n) {
    var v = VINOS[id], antes = stockDe(id), estabaBajo = bajo(id);
    var nuevo = tipo === "entrada" ? antes + n : tipo === "salida" ? Math.max(0, antes - n) : n;
    estado.stock[id] = nuevo;
    estado.movs = estado.movs || [];
    estado.movs.push({ id: id, tipo: tipo, cant: nuevo - antes, fecha: Date.now() });
    guardar(estado);
    if (bajo(id) && !estabaBajo) avisar("⚠️ " + v.nombre + L(" ha bajado del mínimo (", " is below minimum (") + v.minimo + L(" uds.)", " units)"));
    else avisar(L("Movimiento guardado: ", "Movement saved: ") + v.nombre + ", " + fmt(nuevo) + L(" uds.", " units"));
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-mov]");
    if (!b) return;
    e.preventDefault();
    abrirMovimiento(b.dataset.mov, function () {
      document.querySelectorAll('.row > [data-id="' + b.dataset.mov + '"]').forEach(pintar);
      if (enVino) fichaVino(enVino[1]);
    });
  });

  // --- Ficha de vino: stock, botón de movimiento e historial del visitante ---
  var enVino = location.pathname.match(/vino-(\d+)\.html$/);
  if (enVino && VINOS[enVino[1]]) {
    Array.prototype.forEach.call(document.querySelectorAll("a[data-locked]"), function (a) {
      if (/Registrar Movimiento/.test(a.textContent)) { a.removeAttribute("data-locked"); a.dataset.mov = enVino[1]; }
    });
    document.addEventListener("DOMContentLoaded", function () { fichaVino(enVino[1]); });
    // "Generar con IA": el texto que da la app cuando no hay clave de Gemini
    document.addEventListener("click", function (e) {
      if (!e.target.closest('[data-demo-hx-post*="/descripcion/"]')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      var caja = document.getElementById("descripcion-resultado");
      if (caja) caja.textContent = VINOS[enVino[1]].descripcion;
      avisar(L("En la demo no se llama a la IA: es el texto básico que da la app sin clave",
               "The demo doesn't call the AI: this is the app's basic text when it has no key"));
    }, true);
  }
  function fichaVino(id) {
    var num = document.querySelector("p.display-5");
    if (num) {
      num.textContent = fmt(stockDe(id));
      num.classList.toggle("text-danger", bajo(id));
      num.classList.toggle("text-success", !bajo(id));
      var tarjeta = num.closest(".card");
      if (tarjeta) tarjeta.classList.toggle("border-danger", bajo(id));
    }
    var cab = Array.prototype.find.call(document.querySelectorAll(".card-header"), function (h) {
      return /Últimos Movimientos|Latest Movements/.test(h.textContent);
    });
    var tbody = cab && cab.parentNode.querySelector("tbody");
    if (!tbody) return;
    tbody.querySelectorAll("[data-demo-mov]").forEach(function (r) { r.remove(); });
    var mios = (estado.movs || []).filter(function (m) { return m.id === id; });
    if (mios.length) {
      var vacia = tbody.querySelector("td[colspan]");
      if (vacia) vacia.parentNode.remove();
    }
    var color = { entrada: "bg-success", salida: "bg-danger", ajuste: "bg-secondary" };
    var nombre = { entrada: "Entrada", salida: "Salida", ajuste: "Ajuste" };
    mios.forEach(function (m) {
      tbody.insertAdjacentHTML("afterbegin", '<tr data-demo-mov><td>' + fecha(m.fecha) + '</td><td><span class="badge ' +
        color[m.tipo] + '">' + nombre[m.tipo] + "</span></td><td>" + (m.cant > 0 ? "+" : "") + fmt(m.cant) + "</td><td>Demo</td></tr>");
    });
  }

  // --- Movimiento rápido: el formulario de la app, guardando en el navegador ---
  document.addEventListener("submit", function (e) {
    if (e.target.id !== "form-rapido") return;
    e.preventDefault();
    e.stopImmediatePropagation();
    var f = e.target, id = f.querySelector("#vino-id-hidden").value;
    if (!VINOS[id]) { avisar(L("Elige un vino de la lista", "Pick a wine from the list")); return; }
    registrar(id, f.querySelector('input[name="tipo"]:checked').value, parseFloat(f.querySelector("#cantidad").value) || 0);
    f.querySelector("#buscador-vino").value = "";
    f.querySelector("#vino-id-hidden").value = "";
  }, true);

  // --- Dashboard: cifras, familias, gráfica y alertas con el stock del visitante ---
  // Se lanza al final, cuando ya están cargados los pedidos y la gráfica
  document.addEventListener("DOMContentLoaded", function () { if (document.getElementById("stockChart")) dashboard(); });
  function dashboard() {
    var ids = Object.keys(VINOS), alertas = ids.filter(bajo);
    var tarjetas = {};
    document.querySelectorAll("h5.card-title").forEach(function (h) {
      tarjetas[h.textContent.trim()] = h.parentNode.querySelector("p.display-6");
    });
    var pendientes = Object.keys(PEDIDOS).concat(Object.keys(estado.nuevos)).filter(function (id) {
      var e = pedidoDe(id).estado; return e === "borrador" || e === "pendiente";
    }).length;
    var valor = ids.reduce(function (t, id) { return t + stockDe(id) * VINOS[id].coste; }, 0);
    if (tarjetas["Bajo Mínimo"]) tarjetas["Bajo Mínimo"].textContent = alertas.length;
    if (tarjetas["Pedidos"]) tarjetas["Pedidos"].textContent = pendientes;
    if (tarjetas["Valor Stock"]) tarjetas["Valor Stock"].textContent = fmt(valor) + "€";

    var porFamilia = {};
    ids.forEach(function (id) {
      var f = porFamilia[VINOS[id].familia] = porFamilia[VINOS[id].familia] || { stock: 0, bajo: 0 };
      f.stock += stockDe(id);
      if (bajo(id)) f.bajo++;
    });
    document.querySelectorAll("tbody tr").forEach(function (fila) {
      var enlace = fila.querySelector("a"), celdas = fila.querySelectorAll("td");
      var f = enlace && porFamilia[enlace.textContent.trim()];
      if (!f || celdas.length < 4) return;
      enlace.removeAttribute("data-locked");
      enlace.setAttribute("href", "bodega.html#familia=" + encodeURIComponent(enlace.textContent.trim()));
      celdas[2].textContent = fmt(f.stock) + " uds.";
      celdas[3].innerHTML = f.bajo ? '<span class="badge bg-danger">' + f.bajo + "</span>" : celdas[3].innerHTML.replace(/<span class="badge bg-danger">\d+<\/span>/, "-");
    });
    var grafica = window.Chart && Chart.getChart && Chart.getChart("stockChart");
    if (grafica) {
      grafica.data.datasets[0].data = grafica.data.labels.map(function (l) { return porFamilia[l] ? porFamilia[l].stock : 0; });
      grafica.update();
    }
    var cab = Array.prototype.find.call(document.querySelectorAll(".card-header"), function (h) { return /Vinos Bajo Mínimo/.test(h.textContent); });
    var tbody = cab && cab.parentNode.querySelector("tbody");
    if (tbody) {
      tbody.innerHTML = alertas.map(function (id) {
        var v = VINOS[id], st = stockDe(id);
        return '<tr><td><a href="vino-' + id + '.html">' + esc(v.texto) + '</a></td><td><strong class="text-danger">' + fmt(st) +
          "</strong></td><td>" + v.minimo + "</td><td>" + fmt(v.minimo - st) + "</td></tr>";
      }).join("");
      cab.parentNode.classList.toggle("demo-oculto", !alertas.length);
    }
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
      var msg = L("Análisis completado. Se han generado " + orden.length + " pedido(s) borrador.",
                  "Analysis done. " + orden.length + " draft order(s) created.");
      if (sinProv.length) msg += L(" Sin proveedor: ", " No supplier: ") + sinProv.map(function (it) { return it.vino; }).join(", ");
      sessionStorage.setItem("demo-mensaje", msg);
      location.href = "pedidos.html";
    }, true);
  }

  // --- Inglés: diccionario (i18n/en.json → assets/en.js) + textos propios de la demo ---
  if (LANG === "en") {
    document.documentElement.lang = "en";
    var DICT = window.DEMO_EN || {};
    var EXTRA = {
      "Guardar": "Save", "Salida (venta)": "Out (sale)", "Ajuste (stock real)": "Adjustment (actual stock)",
      "Email al proveedor": "Email to the supplier", "Entendido": "Got it", "Demo": "Demo",
      "En la demo no se envía: este es el texto que recibiría el proveedor.": "Not sent in the demo: this is the text the supplier would receive.",
      "Empezó como una broma para un compañero y acabó teniendo uso real en la bodega. Está en una fase temprana.":
        "It started as a joke for a colleague and ended up being used for real in the cellar. It is at an early stage.",
      "CV": "CV", "A → Z": "A → Z", "Z → A": "Z → A",
      "Buenos días,": "Good morning,", "Buenas tardes,": "Good afternoon,", "Buenas noches,": "Good evening,"
    };
    Object.keys(EXTRA).forEach(function (k) { DICT[k] = EXTRA[k]; });
    var uno = function (p) {
      var nums = [], clave = p.replace(/\d+(?:[.,]\d+)?/g, function (m) { nums.push(m); return "{n}"; });
      var en = DICT[clave];
      return en == null ? null : en.replace(/\{n\}/g, function () { return nums.shift(); });
    };
    var traducir = function (texto) {
      var limpio = texto.replace(/\s+/g, " ").trim();
      if (!limpio) return null;
      var entero = uno(limpio);
      if (entero != null) return entero;
      var partes = limpio.split(" — "), cambio = false;
      partes = partes.map(function (p) { var t = uno(p.trim()); if (t != null) { cambio = true; return t; } return p; });
      return cambio ? partes.join(" — ") : null;
    };
    var nodo = function (n) {
      if (n.nodeType === 3) {
        var padre = n.parentNode && n.parentNode.nodeName;
        if (padre === "SCRIPT" || padre === "STYLE" || padre === "PRE") return;
        var t = traducir(n.data);
        if (t != null) {
          var m = n.data.match(/^(\s*)[\s\S]*?(\s*)$/);
          if (n.data !== m[1] + t + m[2]) n.data = m[1] + t + m[2];
        }
      } else if (n.nodeType === 1) {
        ["placeholder", "title", "aria-label"].forEach(function (a) {
          var v = n.getAttribute(a), t = v && traducir(v);
          if (t != null && t !== v) n.setAttribute(a, t);
        });
        for (var c = n.firstChild; c; c = c.nextSibling) nodo(c);
      }
    };
    var todo = function () {
      nodo(document.body);
      var t = traducir(document.title);
      if (t != null) document.title = t;
      var g = window.Chart && Chart.getChart && Chart.getChart("stockChart");
      if (g) { g.data.labels = g.data.labels.map(function (l) { return traducir(l) || l; }); g.update(); }
      new MutationObserver(function (cambios) {
        cambios.forEach(function (c) {
          if (c.type === "characterData") nodo(c.target);
          else c.addedNodes.forEach(nodo);
        });
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    };
    document.addEventListener("DOMContentLoaded", todo);
  }

  document.addEventListener("click", function (e) {
    var locked = e.target.closest("[data-locked]");
    if (locked) {
      e.preventDefault();
      avisar(L("🔒 No disponible en la demo", "🔒 Not available in the demo"));
      return;
    }
    var hx = e.target.closest("[data-demo-hx-get],[data-demo-hx-post]");
    if (hx) {
      e.preventDefault();
      avisar(L("🔒 No disponible en la demo", "🔒 Not available in the demo"));
    }
  }, true);

  document.addEventListener("submit", function (e) {
    if (e.target.closest(".demo-modal")) return;
    e.preventDefault();
    avisar(L("🔒 En la demo no se envían formularios", "🔒 Forms are not sent in the demo"));
  }, true);
})();
