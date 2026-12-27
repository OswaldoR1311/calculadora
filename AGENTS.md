# Instrucciones para Agentes de OpenCode

## Resumen del Repositorio
Una calculadora científica simple, sin dependencias, construida con HTML, CSS y JavaScript Vanilla.

## Estructura del Proyecto y Restricciones
- **Archivos**: Solo se permiten tres archivos de aplicación: `index.html`, `styles.css` y `app.js` (`AGENTS.md` y `MEMORY.md` son documentación del proyecto y no cuentan).
- **Sin Herramientas de Construcción**: No añadir frameworks, librerías ni compiladores. El proyecto debe funcionar abriendo `index.html` directamente en un navegador (sistema de archivos).
- **Idioma**: La interfaz de usuario y la documentación están en español.

## Flujo de Trabajo del Desarrollador
- **Vista Previa**: Abrir `index.html` con un navegador. En Windows, usar `start index.html`.
- **Pruebas**: Verificación manual en el navegador. 
    - Verificar aritmética básica: `+`, `-`, `*`, `/`.
    - Verificar funciones científicas: `sin`, `cos`, `tan`, `sqrt`, `^` (potencia).
    - **Nota**: Las funciones trigonométricas usan **Grados** (convertidos a Radianes internamente).
    - Verificar el reloj digital: hora local en formato `HH:MM:SS`, fecha en español, actualización cada segundo y apilamiento en móvil.

## Memoria
- Al empezar, lee `MEMORY.md` para conocer el estado del proyecto y las decisiones tomadas.
- Al terminar una tarea, actualizalo: estado actual, decisiones importantes(con su porqué) y errores a evitar.
- Mantelo breve (~Máximo 50 lineas): resume o elimina lo que ya no aporte.

## Detalles de Implementación Técnica
- **Lógica Matemática**: Utiliza los métodos del objeto `Math`. La trigonometría incluye la conversión de grados a radianes (`grados * Math.PI / 180`).
- **Estado de la UI**: Gestionado en `app.js` con `currentOperand`, `expression`, `justEvaluated` e `history`. El reloj es de solo lectura y se actualiza con `Date`/`Intl` nativos, alineado al segundo y re-sincronizado en `visibilitychange`/`focus` (sin librerías).
- **Diseño Responsivo**: Los estilos están optimizados para móviles usando CSS Grid y media queries en `styles.css`. Calculadora y reloj comparten un único chasis (`.workspace`) y un panel de lectura `.bezel`: lado a lado en escritorio, apilado (reloj arriba) en pantallas ≤760 px.

## Limites
- Actualizar `MEMORY.md` al terminar cada tarea.
