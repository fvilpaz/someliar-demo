"""Datos INVENTADOS para la demo de SoMeliaR.

Mismos campos que los modelos reales (bodega, proveedores, pedidos, core).
Bodegas, vinos, proveedores y personas son ficticios. Emails @ejemplo.com.
Las fechas van en días hacia atrás desde hoy («dias»), para que la demo siempre parezca reciente.
"""

HOTEL = "Hotel Demo"

# Etiquetas: (nombre, color Bootstrap)
ETIQUETAS = [
    ("Ecológico", "success"),
    ("Recomendado", "primary"),
    ("Edición limitada", "warning"),
    ("Maridaje pescado", "info"),
    ("Maridaje carne", "danger"),
]

# Proveedores: (nombre, email, teléfono, contacto, notas)
PROVEEDORES = [
    ("Central de compras", "pedidos@central.ejemplo.com", "", "Departamento de compras",
     "Canal corporativo: los vinos marcados se piden por aquí."),
    ("Vinos del Sur Distribución", "comercial@vinosdelsur.ejemplo.com", "600 000 101", "Lucía Marín",
     "Reparto martes y viernes."),
    ("Bodegas Selectas Norte", "ventas@selectasnorte.ejemplo.com", "600 000 102", "Andrés Iglesias", ""),
    ("Maison Bulles Import", "contact@bulles.ejemplo.com", "600 000 103", "Claire Dubois",
     "Champagne y espumosos internacionales. Pedido mínimo 12 botellas."),
    ("Cava & Copa", "hola@cavaycopa.ejemplo.com", "600 000 104", "Marta Soler", ""),
    ("Grandes Pagos Gourmet", "info@grandespagos.ejemplo.com", "600 000 105", "Pablo Ruiz",
     "Grandes tintos y añadas antiguas. Consultar disponibilidad."),
]

