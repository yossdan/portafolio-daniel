/*
  Edita este archivo para añadir capturas, recorridos y enlaces publicados.

  Cada medio puede ser una ruta ("media/captura.webp") o un objeto con:
    src: ruta del archivo o URL web.
    label: nombre breve que verá el visitante en el selector.
    alt: descripción de la captura o del contenido del recorrido.
    poster: imagen de portada opcional para un video.
    tipo: "video" si el enlace no termina con una extensión de video.

  Las rutas distinguen mayúsculas y minúsculas en el alojamiento web.
  Usa MP4 o WebM para videos compatibles y guarda las capturas en media.
  También se admiten enlaces de YouTube y rutas de imagen como texto.
  La primera vista debe ser una captura ligera: los videos se cargan al reproducirlos.

  Para mostrar «Ver proyecto», escribe la URL publicada en demo.
  Deja demo vacío mientras el proyecto no tenga una demostración publicada.
*/

window.proyectosMultimedia = {
  flowy: {
    medios: [
      {
        src: "media/flowy.webp",
        label: "Vista de artista",
        alt: "Pantalla de artista en Flowy, con información de Drake y su catálogo musical.",
      },
      {
        src: "media/inicio.mp4",
        label: "Recorrido de inicio",
        alt: "Video de navegación por la pantalla de inicio de Flowy.",
        poster: "media/flowy.webp",
      },
      {
        src: "media/artista.mp4",
        label: "Recorrido de artista",
        alt: "Video de navegación por una página de artista en Flowy.",
        poster: "media/flowy.webp",
      },
    ],
    demo: "",
  },
  clima: {
    medios: [
      {
        src: "media/1.JPG",
        label: "Consulta del clima",
        alt: "Consulta de Canadá en Clima: temperatura de −18 °C, nieve, humedad, viento y pronóstico de cuatro días.",
      },
      {
        src: "media/2.JPG",
        label: "Pronóstico",
        alt: "Consulta de México en Clima: temperatura de 27 °C, cielo nublado y pronóstico de cuatro días.",
      },
    ],
    demo: "",
  },
};
