# SESSIONS — someliar-demo

## 16-dic-2026 · Paso 7: móvil, tablet y GitHub Pages
- **Hecho:** selector ES | EN con el idioma actual resaltado (antes el botón decía el idioma de destino y confundía).
  Tarjetas de la bodega arregladas en SoMeliaR y en la demo. Sin desbordes en 14 pantallas a 360 y 768 px
  (control: un elemento de 600 px sí se detecta). GitHub Pages activo desde `main`, raíz:
  https://fvilpaz.github.io/someliar-demo/ (200, con el arreglo de tarjetas ya servido).
- **Aprendido:** dos nombres de página mal puestos daban «bien» sin cargar nada; comprobar que existen antes de fiarse.
  En el móvil, recargar a fondo tras un cambio: guarda la versión anterior.
- **Siguiente:** paso 8, enlazar la demo (CV, README del perfil, AI Lounge, freeCodeCamp con foto granate).

## 16-dic-2026 · Paso 1: datos inventados
- **Hecho:** `tools/datos_demo.py` (39 vinos de las 13 familias, 6 proveedores, 5 etiquetas, 3 pedidos, 4 anotaciones,
  15 ventas) y `tools/cargar_datos.py`, que los carga en una copia temporal de SoMeliaR con base nueva.
  Verificado: el stock que calcula la app real cuadra con el previsto en los 39 vinos; 10 quedan bajo mínimo
  (para que salten alertas). Control: con una cifra esperada falsa, el comprobador avisa de todos.
  Ningún nombre de vino ni de proveedor coincide con la base real.
- **Decidido:** demo de la app tal cual; la mejora de la IA (lo aprendido en Fervis) irá después y la demo se regenera.
- **Aprendido:** un control tiene que cambiar solo lo que se comprueba; si cambia también el dato de entrada, «cuadra» igual.
- **Siguiente:** paso 2, el generador de pantallas estáticas.

## 16-dic-2026 · Arranque
- **Hecho:** repo creado; plan en 8 pasos.
- **Decidido:** SoMeliaR pasa a privado (su `db.sqlite3` tenía datos reales). La demo va
  aparte, pública, con datos inventados; nombre SoMeliaR; castellano e inglés.
- **Aprendido:** borrar un archivo no lo quita del historial de git; hacer el repo privado sí lo oculta.
- **Siguiente:** paso 1, datos inventados.
