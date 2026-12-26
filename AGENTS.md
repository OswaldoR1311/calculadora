# Instrucciones para Agentes de OpenCode

## Resumen del Repositorio
Una calculadora científica simple, sin dependencias, construida con HTML, CSS y JavaScript Vanilla.

## Estructura del Proyecto y Restricciones
- **Archivos**: Solo se permiten tres archivos: `index.html`, `styles.css` y `app.js`.
- **Sin Herramientas de Construcción**: No añadir frameworks, librerías ni compiladores. El proyecto debe funcionar abriendo `index.html` directamente en un navegador (sistema de archivos).
- **Idioma**: La interfaz de usuario y la documentación están en español.

## Flujo de Trabajo del Desarrollador
- **Vista Previa**: Abrir `index.html` con un navegador. En Windows, usar `start index.html`.
- **Pruebas**: Verificación manual en el navegador. 
    - Verificar aritmética básica: `+`, `-`, `*`, `/`.
    - Verificar funciones científicas: `sin`, `cos`, `tan`, `sqrt`, `^` (potencia).
    - **Nota**: Las funciones trigonométricas usan **Grados** (convertidos a Radianes internamente).

## Memoria
- Al empezar, lee `MEMORY.md` para conocer el estado del proyecto y las decisiones tomadas.
- Al terminar una tarea, actualizalo: estado actual, decisiones importantes(con su porqué) y errores a evitar.
- Mantelo breve (~Máximo 50 lineas): resume o elimina lo que ya no aporte.

## Detalles de Implementación Técnica
- **Lógica Matemática**: Utiliza los métodos del objeto `Math`. La trigonometría incluye la conversión de grados a radianes (`grados * Math.PI / 180`).
- **Estado de la UI**: Gestionado a través de las variables `currentOperand`, `previousOperand` y `operation` en `app.js`.
- **Diseño Responsivo**: Los estilos están optimizados para móviles usando CSS Grid y media queries en `styles.css`.

## Limites
- Actualizar `MEMORY.md` al terminar cada tarea.
