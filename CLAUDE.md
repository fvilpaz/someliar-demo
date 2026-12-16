# someliar-demo — demo pública (estática) de SoMeliaR

Escaparate de **SoMeliaR** (gestión de bodega de hotel con IA). La app real es Django y su repositorio
(`fvilpaz/SoMeliaR`) es **privado** desde el 16-dic-2026 porque su base de datos tenía datos reales.
Esta demo va en GitHub Pages: sin servidor, sin base de datos y con **datos inventados**.

Misma receta que `gestion-hosteleria-demo`: los datos inventados se cargan en **la app real** (una copia
temporal, fuera del repo) y de ahí se generan las pantallas. Por eso la demo es fiel.

## Decisiones que NO se tocan (16-dic-2026)
| Tema | Decisión |
|---|---|
| Datos | **Todo inventado**: vinos, bodegas, proveedores, pedidos. Ni una fila de la base real. Emails `@ejemplo.com`. |
| Nombres | Se mantiene **SoMeliaR**. Sin «Meliá», sin «Coupa», sin logos reales. Hotel: «Hotel Demo». |
| Puntos de venta | Los campos reales `en_canitas` / `en_ene` / `en_pool` se enseñan como **Restaurante / Bar / Piscina**. |
| Canal corporativo | `via_coupa` se enseña como **«Central de compras»**. |
| IA (Gemini) | **Simulada**: respuestas preparadas, con aviso. Nunca una clave de API en la demo. |
| Emails a proveedor | Se enseñan, **no se envían**. |
| Lo que no funciona | «🔒 No disponible en la demo», sin entrar. |
| Datos del visitante | Solo en su navegador, **24 h** desde su primer cambio. |
| Idiomas | **Castellano e inglés.** |
| Privacidad | Aquí no entra código de servidor, claves, `db.sqlite3` ni `media/` de la app real. |

## Estructura
```
someliar-demo/
├── CLAUDE.md, PLAN.md, SESSIONS.md
└── tools/
    ├── datos_demo.py    ← los datos inventados (mismos campos que los modelos reales)
    └── cargar_datos.py  ← copia temporal de SoMeliaR + base nueva + carga + recuentos
```

## Forma de trabajar
Metodología de Nando (`Nando.md`, `Metodologia.md`): un paso cada vez, se ve funcionando, un commit por paso.
**Push solo con su sí expreso.** La app real vive en `D:\Fernando\Coding\github\SoMeliaR` y **no se toca** desde aquí.
