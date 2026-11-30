# Portafolio de Daniel Iuit

Portafolio estático en español, con HTML, CSS y JavaScript. No necesita instalar paquetes ni compilar.

## Vista local

Abre `index.html` directamente o, desde esta carpeta, ejecuta:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Visita http://127.0.0.1:4173. El botón para copiar correo usa el portapapeles en HTTPS o localhost; cuando no está disponible, selecciona el correo para copiarlo manualmente.

## Personalización

- `index.html`: presentación, servicios, sobre mí, contacto y descripciones de proyectos.
- `style.css`: colores en `:root`, tipografía y diseño adaptable.
- `proyectos.js`: capturas, videos, textos alternativos y enlaces a demos.
- `galeria.js`: navegación de medios y visor accesible.
- `main.js`: copiar correo con alternativa si el navegador deniega el permiso.
- `mds-demo.css` y `mds-demo.js`: vistas interactivas de MDS Cotizador incluidas en `index.html`.
- `media/`: materiales reales de Flowy y Clima. Respeta las mayúsculas de `1.JPG` y `2.JPG`.

Para añadir un medio, agrega un objeto con `src`, `label` y `alt` en `proyectos.js`. En videos puedes agregar `poster`. Si un proyecto tiene una demo publicada, añade su URL en `demo`; en caso contrario el enlace permanece oculto.

## Mejoras incluidas

- Presentación orientada a pequeños negocios y proyectos personales con contenido real.
- Diseño adaptable, foco visible, navegación por teclado y respeto por movimiento reducido.
- Galerías reparadas: rutas de Clima correctas y videos de Flowy convertidos a MP4 H.264.
- Capturas WebP ligeras y videos que solo se descargan al reproducirse.
- Visor con cierre por Escape, control de errores y devolución del foco.
- Contacto por correo y opción de copiar la dirección.
- Favicon, descripción de búsqueda y metadatos de título para compartir.

Los originales `.mov` y `drake.png` se conservan en la copia del repositorio como respaldo, pero la página utiliza los archivos optimizados.

## MDS Cotizador

MDS aparece como proyecto destacado de escritorio, basado en la revisión del código de la versión 3.1.0 proporcionada por Daniel. La visualización es un recorrido ilustrativo creado para el portafolio, no una captura de la aplicación ni la ejecución del programa original.

Incluye vistas de resumen y gráfica de seis meses, una cotización de ejemplo y un recorrido por propuesta, orden, venta y cobro. Todos los datos son ficticios y están identificados como demostración. No guarda documentos, no registra operaciones y no procesa pagos. Los importes aceptados, realizados y cobrados representan etapas diferentes.

La distribución del portafolio no incluye el código fuente original de MDS ni sus datos predeterminados de empresa. Para modificar los ejemplos visuales, edita los paneles MDS de `index.html` y los datos de `mds-demo.js`, conservando los avisos de demostración.

## Publicación

Estos archivos se pueden publicar en GitHub Pages sin un paso de compilación. El contenido del sitio está en la raíz del repositorio; la rama de publicación es `main`. El paquete ZIP de distribución incluye los archivos de publicación, esta guía y los medios optimizados.

## Verificación

Se comprobaron sintaxis JavaScript, rutas exactas de archivos, estructura HTML, referencias accesibles, anclas, filtrado de URLs y alternativas del portapapeles. También se revisaron la presentación en computadora y móvil, navegación de capturas, ampliación con teclado, reproducción de video y copia de correo. Para MDS se comprobaron las tres combinaciones de servicios, impuestos y saldos del ejemplo, sus pestañas con teclado y el diseño desde 320 px de ancho.
