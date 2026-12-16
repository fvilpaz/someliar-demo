"""Saca las pantallas de SoMeliaR (la copia temporal con datos inventados) como HTML estático.

Uso:  python tools/capturar.py <carpeta temporal de cargar_datos.py> <carpeta de salida>

Usa el cliente de pruebas de Django: no abre ningún servidor. Solo se generan las pantallas de ALLOWED;
cualquier otro enlace interno queda con candado (data-locked) y los formularios no envían a ningún sitio.
"""
import os
import re
import shutil
import sys
from collections import deque
from html import escape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit

APP = Path(sys.argv[1]) / "someliar"
OUT = Path(sys.argv[2])
sys.path.insert(0, str(APP))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

import django  # noqa: E402

django.setup()

from django.conf import settings  # noqa: E402
from django.contrib.auth import get_user_model  # noqa: E402
from django.test import Client  # noqa: E402

settings.ALLOWED_HOSTS.append("testserver")
BASE = "http://demo.invalid"
# (patrón de la ruta, nombre del archivo; {0} es el número de la ruta)
ALLOWED = [
    (r"/", "index.html"),
    (r"/bodega/", "bodega.html"),
    (r"/bodega/(\d+)/", "vino-{0}.html"),
    (r"/bodega/movimiento-rapido/", "movimiento-rapido.html"),
    (r"/proveedores/", "proveedores.html"),
    (r"/proveedores/(\d+)/", "proveedor-{0}.html"),
    (r"/pedidos/", "pedidos.html"),
    (r"/pedidos/(\d+)/", "pedido-{0}.html"),
    (r"/pedidos/historico/", "historico.html"),
    (r"/pedidos/analizar/", "analizar.html"),
    (r"/anotaciones/", "anotaciones.html"),
    (r"/ayuda/", "ayuda.html"),
]
CDN = ("https://cdn.jsdelivr.net/", "https://unpkg.com/")
pending, seen, assets = deque(), set(), set()


def page_for(path):
    for pattern, name in ALLOWED:
        found = re.fullmatch(pattern, path)
        if found:
            return name.format(*found.groups())
    return None


def link(url, current):
    """El archivo estático de un enlace interno, o None si esa pantalla no está en la demo (candado)."""
    parts = urlsplit(urljoin(BASE + current, url))
    if parts.query:  # filtros y búsquedas: en el paso 3 los hará el navegador
        return None
    name = page_for(parts.path)
    if name and parts.path not in seen:
        seen.add(parts.path)
        pending.append(parts.path)
    return name and name + (f"#{parts.fragment}" if parts.fragment else "")


def asset(url):
    if url.startswith(CDN):
        return url
    path = urlsplit(url).path
    if not path.startswith("/static/"):
        raise SystemExit(f"Recurso no previsto: {url}")
    assets.add(path.removeprefix("/static/"))
    return path.lstrip("/")


class Rewriter(HTMLParser):
    def __init__(self, current):
        super().__init__(convert_charrefs=False)
        self.current, self.out = current, []

    def tag(self, tag, attrs, end):
        new = dict(attrs)
        if tag == "input" and new.get("name") == "csrfmiddlewaretoken":
            new["value"] = ""
        for name in ("action", "formaction", "hx-get", "hx-post"):  # nada envía a ningún sitio
            if name in new:
                new["data-demo-" + name] = urlsplit(urljoin(BASE + self.current, new.pop(name) or "")).path
        if "src" in new and new["src"]:
            new["src"] = asset(new["src"])
        href = new.get("href")
        if href and tag == "link":
            new["href"] = asset(href)
        elif href and not href.startswith(("#", "mailto:", "tel:")) and not urlsplit(href).scheme:
            target = link(href, self.current)
            new["href"] = target or "#"
            if not target:
                new["data-locked"] = ""
        if new == dict(attrs):
            self.out.append(self.get_starttag_text())
            return
        text = "".join(f" {k}" if v is None else f' {k}="{escape(v)}"' for k, v in new.items())
        self.out.append(f"<{tag}{text}{end}>")

    def handle_starttag(self, tag, attrs):
        self.tag(tag, attrs, "")

    def handle_startendtag(self, tag, attrs):
        self.tag(tag, attrs, " /")

    def handle_endtag(self, tag):
        if tag == "head":
            self.out.append('<link rel="stylesheet" href="assets/demo.css">\n')
        if tag == "body":
            self.out.append('<script src="assets/vinos.js"></script>\n<script src="assets/pedidos.js"></script>\n<script src="assets/en.js"></script>\n<script src="assets/demo.js"></script>\n')
        self.out.append(f"</{tag}>")

    def handle_data(self, data):
        self.out.append(data)

    def handle_entityref(self, name):
        self.out.append(f"&{name};")

    def handle_charref(self, name):
        self.out.append(f"&#{name};")

    def handle_decl(self, decl):
        self.out.append(f"<!{decl}>")

    def handle_comment(self, data):
        pass  # los comentarios de las plantillas no hacen falta en la demo


