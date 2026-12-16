"""Carga los datos inventados en una COPIA TEMPORAL de SoMeliaR, con base de datos nueva.

Uso:  python tools/cargar_datos.py <ruta a SoMeliaR> <carpeta temporal>

- Copia el código de la app real sin db.sqlite3, media/ ni .git (la app real no se toca).
- Crea la base vacía (migrate) y carga tools/datos_demo.py a través de los modelos reales.
- Imprime recuentos y los vinos bajo mínimo, para comprobar que todo cuadra.
"""
import shutil
import subprocess
import sys
from datetime import timedelta
from pathlib import Path

ORIGEN, DESTINO = Path(sys.argv[1]), Path(sys.argv[2])
APP = DESTINO / "someliar"

if APP.exists():
    shutil.rmtree(APP)
shutil.copytree(ORIGEN, APP, ignore=shutil.ignore_patterns(".git", "db.sqlite3", "media", "__pycache__", "docs"))
subprocess.run([sys.executable, "manage.py", "migrate", "-v", "0"], cwd=APP, check=True)

sys.path.insert(0, str(APP))
sys.path.insert(0, str(Path(__file__).parent))
import os  # noqa: E402

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
import django  # noqa: E402

django.setup()
from django.utils import timezone  # noqa: E402

from bodega.models import Etiqueta, Movimiento, StockConfig, Vino  # noqa: E402
from core.models import Anotacion  # noqa: E402
from pedidos.models import LineaPedido, Pedido  # noqa: E402
from proveedores.models import Proveedor, VinoProveedor  # noqa: E402

import datos_demo as D  # noqa: E402

ahora = timezone.now()
hace = lambda dias: ahora - timedelta(days=dias)  # noqa: E731

etiquetas = {n: Etiqueta.objects.create(nombre=n, color=c) for n, c in D.ETIQUETAS}
proveedores = [Proveedor.objects.create(nombre=n, email=e, telefono=t, contacto=c, notas=no)
               for n, e, t, c, no in D.PROVEEDORES]

vendidas = {}
for i, _dias, botellas in D.VENTAS:
    vendidas[i] = vendidas.get(i, 0) + botellas

vinos = []
for i, (nombre, bodega, anada, familia, azucar, do, variedades, coste, carta, copa, central,
        (rest, bar, pisc), etqs, prov, stock, minimo, optimo, notas) in enumerate(D.VINOS):
    v = Vino.objects.create(
        nombre=nombre, bodega_nombre=bodega, anada=anada, familia=familia, azucar=azucar,
        denominacion_origen=do, variedades=variedades, precio_coste=coste, precio_carta=carta,
        es_copa=copa is not None, precio_copa=copa or 0, via_coupa=central,
        en_canitas=bool(rest), en_ene=bool(bar), en_pool=bool(pisc), notas=notas)
    v.etiquetas.set([etiquetas[e] for e in etqs])
    StockConfig.objects.create(vino=v, stock_minimo=minimo, stock_optimo=optimo)
    VinoProveedor.objects.create(vino=v, proveedor=proveedores[prov], precio=coste, es_principal=True)
    m = Movimiento.objects.create(vino=v, tipo="entrada", cantidad=stock + vendidas.get(i, 0),
                                  notas="Inventario inicial")
    Movimiento.objects.filter(pk=m.pk).update(fecha=hace(30))
    vinos.append(v)

for i, dias, botellas in D.VENTAS:
    m = Movimiento.objects.create(vino=vinos[i], tipo="salida", cantidad=-botellas, notas="Venta")
    Movimiento.objects.filter(pk=m.pk).update(fecha=hace(dias))

for prov, estado, dias, ia, notas, lineas in D.PEDIDOS:
    p = Pedido.objects.create(proveedor=proveedores[prov], estado=estado, generado_por_ia=ia, notas=notas)
    Pedido.objects.filter(pk=p.pk).update(fecha_creacion=hace(dias))
    for vi, sugerida, final in lineas:
        LineaPedido.objects.create(pedido=p, vino=vinos[vi], cantidad_sugerida=sugerida,
                                   cantidad_final=final, precio_unitario=vinos[vi].precio_coste)

for texto, prioridad, dias, resuelta in D.ANOTACIONES:
    a = Anotacion.objects.create(texto=texto, prioridad=prioridad, resuelta=resuelta)
    Anotacion.objects.filter(pk=a.pk).update(fecha=hace(dias))

# Comprobación: el stock calculado por la app real debe ser el que dice datos_demo.py
errores = [v.nombre for v, fila in zip(vinos, D.VINOS) if v.stock_actual != fila[14]]
print(f"Etiquetas {Etiqueta.objects.count()} · Proveedores {Proveedor.objects.count()} · "
      f"Vinos {Vino.objects.count()} · Movimientos {Movimiento.objects.count()} · "
      f"Pedidos {Pedido.objects.count()} ({LineaPedido.objects.count()} líneas) · "
      f"Anotaciones {Anotacion.objects.count()}")
print("Stock que no cuadra:", errores or "ninguno")
print("Bajo mínimo:", ", ".join(f"{v.nombre} ({v.stock_actual}/{v.stock_config.stock_minimo})"
                                for v in vinos if v.bajo_minimo))
