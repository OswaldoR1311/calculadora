# Memoria del Proyecto - Calculadora

## Estado Actual
- Versión inicial funcional con operaciones básicas y científicas (sin, cos, tan, sqrt, potencia).
- Interfaz responsiva con diseño oscuro (Dark Mode).
- Fondo del body actualizado a un degradado radial oscuro para mejor contraste.

## Decisiones Importantes
- **Contraste de Fondo**: Se cambió de un gris claro (`#f4f7f6`) a un degradado radial (`#2c3e50` a `#000000`) para resaltar la calculadora y reducir la fatiga visual.
- **Trigonometría**: Se mantiene el uso de grados para la entrada del usuario.

## Errores a Evitar
- No usar `100-vh` (error tipográfico corregido en `styles.css`) sino `100vh`.
- Evitar colores de fondo muy brillantes que compitan con los botones de la calculadora.