# Vinos: nombre, bodega, añada, familia, azúcar, D.O., variedades, coste, carta,
#        copa (precio o None), central_compras, (restaurante, bar, piscina),
#        etiquetas, proveedor principal, stock_actual, stock_minimo, stock_optimo, notas
V = lambda *a: a  # noqa: E731  (tupla con nombre corto para que la tabla se lea mejor)
VINOS = [
    # Burbujas nacional
    V("Brisa de Mar Brut Nature", "Cavas Alcor", 2021, "espumoso_nac", "Brut Nature", "Cava", "Macabeo, Xarel·lo, Parellada",
      7.80, 28.00, 6.50, True, (1, 1, 1), ["Recomendado"], 0, 30, 12, 36, "El más vendido en piscina."),
    V("Alcor Reserva Brut", "Cavas Alcor", 2019, "espumoso_nac", "Brut", "Cava", "Xarel·lo, Chardonnay",
      11.20, 38.00, None, True, (1, 1, 0), [], 0, 14, 6, 18, ""),
    V("Corpinnat Terra Alta", "Celler Vinyes Altes", 2018, "espumoso_nac", "Extra Brut", "Corpinnat", "Xarel·lo",
      16.50, 52.00, None, False, (1, 0, 0), ["Ecológico"], 4, 5, 6, 12, ""),
    # Champagne
    V("Champagne Lumière Brut", "Maison Lumière", None, "champagne", "Brut", "Champagne", "Pinot Noir, Chardonnay, Meunier",
      29.00, 95.00, 16.00, False, (1, 1, 1), ["Recomendado"], 3, 18, 6, 18, ""),
    V("Lumière Rosé", "Maison Lumière", None, "champagne", "Brut Rosé", "Champagne", "Pinot Noir, Chardonnay",
      38.00, 120.00, None, False, (1, 1, 0), [], 3, 4, 4, 10, "Se agota en verano."),
    V("Clos des Étoiles Blanc de Blancs", "Maison Étoiles", 2015, "champagne", "Extra Brut", "Champagne", "Chardonnay",
      72.00, 210.00, None, False, (1, 0, 0), ["Edición limitada"], 5, 6, 2, 6, ""),
    # Burbujas internacional
    V("Prosecco Valle d'Oro", "Cantina Valle d'Oro", None, "espumoso_int", "Extra Dry", "Prosecco DOC", "Glera",
      6.40, 26.00, 5.50, False, (0, 1, 1), [], 4, 20, 12, 30, ""),
    V("Crémant de Loire Rive", "Domaine de la Rive", None, "espumoso_int", "Brut", "Crémant de Loire", "Chenin Blanc",
      10.50, 36.00, None, False, (1, 0, 0), [], 4, 7, 6, 12, ""),
    # Blanco nacional
    V("Albariño Ría Serena", "Adega Ría Serena", 2023, "blanco_nac", "", "Rías Baixas", "Albariño",
      8.90, 32.00, 7.00, True, (1, 1, 1), ["Maridaje pescado", "Recomendado"], 0, 24, 12, 36, ""),
    V("Godello Piedra Gris", "Bodega Piedra Gris", 2022, "blanco_nac", "", "Valdeorras", "Godello",
      10.20, 36.00, None, False, (1, 0, 0), ["Maridaje pescado"], 1, 5, 6, 12, ""),
    V("Verdejo Campo Abierto", "Bodegas Campo Abierto", 2023, "blanco_nac", "", "Rueda", "Verdejo",
      5.60, 24.00, 5.00, True, (1, 1, 1), [], 0, 40, 18, 48, "Vino de la casa por copas."),
    V("Txakoli Itsaso", "Itsaso Upategia", 2023, "blanco_nac", "", "Getariako Txakolina", "Hondarrabi Zuri",
      9.40, 34.00, None, False, (1, 1, 0), [], 1, 3, 6, 12, ""),
    V("Blanco de Barrica Encina", "Bodegas Encina Vieja", 2021, "blanco_nac", "", "Rioja", "Viura, Malvasía",
      14.80, 48.00, None, False, (1, 0, 0), ["Ecológico"], 2, 8, 4, 10, ""),
    # Blanco internacional
    V("Riesling Kabinett Sonnenhang", "Weingut Sonnenhang", 2022, "blanco_int", "Semiseco", "Mosel", "Riesling",
      12.50, 44.00, None, False, (1, 0, 0), [], 4, 6, 4, 10, ""),
    V("Sancerre Les Cailloux", "Domaine des Cailloux", 2022, "blanco_int", "", "Sancerre", "Sauvignon Blanc",
      17.90, 58.00, None, False, (1, 0, 0), ["Maridaje pescado"], 4, 2, 4, 10, ""),
    V("Chablis Premier Cru Montée", "Domaine Montée", 2021, "blanco_int", "", "Chablis 1er Cru", "Chardonnay",
      26.00, 82.00, None, False, (1, 0, 0), [], 4, 5, 3, 8, ""),
    # Tinto nacional
    V("Crianza Viña Alta", "Bodegas Viña Alta", 2020, "tinto_nac", "", "Rioja", "Tempranillo, Garnacha",
      7.40, 29.00, 6.00, True, (1, 1, 0), ["Maridaje carne"], 0, 26, 12, 36, ""),
    V("Ribera Páramo Roble", "Bodegas Páramo", 2021, "tinto_nac", "", "Ribera del Duero", "Tinto Fino",
      8.10, 31.00, 6.50, True, (1, 1, 0), [], 0, 9, 12, 36, ""),
    V("Garnacha Sierra Vieja", "Celler Sierra Vieja", 2020, "tinto_nac", "", "Priorat", "Garnacha, Cariñena",
      19.50, 62.00, None, False, (1, 0, 0), ["Ecológico"], 2, 6, 4, 10, ""),
    V("Mencía Las Pizarras", "Bodega Las Pizarras", 2021, "tinto_nac", "", "Bierzo", "Mencía",
      11.30, 39.00, None, False, (1, 0, 0), [], 2, 7, 6, 12, ""),
    V("Tinto Joven Lagar", "Bodegas Lagar Nuevo", 2023, "tinto_nac", "", "La Mancha", "Tempranillo",
      4.20, 19.00, 4.50, True, (0, 1, 1), [], 0, 15, 12, 36, ""),
    V("Monastrell Tierra Roja", "Bodegas Tierra Roja", 2021, "tinto_nac", "", "Jumilla", "Monastrell",
      9.60, 33.00, None, False, (1, 0, 0), [], 1, 4, 6, 12, ""),
    # Tinto internacional
    V("Malbec Altura Andina", "Bodega Altura Andina", 2021, "tinto_int", "", "Mendoza", "Malbec",
      10.80, 38.00, None, False, (1, 1, 0), ["Maridaje carne"], 1, 11, 6, 12, ""),
    V("Pinot Noir Collines", "Domaine des Collines", 2020, "tinto_int", "", "Bourgogne", "Pinot Noir",
      21.00, 68.00, None, False, (1, 0, 0), [], 4, 3, 4, 8, ""),
    V("Chianti Classico Poggio", "Fattoria Poggio Lungo", 2019, "tinto_int", "", "Chianti Classico", "Sangiovese",
      14.20, 47.00, None, False, (1, 0, 0), [], 4, 6, 4, 10, ""),
    # Grandes tintos
    V("Gran Reserva Viña Alta", "Bodegas Viña Alta", 2012, "grandes_tintos", "", "Rioja", "Tempranillo, Graciano",
      34.00, 110.00, None, False, (1, 0, 0), ["Edición limitada"], 5, 6, 3, 6, ""),
    V("Páramo Pago Único", "Bodegas Páramo", 2016, "grandes_tintos", "", "Ribera del Duero", "Tinto Fino",
      58.00, 175.00, None, False, (1, 0, 0), ["Edición limitada"], 5, 2, 2, 6, "Asignación anual: 24 botellas."),
    V("Château Belvue", "Château Belvue", 2014, "grandes_tintos", "", "Saint-Émilion Grand Cru", "Merlot, Cabernet Franc",
      85.00, 260.00, None, False, (1, 0, 0), [], 5, 3, 2, 4, ""),
    # Rosado
    V("Rosado Pétalo", "Bodegas Campo Abierto", 2023, "rosado", "", "Navarra", "Garnacha",
      5.10, 23.00, 5.00, True, (1, 1, 1), [], 0, 8, 12, 30, "Sube mucho en verano."),
    V("Provence Rose Calanque", "Domaine Calanque", 2023, "rosado", "", "Côtes de Provence", "Grenache, Cinsault",
      12.80, 45.00, 9.00, False, (1, 1, 1), ["Recomendado"], 4, 10, 6, 18, ""),
    # Dulce
    V("Moscatel Dulce Aurora", "Bodegas Aurora", 2020, "dulce", "Dulce", "Málaga", "Moscatel de Alejandría",
      9.00, 34.00, 6.00, False, (1, 1, 0), [], 1, 7, 3, 8, ""),
    V("Sauternes Petit Or", "Château Petit Or", 2017, "dulce", "Dulce", "Sauternes", "Sémillon, Sauvignon Blanc",
      24.00, 75.00, None, False, (1, 0, 0), [], 4, 1, 2, 6, ""),
    # Generoso
    V("Fino Albero", "Bodegas Albero", None, "generoso", "Seco", "Jerez-Xérès-Sherry", "Palomino",
      6.20, 25.00, 4.00, True, (1, 1, 0), [], 0, 12, 6, 18, ""),
    V("Amontillado Viejo Albero", "Bodegas Albero", None, "generoso", "Seco", "Jerez-Xérès-Sherry", "Palomino",
      18.00, 58.00, None, False, (1, 0, 0), [], 1, 4, 2, 6, ""),
    V("Pedro Ximénez Solera", "Bodegas Albero", None, "generoso", "Dulce", "Montilla-Moriles", "Pedro Ximénez",
      14.50, 48.00, 7.00, False, (1, 1, 0), [], 1, 5, 2, 6, ""),
    # Fuera de carta
    V("Blanco Experimental Ánfora", "Celler Vinyes Altes", 2022, "fuera_carta", "", "Penedès", "Xarel·lo",
      22.00, 70.00, None, False, (1, 0, 0), ["Ecológico", "Edición limitada"], 2, 2, 0, 0, "Recomendación del sumiller."),
    V("Tinto Viñas Viejas 1998", "Bodegas Viña Alta", 1998, "fuera_carta", "", "Rioja", "Tempranillo",
      95.00, 290.00, None, False, (1, 0, 0), ["Edición limitada"], 5, 1, 0, 0, "Última botella."),
    # Vinos de propiedad
    V("Hotel Demo Blanco", "Bodegas Campo Abierto", 2023, "propiedad", "", "Rueda", "Verdejo, Sauvignon Blanc",
      4.80, 22.00, 4.50, True, (1, 1, 1), [], 0, 34, 24, 60, "Etiqueta propia del hotel."),
    V("Hotel Demo Tinto", "Bodegas Viña Alta", 2021, "propiedad", "", "Rioja", "Tempranillo",
      5.20, 24.00, 5.00, True, (1, 1, 1), [], 0, 20, 24, 60, "Etiqueta propia del hotel."),
]