# Puntos de venta y plataforma de compras reales del hotel → nombres inventados (elegidos por Nando)
NOMBRES_REALES = {"Cañitas": "Terraza", "EÑE": "Bistró", "Pool": "Piscina", "Coupa": "Central de compras",
                  "formato Meliá": "formato estándar", "Meliá": "del hotel"}


def anonimizar(html):
    for real, demo in NOMBRES_REALES.items():
        html = re.sub(rf"(?<![\w-]){real}(?![\w-])", demo, html)
    return html


def capture(client, path):
    response = client.get(path)
    if response.status_code != 200:
        raise SystemExit(f"{path} respondió {response.status_code}")
    rewriter = Rewriter(path)
    rewriter.feed(response.content.decode())
    rewriter.close()
    html = anonimizar("".join(rewriter.out))
    leftover = re.search(r'\s(?:href|src|action|hx-[a-z]+)="/[^"]*"', html)
    if leftover:
        raise SystemExit(f"{path}: queda una ruta absoluta: {leftover.group()}")
    return html


def write_vinos():
    """Datos mínimos de cada vino para que demo.js mueva el stock en el navegador."""
    import json
    from bodega.models import Vino
    vinos = {}
    from proveedores.models import VinoProveedor
    from pedidos.services import generar_descripcion_vino
    settings.GEMINI_API_KEY = ""  # la demo nunca llama a Gemini: usa el texto local de la app
    principal = {vp.vino_id: vp for vp in VinoProveedor.objects.filter(es_principal=True).select_related("proveedor")}
    for v in Vino.objects.filter(activo=True).select_related("stock_config"):
        config = getattr(v, "stock_config", None)
        vp = principal.get(v.pk)
        prov = vp and vp.proveedor
        vinos[v.pk] = {"nombre": v.nombre, "texto": str(v), "familia": v.get_familia_display(),
                       "stock": float(v.stock_actual), "descripcion": generar_descripcion_vino(v), "minimo": config.stock_minimo if config else None,
                       "optimo": config.stock_optimo if config else None,
                       "precio": float(vp.precio if vp else v.precio_coste), "coste": float(v.precio_coste),
                       "proveedor": prov and {"id": prov.pk, "nombre": prov.nombre, "email": prov.email,
                                              "contacto": prov.contacto or prov.email}}
    data = json.dumps(vinos, ensure_ascii=False)
    (OUT / "assets" / "vinos.js").write_text(f"window.DEMO_VINOS = {data};\n", encoding="utf-8")


ESTADOS = ["borrador", "pendiente", "enviado", "recibido"]


