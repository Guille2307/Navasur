# Cambio: Fichas de detalle para Recetas y momentos

- Fecha: 2026-12-17
- Autor/agente: Claude (Claude Code)
- Rama: develop
- Estado: Pendiente de validación de contenido por el cliente
- PR/issue: N/A
- Tipo: `feat`

## Objetivo

Que cada tarjeta de `/recetas` tenga su propia ficha y que el enlace diga lo que abre según su categoría: "Ver receta", "Ver momento" o "Ver aceite y otras locuras" (sin iconos).

## Alcance

- Incluido: 12 fichas (6 recetas, 3 momentos, 3 locuras) con ingredientes, pasos, tiempo/raciones/dificultad, toque Navasur, aceite recomendado y "También te puede gustar" con piezas de la misma categoría. Se reutiliza el diseño de la ficha de receta existente (Content Master 09: "plantilla reutilizable con vídeo, favoritos, compartir y recetas relacionadas").
- No incluido: vídeo de receta, favoritos/compartir reales (siguen siendo maquetas sin backend), nuevas fotos (se usan las de las tarjetas).

## Archivos y áreas afectadas

- `apps/web/src/app/recipes.data.ts`: nuevo banco editorial tipado (slug, categoría, imagen, contenido, producto recomendado) y textos por categoría.
- `apps/web/src/app/pages/recipes.page.ts`: las tarjetas salen del banco editorial y todas enlazan a su ficha con el texto de su categoría.
- `apps/web/src/app/pages/recipe-detail.page.ts`: la ficha pasa a ser genérica y se alimenta por `:slug`.
- `apps/web/src/app/app.routes.ts`: `recetas/:slug` con `canMatch` (un slug inexistente cae en la redirección a inicio) y título por ficha. `/recetas/ensalada-pasta` se mantiene.
- `apps/web/src/styles.scss`: foto principal de la ficha, párrafo de entrada y bloque de relacionadas.
- `apps/web/src/app/recipes.spec.ts`: tests de textos de enlace, rutas y ficha.

## Documentación y decisiones

- Referencia de contenido: `NAVASUR_Web_Content_Master.docx` (apartados 08 y 09). La ensalada de pasta conserva literalmente su texto del Content Master. El resto es contenido propio, redactado tomando como referencia recetas tradicionales publicadas (no se copian textos).
- "Se parece a la de cuenta": se interpretó como la ficha de receta existente (la página Mi cuenta solo tiene dos bloques de texto). Pendiente de confirmar con el cliente.
- Fuentes consultadas como referencia:
  - Migas: Directo al Paladar, "Cómo hacer migas manchegas al estilo tradicional" y "Migas del pastor".
  - Salmorejo: Directo al Paladar, "Receta de salmorejo cordobés tradicional"; El Corte Inglés, "Salmorejo cordobés tradicional".
  - Hummus: Directo al Paladar, "Cómo hacer hummus casero de garbanzos"; ¡Hola! Cocina, "El mejor hummus casero paso a paso".
  - Helado con AOVE: Directo al Paladar, "postre exprés favorito de Dua Lipa"; Food Republic, "olive oil and sea salt on vanilla ice cream".
  - Chocolate y AOVE: Directo al Paladar, "Merienda de pan con chocolate"; ckbk, "Chocolate tostada with olive oil and flaky salt".
  - Sal negra: El Español Cocinillas, "Kala Namak, la sal negra del Himalaya que sabe a huevo duro"; Wikipedia, "Kala namak".
  - Ensalada de tomate, burrata con tomate y los momentos: elaboración propia sobre preparaciones de uso común.

## Pendiente de validación del cliente

- Todas las cantidades, tiempos, raciones y dificultades salvo la ensalada de pasta.
- El aceite recomendado de cada ficha (asignado por criterio: aCero para crudos y sabores intensos, Edición Limitada para platos de compartir, Formatos familiares para cocinar a diario).
- "AOVE y sal negra del Himalaya": se ha interpretado como kala namak (sabor sulfuroso, a huevo). Si se refiere a otra sal negra (p. ej. de lava), hay que cambiar el texto.
- Migas: versión con chorizo, panceta y pimiento. Puede preferirse otra versión regional (andaluza, de Jaén).

## Seguridad

- Sin entradas externas nuevas. Contenido estático.

## Datos y configuración

- Migración necesaria: No.
- Variables nuevas o modificadas: ninguna.
- Imágenes: se reutilizan las de las tarjetas, ya publicadas en R2 development.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `OK` | `npx ng build` en clon del contenedor |
| Build API | `NO EJECUTADA` | sin cambios en la API |
| Tests | `OK` | `npx ng test --watch=false`: 3 ficheros, 11 tests |
| Health/flujo funcional | ver despliegue | navasur-development.netlify.app |

## Despliegue

- Entorno previsto: `development`
- Commit/deploy: push a `develop`, CI despliega a Netlify development.
- Rollback: revertir el commit.

## Riesgos y siguientes pasos

- Para producción, las imágenes de las tarjetas deben estar también en el bucket de producción.
- Siguiente paso posible: completar el resto del banco editorial del Content Master (patatas asadas, gazpacho, cena para dos, palomitas con AOVE…).