# Pedidos: (índice proveedor, estado, días atrás, generado_por_ia, notas, [(índice vino, sugerida, final o None)])
PEDIDOS = [
    (0, "recibido", 21, False, "Reposición semanal.", [(0, 24, 24), (8, 12, 12), (16, 12, 18)]),
    (3, "enviado", 6, True, "", [(3, 12, None), (4, 6, None)]),
    (1, "borrador", 1, True, "Pendiente de revisar con el jefe de sala.", [(10, 6, None), (21, 6, None)]),
]

# Anotaciones del sumiller: (texto, prioridad, días atrás, resuelta)
ANOTACIONES = [
    ("Revisar temperatura de la cámara de blancos: marca 2 grados de más.", "urgente", 0, False),
    ("Proponer el Provence Rosé como copa del mes en piscina.", "moderado", 2, False),
    ("Cata con el equipo de sala el jueves: champagnes.", "normal", 4, False),
    ("Cambiar la descripción del Albariño en la carta.", "normal", 9, True),
]

# Ventas inventadas de los últimos días (índice vino, días atrás, botellas) para que haya historial
VENTAS = [
    (0, 1, 6), (0, 3, 8), (8, 1, 4), (8, 2, 5), (10, 0, 6), (10, 2, 7), (16, 1, 3), (17, 2, 4),
    (28, 0, 5), (28, 1, 6), (3, 2, 2), (29, 3, 3), (32, 1, 2), (37, 0, 6), (38, 1, 4),
]
