/* Renderiza las capturas y los recorridos definidos en proyectos.js. */
(() => {
  "use strict";

  const settings = window.proyectosMultimedia || {};
  const dialog = document.querySelector("#visor-imagen");
  const largeImage = document.querySelector("#visor-foto");
  const largeTitle = document.querySelector("#visor-titulo");
  const closeButton = dialog?.querySelector(".visor-cerrar");
  const hasViewer = Boolean(dialog && largeImage && largeTitle && closeButton && typeof dialog.showModal === "function");
  let returnFocus = null;
  let viewerRequest = 0;
  let imageLoader = null;
  let viewerStatus = null;
  let viewerTween = null;

  // Acepta enlaces web y rutas relativas; nunca ejecuta código de una URL.
  function safeURL(value, onlyWeb = false) {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
      const url = new URL(value.trim(), document.baseURI);
      const web = ["http:", "https:"].includes(url.protocol);
      const relative = !/^[a-z][a-z\d+.-]*:/i.test(value.trim());
      const local = location.protocol === "file:" && relative && url.protocol === "file:";
      return web || (!onlyWeb && local) ? url : null;
    } catch {
      return null;
    }
  }

  function textValue(value, fallback = "") {
    return typeof value === "string" && value.trim() ? value.trim() : fallback;
  }

  function describeMedia(entry) {
    const value = typeof entry === "string" ? { src: entry } : entry;
    if (!value || typeof value !== "object") return null;
    const url = safeURL(value.src);
    if (!url) return null;
    const detail = {
      original: url.href,
      alt: textValue(value.alt),
      label: textValue(value.label),
      poster: safeURL(value.poster)?.href || "",
    };
    const host = url.hostname.toLowerCase();
    let youtubeId = null;
    if (["youtube.com", "www.youtube.com", "m.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(host)) {
      youtubeId = url.searchParams.get("v");
      if (!youtubeId && /^\/(embed|shorts|live)\//.test(url.pathname)) youtubeId = url.pathname.split("/")[2];
    } else if (["youtu.be", "www.youtu.be"].includes(host)) {
      youtubeId = url.pathname.split("/")[1];
    }
    if (youtubeId && /^[a-zA-Z0-9_-]{11}$/.test(youtubeId)) {
      return { ...detail, type: "youtube", src: `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0` };
    }
    const video = /\.(mp4|webm|mov|m4v|ogv|ogg)$/i.test(url.pathname) || value.tipo === "video";
    return { ...detail, type: video ? "video" : "image", src: url.href };
  }

  function node(tag, className = "", text = "") {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function fileLink(src, label = "Abrir archivo original") {
    const link = node("a", "", label);
    link.href = src;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }

  function cancelImageLoader() {
    if (!imageLoader) return;
    imageLoader.onload = null;
    imageLoader.onerror = null;
    imageLoader.removeAttribute("src");
    imageLoader = null;
  }

  function openImage(src, alt, caption, trigger, animate = true) {
    if (!hasViewer) return;
    const request = ++viewerRequest;
    cancelImageLoader();
    viewerTween?.kill();
    returnFocus = trigger;
    largeTitle.textContent = caption;
    largeImage.alt = alt;
    largeImage.hidden = true;
    largeImage.removeAttribute("src");
    viewerStatus.textContent = "Cargando imagen…";
    viewerStatus.hidden = false;
    if (!dialog.open) dialog.showModal();
    document.body.classList.add("visor-abierto");
    closeButton.focus({ preventScroll: true });

    // Cada apertura tiene su propia carga: una respuesta anterior no reemplaza la actual.
    const loader = new Image();
    imageLoader = loader;
    loader.onload = () => {
      if (request !== viewerRequest || !dialog.open) return;
      largeImage.src = src;
      largeImage.hidden = false;
      viewerStatus.hidden = true;
      imageLoader = null;
      if (animate && window.gsap) {
        gsap.set(largeImage, { transformPerspective: 1200 });
        viewerTween = gsap.fromTo(largeImage,
          { rotationY: -14, rotationX: 5, z: -100, scale: .94, opacity: .5 },
          { rotationY: 0, rotationX: 0, z: 0, scale: 1, opacity: 1, duration: .55, ease: 'power3.out', clearProps: 'transform,opacity' });
      }
    };
    loader.onerror = () => {
      if (request !== viewerRequest || !dialog.open) return;
      viewerStatus.replaceChildren(
        document.createTextNode("No se pudo cargar esta imagen. "),
        fileLink(src),
      );
      imageLoader = null;
    };
    loader.src = src;
  }

  if (hasViewer) {
    viewerStatus = node("p", "visor-estado");
    viewerStatus.setAttribute("role", "status");
    viewerStatus.hidden = true;
    largeImage.before(viewerStatus);
    closeButton.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      const bounds = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
    });
    dialog.addEventListener("close", () => {
      ++viewerRequest;
      cancelImageLoader();
      viewerTween?.kill();
      if (window.gsap) gsap.set(largeImage, { clearProps: 'transform,opacity' });
      document.body.classList.remove("visor-abierto");
      largeImage.removeAttribute("src");
      largeImage.hidden = true;
      viewerStatus.hidden = true;
      if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
      returnFocus = null;
    });
  }

  document.querySelectorAll("[data-galeria]").forEach((gallery) => {
    const key = gallery.dataset.galeria;
    const config = settings[key] || {};
    const card = gallery.closest(".proyecto");
    if (!card) return;
    const title = card.querySelector("h3")?.textContent.trim() || "proyecto";
    const demo = card.querySelector("[data-demo]");
    const demoURL = safeURL(config.demo, true);
    if (demo && demoURL) {
      demo.href = demoURL.href;
      demo.target = "_blank";
      demo.rel = "noopener noreferrer";
      demo.hidden = false;
    }
    const entries = Array.isArray(config.medios) ? config.medios : [];
    const media = entries.map(describeMedia).filter(Boolean);
    if (!media.length) return;

    gallery.replaceChildren();
    const stage = node("div", "galeria-escena");
    const bar = node("div", "galeria-barra");
    const status = node("p", "galeria-estado");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.setAttribute("aria-atomic", "true");
    const arrows = node("div", "galeria-flechas");
    const previous = node("button", "", "Anterior");
    previous.type = "button";
    previous.setAttribute("aria-label", `Vista anterior de ${title}`);
    const next = node("button", "", "Siguiente");
    next.type = "button";
    next.setAttribute("aria-label", `Vista siguiente de ${title}`);
    arrows.append(previous, next);
    bar.append(status, arrows);
    const selector = node("div", "galeria-selector");
    selector.setAttribute("role", "group");
    selector.setAttribute("aria-label", `Elegir vista de ${title}`);
    let active = 0;
    let renderRequest = 0;
    let mediaTween = null;
    const selectors = media.map((item, index) => {
      const label = item.label || `${item.type === "image" ? "Captura" : "Video"} ${index + 1}`;
      const button = node("button", "", label);
      button.type = "button";
      button.setAttribute("aria-label", `${label} de ${title}`);
      button.addEventListener("click", event => show(index, event.detail > 0));
      selector.append(button);
      return button;
    });
    arrows.hidden = media.length < 2;
    selector.hidden = media.length < 2;
    gallery.append(stage, bar, selector);

    function show(index, animate = false) {
      const request = ++renderRequest;
      const direction = index >= active ? 1 : -1;
      mediaTween?.kill();
      mediaTween = null;
      // Libera el video anterior y detiene su descarga al cambiar de vista.
      const previousVideo = stage.querySelector("video");
      if (previousVideo) {
        previousVideo.pause();
        previousVideo.removeAttribute("src");
        previousVideo.load();
      }
      active = (index + media.length) % media.length;
      const item = media[active];
      const label = item.label || `${item.type === "image" ? "Captura" : "Video"} ${active + 1}`;
      const alt = item.alt || `Captura ${active + 1} del proyecto ${title}`;
      stage.replaceChildren();
      status.textContent = `${label} · ${active + 1} de ${media.length}`;
      selectors.forEach((button, i) => button.setAttribute("aria-pressed", String(i === active)));
      let hasFailed = false;

      function failed() {
        if (request !== renderRequest || hasFailed) return;
        hasFailed = true;
        const error = node("div", "galeria-error");
        error.append(
          node("p", "", "Esta vista no está disponible. Puedes abrir el archivo original o elegir otra vista."),
          fileLink(item.original),
        );
        stage.replaceChildren(error);
        status.textContent = `${label} · No disponible · ${active + 1} de ${media.length}`;
      }

      if (item.type === "image") {
        const control = hasViewer ? node("button", "galeria-ampliar") : fileLink(item.src);
        control.className = "galeria-ampliar";
        if (hasViewer) control.type = "button";
        control.setAttribute("aria-label", `Ampliar: ${alt}`);
        const image = node("img");
        image.alt = alt;
        image.loading = "lazy";
        image.decoding = "async";
        image.addEventListener('load', () => {
          if (!animate || !window.gsap || request !== renderRequest || hasFailed) return;
          gsap.set(image, { transformPerspective: 1000, transformOrigin: direction > 0 ? '100% 50%' : '0% 50%' });
          mediaTween = gsap.fromTo(image,
            { rotationY: direction * 24, rotation: direction, z: -65, x: direction * 16, opacity: .5 },
            { rotationY: 0, rotation: 0, z: 0, x: 0, opacity: 1, duration: .6, ease: 'power3.out', clearProps: 'transform,opacity,transformOrigin' });
        }, { once: true });
        image.addEventListener("error", failed, { once: true });
        image.src = item.src;
        control.replaceChildren(image, node("span", "", "Ampliar imagen"));
        const settleImage = () => mediaTween?.progress(1).pause();
        control.addEventListener('pointerdown', settleImage, { passive: true });
        control.addEventListener('focusin', settleImage);
        if (hasViewer) control.addEventListener("click", event => openImage(item.src, alt, `${title} · ${label}`, control, event.detail > 0));
        stage.append(control);
      } else if (item.type === "video") {
        const video = node("video");
        video.controls = true;
        video.playsInline = true;
        video.preload = "none";
        video.setAttribute("aria-label", item.alt || `${label} de ${title}`);
        if (item.poster) video.poster = item.poster;
        video.append(document.createTextNode("Tu navegador no puede reproducir este video. "), fileLink(item.original));
        video.addEventListener("error", failed, { once: true });
        video.src = item.src;
        stage.append(video);
      } else {
        const iframe = node("iframe");
        iframe.title = item.alt || `${label} de ${title}`;
        iframe.loading = "lazy";
        iframe.allow = "accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = "strict-origin-when-cross-origin";
        iframe.addEventListener("error", failed, { once: true });
        iframe.src = item.src;
        stage.append(iframe);
      }
    }

    previous.addEventListener("click", event => show(active - 1, event.detail > 0));
    next.addEventListener("click", event => show(active + 1, event.detail > 0));
    show(0);
  });
})();
