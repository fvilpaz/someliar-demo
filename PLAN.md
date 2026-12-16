# PLAN — someliar-demo

Demo en vivo: https://fvilpaz.github.io/someliar-demo/

| # | Paso | Estado |
|---|---|---|
| 1 | **Datos inventados** (`tools/datos_demo.py`) y carga de prueba en una copia temporal de la app real | ✅ |
| 2 | **Generador**: pantallas estáticas desde las plantillas reales con esos datos | ✅ |
| 3 | **Bodega viva**: lista, ficha, «Registrar venta» que baja el stock y dispara la alerta de mínimo | ✅ |
| 4 | **Pedidos**: ver, crear desde las alertas; email al proveedor enseñado, no enviado | ✅ |
| 5 | **«Analizar stock»** con IA simulada y aviso | ✅ |
| 6 | Proveedores, anotaciones, dashboard; el resto con 🔒 | ✅ |
| 7 | 24 h en el navegador, ES/EN, pie (GitHub, LinkedIn, CV), móvil y tablet, GitHub Pages | ✅ |
| 8 | Enlazar la demo: CV, README del perfil de GitHub, AI Lounge y Proyectos de freeCodeCamp (foto de portada con el granate de la app, `#5a1e2b`) | ✅ |

## 💡 Aparcado
- **Paso 8, estado 16-dic:** CV ✅ (acec286), README del perfil ✅ (5bdf672), freeCodeCamp ✅ (puesto por Nando, foto `preview.png`), AI Lounge ✅ (SoMeliaR y Gestión Hostelería, en inglés, sin post «Shipped» en el feed).
- **Vídeos para Instagram y LinkedIn:** dos, uno a pantalla completa y otro en versión móvil, usando la app en inglés con subtítulos en castellano. Esperar a mejorar la app (la IA con lo de Fervis); la demo se regenera con `tools/generar.sh`.
- Mejorar la IA de SoMeliaR (la app real) con lo aprendido en Fervis. Decidir si va antes o después de la demo.

## CSS móvil y tablet

- **Tarjetas de la bodega** (visto por Nando el 16-dic-2026): arreglado en los dos lados el 16-dic
  (SoMeliaR 30c1819, demo b317ef6). 1 columna en móvil, 2 en tablet, 3 en escritorio; la fila de stock,
  etiquetas y precio se reparte sin partir el precio.
