# Memoria del Proyecto - Calculadora

## Estado Actual
- Calculadora científica + reloj digital en 3 archivos (`index.html`, `styles.css`, `app.js`), sin dependencias.
- Operaciones básicas (+, -, ×, ÷, %, ^) y científicas: sin, cos, tan (grados), √, log, ln, x², 1/x, π, e, paréntesis, +/-.
- Soporte de teclado: números, operadores, `^`, `(`, `)`, `.`, Enter/=, Backspace, Esc/C.
- Historial de hasta 20 cálculos (clic para reutilizar), botón Copiar y manejo de errores ("Error").
- Reloj local `HH:MM:SS` + fecha en español, actualizado cada segundo; UI oscura de instrumento de mesa con un solo chasis `.workspace` y panel de lectura `.bezel` compartido (lado a lado en escritorio, apilado con reloj arriba ≤760 px).

## Decisiones Importantes
- **Contraste de Fondo**: degradado radial (`#2c3e50` a `#000000`) para resaltar la calculadora y reducir fatiga visual.
- **Trigonometría en grados**: entrada del usuario en grados, convertidos a radianes internamente.
- **Expresión completa + evaluación controlada**: se abandonó el modelo de dos operandos para soportar paréntesis y funciones anidadas. `safeEvaluate` valida tokens y usa `new Function` con wrappers de `Math` inyectados, nunca código arbitrario directo.
- **Multiplicación implícita**: `2π`, `2sin(30)`, `2(3+4)` se convierten a `*` automáticamente.
- **Sin persistencia**: historial y reloj viven en memoria; evita restricciones de `localStorage` en `file://`.
- **Reloj nativo**: usa `Date` + `toLocaleDateString('es-ES')`, hora local del sistema, `padStart` y `tabular-nums` para evitar saltos; primer tick alineado al segundo y re-sincronización en `visibilitychange`/`focus`. Solo lectura.
- **Dirección visual**: instrumento de mesa (chasis anodizado + vidrio hundido + teclas con recorrido), tokens en `:root`, monoespaciada para lecturas y sans para controles, sin fuentes externas; una sola osadía (el panel `.bezel` con hora en verde-agua `#66d9c2`), sin etiquetas en mayúsculas ni tarjetas duplicadas.

## Errores a Evitar
- No usar `100-vh` (tipográfico) sino `100vh`.
- Evitar colores de fondo muy brillantes que compitan con los botones.
- No evaluar texto arbitrario sin validar tokens antes de pasarlo a `new Function`.
- `tan(90°)` debe devolver "Error" (comprobar `|cos| < 1e-12`).
- Tras evaluar (`=`), pulsar un operador debe continuar desde el resultado (`expression = resultado + operador`), no concatenar dígitos.
- No poner `aria-live` en el reloj (anunciaría cada segundo) ni `min-height: 100vh` en el calculador móvil (ocultaría el reloj); `.workspace` usa `min-height: 100vh` con `grid-auto-rows: 1fr` en los botones.