def write_pedidos(client):
    """Cada pedido en sus cuatro estados (pedido-N-estado.html) y sus líneas para demo.js."""
    import json
    from pedidos.models import Pedido
    pedidos = {}
    for pedido in Pedido.objects.select_related("proveedor"):
        original = pedido.estado
        for estado in ESTADOS:
            Pedido.objects.filter(pk=pedido.pk).update(estado=estado)
            html = capture(client, f"/pedidos/{pedido.pk}/")
            (OUT / f"pedido-{pedido.pk}-{estado}.html").write_text(html, encoding="utf-8")
            if pedido.generado_por_ia:  # molde para los pedidos que cree "Analizar stock" en la demo
                (OUT / f"pedido-nuevo-{estado}.html").write_text(html, encoding="utf-8")
        Pedido.objects.filter(pk=pedido.pk).update(estado=original)
        prov = pedido.proveedor
        pedidos[pedido.pk] = {
            "estado": original, "proveedor": prov.nombre, "contacto": prov.contacto or prov.email,
            "lineas": [{"vino": str(l.vino), "sugerida": l.cantidad_sugerida,
                        "final": l.cantidad_final, "precio": float(l.precio_unitario)}
                       for l in pedido.lineas.select_related("vino")],
        }
    data = json.dumps(pedidos, ensure_ascii=False)
    (OUT / "assets" / "pedidos.js").write_text(f"window.DEMO_PEDIDOS = {data};\n", encoding="utf-8")
    return len(pedidos) * len(ESTADOS)


class Textos(HTMLParser):
    """Recoge los textos visibles (y placeholder/title/aria-label) de una página para traducirlos."""
    SALTAR = {"script", "style"}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.textos, self.dentro = [], 0

    def handle_starttag(self, tag, attrs):
        if tag in self.SALTAR:
            self.dentro += 1
        for nombre, valor in attrs:
            if nombre in ("placeholder", "title", "aria-label") and valor:
                self.textos.append(valor)

    def handle_endtag(self, tag):
        if tag in self.SALTAR:
            self.dentro -= 1

    def handle_data(self, data):
        if not self.dentro:
            self.textos.append(data)


def write_textos():
    """i18n/textos.json: los textos de la interfaz, sin nombres propios ni cifras, para traducirlos a mano."""
    import json
    from bodega.models import Vino
    from proveedores.models import Proveedor
    propios = set()
    for v in Vino.objects.all():
        propios |= {v.nombre, str(v), v.bodega_nombre, v.denominacion_origen, v.variedades}
    for p in Proveedor.objects.all():
        propios |= {p.nombre, p.contacto, p.email, p.telefono}
    textos = set()
    for pagina in OUT.glob("*.html"):
        parser = Textos()
        parser.feed(pagina.read_text(encoding="utf-8"))
        for t in parser.textos:
            # Igual que demo.js: se parte por « — » y las cifras son huecos ({n})
            for parte in " ".join(t.split()).split(" — "):
                parte = parte.strip()
                if not parte or parte in propios or "@" in parte or parte.startswith("#"):
                    continue
                parte = re.sub(r"\d+(?:[.,]\d+)?", "{n}", parte)
                if re.search(r"[A-Za-zÁÉÍÓÚáéíóúÑñ]{2}", parte):
                    textos.add(parte)
    destino = Path(__file__).resolve().parent.parent / "i18n" / "textos.json"
    destino.parent.mkdir(exist_ok=True)
    destino.write_text(json.dumps(sorted(textos), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return len(textos)


def main():
    User = get_user_model()
    user = User.objects.filter(username="demo").first() or User.objects.create_superuser(
        "demo", password=None, first_name="Sumiller")
    client = Client()
    client.force_login(user)
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.iterdir():  # vacía el contenido, no la carpeta (puede estar servida)
        shutil.rmtree(old) if old.is_dir() else old.unlink()
    link("/", "/")
    pages = 0
    while pending:
        path = pending.popleft()
        (OUT / page_for(path)).write_text(capture(client, path), encoding="utf-8")
        pages += 1
    for name in sorted(assets):
        target = OUT / "static" / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(APP / "static" / name, target)
    shutil.copytree(Path(__file__).resolve().parent.parent / "assets", OUT / "assets")
    en = (Path(__file__).resolve().parent.parent / "i18n" / "en.json").read_text(encoding="utf-8")
    (OUT / "assets" / "en.js").write_text(f"window.DEMO_EN = {en.strip()};\n", encoding="utf-8")
    write_vinos()
    pages += write_pedidos(client)
    print(f"Textos para traducir: {write_textos()}")
    print(f"Generadas {pages} pantallas y {len(assets)} estáticos en {OUT}")


main()
