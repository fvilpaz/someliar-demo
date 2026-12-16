# SESSIONS — someliar-demo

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
- **Decidido:** SoMeliaR pasa a privado (su `db.sqlite3` tenía emails reales de Meliá y proveedores). La demo va
  aparte, pública, con datos inventados; nombre SoMeliaR; castellano e inglés.
- **Aprendido:** borrar un archivo no lo quita del historial de git; hacer el repo privado sí lo oculta.
- **Siguiente:** paso 1, datos inventados.
