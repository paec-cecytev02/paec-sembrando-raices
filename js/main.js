document.addEventListener("DOMContentLoaded", () => {
  gsap.registerPlugin(ScrollTrigger);

  // 0. Auto-resolutor de su imagen de vainilla PNG (evita fallo silencioso si está en otra subcarpeta)
  const rutasCandidatasVainilla = [
    "assets/img/vainilla.png",
    "assets/vainilla.png",
    "assets/icono-vainilla.png",
    "vainilla.png"
  ];

  function verificarYResolverVainilla() {
    const probe = new Image();
    let idx = 0;

    function probarSiguiente() {
      if (idx >= rutasCandidatasVainilla.length) {
        console.warn("[PAEC] No se encontró vainilla.png. Guárdela en assets/img/vainilla.png");
        document.querySelectorAll(".vanilla-asset").forEach((el) => (el.style.display = "none"));
        return;
      }
      probe.src = rutasCandidatasVainilla[idx];
    }

    probe.onload = () => {
      const rutaValida = rutasCandidatasVainilla[idx];
      document.querySelectorAll(".vanilla-asset").forEach((img) => {
        img.src = rutaValida;
      });
    };

    probe.onerror = () => {
      idx++;
      probarSiguiente();
    };

    probarSiguiente();
  }
  verificarYResolverVainilla();

  // Auxiliar para animar trazos SVG
  function prepararTrazos(selector) {
    document.querySelectorAll(selector).forEach((path) => {
      const length = path.getTotalLength();
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
    });
  }

  // 1. Convergencia de menú y título principal
  gsap.from(".nav-left", { x: -80, opacity: 0, duration: 0.9, ease: "power3.out" });
  gsap.from(".nav-right", { x: 80, opacity: 0, duration: 0.9, ease: "power3.out" });
  gsap.from(".converge-left", { x: -120, opacity: 0, duration: 1.1, delay: 0.2, ease: "power3.out" });
  gsap.from(".converge-right", { x: 120, opacity: 0, duration: 1.1, delay: 0.2, ease: "power3.out" });
  gsap.from(".converge-center", { scale: 0, opacity: 0, duration: 0.8, delay: 0.5, ease: "back.out(1.7)" });

  // 2. Crecimiento de enredaderas laterales al hacer scroll + desplazamiento de vainillas PNG
  prepararTrazos(".vine-scroll-path");
  document.querySelectorAll(".vine-scroll-path").forEach((path) => {
    gsap.to(path, {
      strokeDashoffset: 0,
      ease: "none",
      scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 1.2 }
    });
  });

  gsap.to(".fv-left", {
    y: 160,
    rotation: 25,
    ease: "none",
    scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 1.5 }
  });
  gsap.to(".fv-right", {
    y: -140,
    rotation: -25,
    ease: "none",
    scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 1.5 }
  });

  // 3. Enredadera envolviendo la rama central de la Línea del Tiempo
  prepararTrazos(".timeline-vine-weave");
  document.querySelectorAll(".timeline-vine-weave").forEach((path) => {
    gsap.to(path, {
      strokeDashoffset: 0,
      ease: "none",
      scrollTrigger: { trigger: "#timeline-container", start: "top 75%", end: "bottom 75%", scrub: 1 }
    });
  });

  // 4. Botones con enredaderas trepadoras al pasar el cursor
  prepararTrazos(".btn-vine-path");
  document.querySelectorAll(".btn-vine").forEach((btn) => {
    const paths = btn.querySelectorAll(".btn-vine-path");
    btn.addEventListener("mouseenter", () => {
      gsap.to(paths, { strokeDashoffset: 0, duration: 0.55, ease: "power2.out" });
    });
    btn.addEventListener("mouseleave", () => {
      paths.forEach((p) => {
        gsap.to(p, { strokeDashoffset: p.getTotalLength(), duration: 0.4, ease: "power2.in" });
      });
    });
  });

  // 5. Contadores animados
  document.querySelectorAll(".stat-number").forEach((counter) => {
    const target = +counter.dataset.target;
    gsap.to(counter, {
      innerText: target,
      duration: 2,
      snap: { innerText: 1 },
      ease: "power2.out"
    });
  });

  // 6. Animación de ítems de línea del tiempo
  gsap.utils.toArray(".timeline-item").forEach((item) => {
    const isLeft = item.dataset.side === "left";
    gsap.from(item, {
      x: isLeft ? -45 : 45,
      opacity: 0,
      duration: 0.75,
      scrollTrigger: { trigger: item, start: "top 85%" }
    });
  });

  // 7. Menú hamburguesa con raíces y vainilla PNG
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");

  menuToggle?.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.classList.toggle("active", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));

    if (isOpen) {
      prepararTrazos(".root-branch");
      gsap.to(".root-branch", {
        strokeDashoffset: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power2.out"
      });
      gsap.fromTo(
        ".nav-links.open .nav-item",
        { x: -35, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.45, stagger: 0.08, ease: "power2.out" }
      );
      gsap.fromTo(
        ".nav-links.open .menu-vanilla-icon",
        { scale: 0, rotation: -35 },
        { scale: 1, rotation: 0, duration: 0.45, stagger: 0.08, delay: 0.12, ease: "back.out(2)" }
      );
    }
  });

  navLinks?.querySelectorAll(".nav-item").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle?.classList.remove("active");
      menuToggle?.setAttribute("aria-expanded", "false");
    });
  });

  // 8. Galería: 3 fotos iniciales en celular vs 12 en escritorio
  const galleryGrid = document.getElementById("gallery-grid");
  const loadMoreBtn = document.getElementById("load-more-btn");
  const filterBtns = document.querySelectorAll(".filter-btn");

  const esMovil = () => window.innerWidth <= 768;
  const limiteInicial = () => (esMovil() ? 3 : 12);

  let categoriaActual = "todas";
  let visibles = limiteInicial();
  let mostrarTodo = false;
  let lightbox = null;

  function renderGaleria() {
    const datos = typeof PAEC_GALLERY_DATA !== "undefined" ? PAEC_GALLERY_DATA : [];
    const filtrados = categoriaActual === "todas"
      ? datos
      : datos.filter((item) => item.categoria === categoriaActual);

    if (filtrados.length === 0) {
      galleryGrid.innerHTML = `<p style="grid-column: 1/-1; text-align:center; color:#5A6860;">No hay fotografías en esta vista aún.</p>`;
      loadMoreBtn.style.display = "none";
      return;
    }

    const lote = mostrarTodo ? filtrados : filtrados.slice(0, visibles);

    galleryGrid.innerHTML = lote.map((foto) => `
      <a href="${foto.src}" class="gallery-item glightbox" data-gallery="paec-gallery" data-title="${foto.titulo}" data-description="${foto.descripcion}">
        <img src="${foto.src}" alt="${foto.titulo}" loading="lazy" />
        <div class="gallery-caption">
          <strong>${foto.etiqueta}</strong>
          <p>${foto.titulo}</p>
        </div>
      </a>
    `).join("");

    loadMoreBtn.style.display = (!mostrarTodo && filtrados.length > lote.length) ? "inline-flex" : "none";

    if (lightbox) lightbox.destroy();
    lightbox = GLightbox({ selector: ".glightbox", touchNavigation: true, loop: true });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      categoriaActual = btn.dataset.filter;
      mostrarTodo = false;
      visibles = limiteInicial();
      renderGaleria();
    });
  });

  document.querySelectorAll("[data-jump-filter]").forEach((enlace) => {
    enlace.addEventListener("click", () => {
      const targetFilter = enlace.dataset.jumpFilter;
      const targetBtn = document.querySelector(`.filter-btn[data-filter="${targetFilter}"]`);
      targetBtn?.click();
    });
  });

  loadMoreBtn?.addEventListener("click", () => {
    mostrarTodo = true;
    renderGaleria();
  });

  renderGaleria();

  // 9. Tarjetas de Videos en Google Drive
  const videosGrid = document.getElementById("videos-grid");
  if (typeof PAEC_VIDEOS_DATA !== "undefined" && videosGrid) {
    videosGrid.innerHTML = PAEC_VIDEOS_DATA.map((vid) => `
      <div class="drive-video-card">
        <div>
          <span class="video-cat-pill">${vid.etiqueta || "Google Drive"}</span>
          <h3>${vid.titulo}</h3>
          <p>${vid.descripcion}</p>
        </div>
        <a href="${vid.driveUrl}" target="_blank" rel="noopener noreferrer" class="drive-btn">
          Ver en Drive ↗
        </a>
      </div>
    `).join("");
  }
});