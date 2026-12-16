# PLAN — someliar-demo

| # | Paso | Estado |
|---|---|---|
| 1 | **Datos inventados** (`tools/datos_demo.py`) y carga de prueba en una copia temporal de la app real | ✅ |
| 2 | **Generador**: pantallas estáticas desde las plantillas reales con esos datos | 🔲 |
| 3 | **Bodega viva**: lista, ficha, «Registrar venta» que baja el stock y dispara la alerta de mínimo | 🔲 |
| 4 | **Pedidos**: ver, crear desde las alertas; email al proveedor enseñado, no enviado | 🔲 |
| 5 | **«Analizar stock»** con IA simulada y aviso | 🔲 |
| 6 | Proveedores, anotaciones, dashboard; el resto con 🔒 | 🔲 |
| 7 | 24 h en el navegador, ES/EN, pie (GitHub, LinkedIn, CV), móvil y tablet, GitHub Pages | 🔲 |
| 8 | Enlazar la demo: CV, README del perfil de GitHub, AI Lounge y Proyectos de freeCodeCamp (foto de portada con el granate de la app, `#5a1e2b`) | 🔲 |

## 💡 Aparcado
- Mejorar la IA de SoMeliaR (la app real) con lo aprendido en Fervis. Decidir si va antes o después de la demo.

## Pendiente de CSS (móvil, tablet en vertical y ventanas estrechas)

- **Tarjetas de la bodega:** al estrechar, la fila de stock + etiquetas (Copa, Central de compras) + precio se
  descoloca: las etiquetas se apilan y el precio cae debajo, desalineado. En la demo se nota más porque
  «Central de compras» es más largo que «Coupa», pero en la app real pasa igual con menos ancho. Arreglar en
  los dos lados (app real y demo). Visto por Nando el 16-dic-2026.

