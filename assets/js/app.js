const CHAT_PROXY_URL = "https://blackbird-chat-proxy.peto-castro.workers.dev/";
const chatHistory = [];

(() => {
  const header = document.querySelector("#site-header");
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#main-nav");
  const themeToggle = document.querySelector("#theme-toggle");
  const savedTheme = localStorage.getItem("blackbird-theme");
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const applyTheme = (theme) => {
    document.body.dataset.theme = theme;
    themeToggle.setAttribute("aria-label", theme === "dark" ? "Activar tema claro" : "Activar tema oscuro");
    themeToggle.setAttribute("title", theme === "dark" ? "Activar tema claro" : "Activar tema oscuro");
    themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
  };
  applyTheme(savedTheme === "dark" || savedTheme === "light" ? savedTheme : systemTheme);
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.body.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("blackbird-theme", nextTheme);
    applyTheme(nextTheme);
  });

  const chatLauncher = document.querySelector("#chat-launcher");
  const chatPanel = document.querySelector("#chat-panel");
  const chatClose = document.querySelector("#chat-close");
  const chatMessages = document.querySelector("#chat-messages");
  const chatForm = document.querySelector("#chat-form");
  const chatInput = document.querySelector("#chat-input");

  const enviarMensajeAlChat = async (mensaje) => {
    chatHistory.push({ role: "user", text: mensaje });
    if (chatHistory.length > 20) {
      chatHistory.splice(0, chatHistory.length - 20);
    }

    try {
      const response = await fetch(CHAT_PROXY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: mensaje,
          history: chatHistory.slice(0, -1)
        })
      });
      if (!response.ok) {
        throw new Error(`El proxy respondió con HTTP ${response.status}.`);
      }

      const data = await response.json();
      if (!data || typeof data.reply !== "string" || !data.reply.trim()) {
        throw new Error("La respuesta del proxy no contiene un mensaje válido.");
      }
      chatHistory.push({ role: "model", text: data.reply });
      if (chatHistory.length > 20) {
        chatHistory.splice(0, chatHistory.length - 20);
      }
      return data.reply;
    } catch (error) {
      console.error("No se pudo enviar el mensaje al asistente.", error);
      return "No pude procesar tu mensaje. Intenta de nuevo o contáctanos por WhatsApp al +591 78458561.";
    }
  };

  if (chatLauncher && chatPanel && chatClose && chatMessages && chatForm && chatInput) {
    const addChatMessage = (text, sender) => {
      const message = document.createElement("div");
      message.className = `chat-message chat-message-${sender}`;
      message.textContent = text;
      chatMessages.append(message);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    };

    const openChat = () => {
      chatPanel.hidden = false;
      chatLauncher.setAttribute("aria-expanded", "true");
      chatInput.focus();
    };

    const closeChat = () => {
      if (chatPanel.hidden) return;
      chatPanel.hidden = true;
      chatLauncher.setAttribute("aria-expanded", "false");
      chatLauncher.focus();
    };

    chatLauncher.addEventListener("click", () => {
      if (chatPanel.hidden) openChat();
      else closeChat();
    });
    chatClose.addEventListener("click", closeChat);

    const contactChatButton = document.querySelector(".contacto-card.chat");
    if (contactChatButton) {
      contactChatButton.addEventListener("click", (event) => {
        event.stopPropagation();
        if (chatPanel.hidden) openChat();
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeChat();
    });
    document.addEventListener("click", (event) => {
      if (!chatPanel.hidden && !chatPanel.contains(event.target) && !chatLauncher.contains(event.target)) {
        closeChat();
      }
    });

    chatForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const mensaje = chatInput.value.trim();
      if (!mensaje) return;

      addChatMessage(mensaje, "user");
      chatInput.value = "";
      chatInput.disabled = true;
      const submitButton = chatForm.querySelector('button[type="submit"]');
      if (submitButton) submitButton.disabled = true;

      const typing = document.createElement("div");
      typing.className = "chat-typing";
      typing.setAttribute("role", "status");
      typing.setAttribute("aria-label", "Escribiendo");
      const label = document.createElement("span");
      label.className = "chat-typing-label";
      label.textContent = "Escribiendo";
      typing.append(label);
      for (let index = 0; index < 3; index += 1) {
        const dot = document.createElement("span");
        dot.className = "chat-typing-dot";
        dot.setAttribute("aria-hidden", "true");
        typing.append(dot);
      }
      chatMessages.append(typing);
      chatMessages.scrollTop = chatMessages.scrollHeight;

      const reply = await enviarMensajeAlChat(mensaje);
      typing.remove();
      addChatMessage(reply, "assistant");
      chatInput.disabled = false;
      if (submitButton) submitButton.disabled = false;
      chatInput.focus();
    });
  }
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll("#servicios, .why, #nosotros, #contacto").forEach((section) => {
      section.classList.add("reveal");
      revealObserver.observe(section);
    });
  }

  const updateHeader = () => header.classList.toggle("scrolled", window.scrollY > 24);
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Abrir menú" : "Cerrar menú");
    nav.classList.toggle("open", !isOpen);
    header.classList.toggle("menu-open", !isOpen);
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      nav.classList.remove("open");
      header.classList.remove("menu-open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Abrir menú");
    }
  });

  const consultarSupabase = async (query) => {
    if (typeof SUPABASE_URL === "undefined" || !SUPABASE_URL.trim()
      || typeof SUPABASE_KEY === "undefined" || !SUPABASE_KEY.trim()) {
      throw new Error("Completa SUPABASE_URL y SUPABASE_KEY en assets/js/supabase-config.js.");
    }

    const response = await fetch(`${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/${query}`, {
      headers: {
        apikey: SUPABASE_KEY
      }
    });
    if (!response.ok) throw new Error(`Supabase respondió con HTTP ${response.status}.`);
    return response.json();
  };

  const safeImageUrl = (value) => {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const url = new URL(value.trim());
      return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
    } catch {
      return "";
    }
  };

  const cargarServicios = async () => {
    const grid = document.querySelector("#servicios-grid");
    if (!grid) return;

    grid.style.display = "grid";
    grid.textContent = "Cargando servicios...";
    try {
      const servicios = await consultarSupabase(
        "servicios?select=*&activo=eq.true&order=id.asc"
      );
      if (!Array.isArray(servicios)) throw new Error("La respuesta de servicios no es válida.");
      grid.replaceChildren();
      if (!servicios.length) {
        grid.textContent = "No hay servicios disponibles en este momento.";
        return;
      }

      const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[character]));

      servicios.forEach((servicio) => {
        const titulo = servicio.titulo ?? servicio.nombre;
        if (servicio.id == null || !titulo) {
          throw new Error("Un servicio no contiene el identificador o el título requerido.");
        }

        const descripcion = servicio.descripcion_corta ?? "";
        const imageUrl = safeImageUrl(servicio.imagen_url);
        const imageMarkup = imageUrl
          ? `<img class="service-card-img" src="${escapeHTML(imageUrl)}" alt="${escapeHTML(titulo)}" loading="lazy">`
          : "";
        grid.insertAdjacentHTML("beforeend", `
          <article class="service-card">
            ${imageMarkup}
            <div class="service-card-content">
              <h3>${escapeHTML(titulo)}</h3>
              <p>${escapeHTML(descripcion)}</p>
              <a href="pages/servicio.html?id=${escapeHTML(encodeURIComponent(String(servicio.id)))}" class="service-card-link">Ver más →</a>
            </div>
          </article>`);
      });
    } catch (error) {
      console.error("No se pudieron cargar los servicios de Supabase.", error);
      grid.textContent = error.message || "No se pudieron cargar los servicios.";
    }
  };

  const cargarDetalleServicio = async () => {
    const detail = document.querySelector("#servicio-detalle");
    if (!detail) return;

    const title = detail.querySelector("#servicio-titulo");
    const description = detail.querySelector("#servicio-descripcion");
    const image = detail.querySelector("#servicio-imagen");
    const media = detail.querySelector(".servicio-detalle-media");
    const layout = detail.querySelector(".servicio-detalle-layout");
    const id = new URLSearchParams(window.location.search).get("id");
    if (!id) {
      title.textContent = "Servicio no encontrado";
      description.textContent = "No se indicó un servicio válido.";
      return;
    }

    try {
      const servicios = await consultarSupabase(
        `servicios?select=*&id=eq.${encodeURIComponent(id)}&activo=eq.true&limit=1`
      );
      const servicio = servicios[0];
      if (!servicio) throw new Error("El servicio no existe o no está disponible.");

      const titulo = servicio.titulo ?? servicio.nombre;
      if (!titulo) throw new Error("El servicio no contiene un título.");
      title.textContent = String(titulo);
      description.textContent = String(
        servicio.descripcion_larga ?? servicio.descripcion ?? servicio.descripcion_corta ?? ""
      );
      const imageUrl = safeImageUrl(servicio.imagen_url);
      if (imageUrl) {
        image.src = imageUrl;
        image.alt = `Imagen de ${titulo}`;
        image.hidden = false;
        media.hidden = false;
        layout.classList.remove("servicio-detalle-layout--sin-imagen");
      } else {
        image.hidden = true;
        image.removeAttribute("src");
        image.alt = "";
        media.hidden = true;
        layout.classList.add("servicio-detalle-layout--sin-imagen");
      }
      document.title = `${titulo} | BlackBird`;
    } catch (error) {
      console.error("No se pudo cargar el detalle del servicio.", error);
      title.textContent = "Servicio no disponible";
      description.textContent = error.message || "No se pudo cargar este servicio.";
      image.hidden = true;
      media.hidden = true;
      layout.classList.add("servicio-detalle-layout--sin-imagen");
    }
  };

  const shareButton = document.querySelector("#btn-compartir");
  if (shareButton) {
    const compartirServicio = async () => {
      const url = window.location.href;
      const title = document.querySelector("#servicio-detalle h1")?.textContent?.trim()
        || document.title;

      try {
        if (navigator.share) {
          await navigator.share({ title, text: title, url });
        } else if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(url);
          const originalText = shareButton.textContent || "Compartir";
          shareButton.textContent = "¡Enlace copiado!";
          window.setTimeout(() => {
            shareButton.textContent = originalText;
          }, 2000);
        }
      } catch {
        // El usuario puede cancelar el diálogo de compartir o el navegador puede rechazar la copia.
      }
    };

    shareButton.addEventListener("click", compartirServicio);
  }

  const cargarClientes = async () => {
    const track = document.querySelector(".clientes-track");
    const section = track?.closest("section");
    if (!track || !section) return;

    try {
      const clientes = await consultarSupabase(
        "clientes?select=*&activo=eq.true&order=id.asc"
      );
      if (!Array.isArray(clientes)) {
        throw new Error("La respuesta de clientes no es válida.");
      }

      track.replaceChildren();
      if (!clientes.length) {
        section.hidden = true;
        return;
      }

      section.hidden = false;
      clientes.forEach((cliente) => {
        const card = document.createElement("div");
        card.className = "cliente-logo";

        const image = document.createElement("img");
        const logoUrl = safeImageUrl(cliente.logo_url);
        if (logoUrl) image.src = logoUrl;
        image.alt = String(cliente.nombre ?? "");
        image.loading = "lazy";
        card.append(image);
        track.append(card);
      });

      Array.from(track.children).forEach((card) => {
        const duplicate = card.cloneNode(true);
        duplicate.setAttribute("aria-hidden", "true");
        track.append(duplicate);
      });
    } catch (error) {
      console.error("No se pudieron cargar los clientes de Supabase.", error);
      track.replaceChildren();
      track.style.animation = "none";
      const message = document.createElement("p");
      message.setAttribute("role", "status");
      message.textContent = "No se pudieron cargar los clientes.";
      track.append(message);
    }
  };

  const cargarResenas = async () => {
    const section = document.querySelector("#resenas");
    const grid = document.querySelector("#resenas-grid");
    if (!section || !grid) return;

    try {
      const resenas = await consultarSupabase(
        "resenas?select=*&activo=eq.true&order=destacado.desc,orden.asc"
      );
      if (!Array.isArray(resenas)) {
        throw new Error("La respuesta de reseñas no es válida.");
      }

      grid.replaceChildren();
      if (!resenas.length) {
        section.hidden = true;
        return;
      }

      resenas.slice(0, 6).forEach((resena) => {
        const card = document.createElement("article");
        card.className = "resena-card";

        const rating = Number(resena.calificacion);
        const safeRating = Number.isFinite(rating)
          ? Math.min(5, Math.max(0, Math.round(rating)))
          : 0;
        const stars = document.createElement("div");
        stars.className = "resena-estrellas";
        stars.setAttribute("role", "img");
        stars.setAttribute("aria-label", `${safeRating} de 5 estrellas`);
        stars.textContent = "★".repeat(safeRating) + "☆".repeat(5 - safeRating);

        const content = document.createElement("p");
        content.className = "resena-contenido";
        content.textContent = `"${String(resena.contenido ?? "")}"`;

        const author = document.createElement("footer");
        author.className = "resena-autor";
        const authorName = document.createElement("strong");
        authorName.textContent = String(resena.autor ?? "");
        const authorDetails = document.createElement("span");
        authorDetails.textContent = [resena.cargo, resena.empresa]
          .filter((value) => typeof value === "string" && value.trim())
          .join(", ");

        author.append(authorName, authorDetails);
        card.append(stars, content, author);
        grid.append(card);
      });

      section.hidden = false;
    } catch (error) {
      console.error("No se pudieron cargar las reseñas de Supabase.", error);
      grid.replaceChildren();
      section.hidden = true;
    }
  };

  const socialIcons = {
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="18" cy="6" r="1" fill="currentColor" stroke="none"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3h2.8v8h3.4Z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.2 3.5a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8ZM3.5 9h3.4v11.5H3.5V9Zm5.5 0h3.3v1.6h.1c.5-.9 1.6-1.9 3.3-1.9 3.5 0 4.2 2.3 4.2 5.2v6.6h-3.4v-5.9c0-1.4 0-3.2-2-3.2s-2.2 1.5-2.2 3.1v6H9V9Z"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-5A8.5 8.5 0 1 1 20 11.5Z"/><path d="M8.5 7.5c.3-.3.7-.3 1-.1l1.3 1.8c.2.3.1.7-.2.9l-.7.5c.7 1.4 1.8 2.5 3.2 3.2l.5-.7c.2-.3.6-.4.9-.2l1.8 1.3"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.6 8.2a7.1 7.1 0 0 1-4.3-1.4v7.1a5.7 5.7 0 1 1-5.7-5.7c.4 0 .8 0 1.2.1v3.2a2.5 2.5 0 1 0 1.3 2.2V2.5h3.2c.3 2 2 3.6 4.3 3.8v1.9Z"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.8 5.7 22H2.5l7.3-8.4L1.8 2h6.5l4.5 6.7L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 23.5 12a31 31 0 0 0-.5-4.8ZM9.7 15.3V8.7l5.8 3.3-5.8 3.3Z"/></svg>',
  };

  const getSocialIcon = (icono) => {
    const key = String(icono ?? "").toLowerCase().replace(/\s+/g, "");
    return socialIcons[key] ?? "";
  };

  const cargarRedesSociales = async () => {
    const socialList = document.querySelector("#social-list");
    if (!socialList) return;

    try {
      const redes = await consultarSupabase(
        "redes_sociales?select=*&activo=eq.true&order=orden.asc"
      );
      if (!Array.isArray(redes)) {
        throw new Error("La respuesta de redes sociales no es válida.");
      }

      socialList.replaceChildren();
      redes.forEach((red) => {
        const nombre = String(red.nombre ?? "");
        const link = document.createElement("a");
        const url = String(red.url ?? "").trim();
        link.setAttribute("aria-label", nombre);
        link.className = "social-link";

        if (url === "#") {
          link.href = "#";
          link.title = "Próximamente";
          link.classList.add("social-link--pending");
          link.addEventListener("click", (event) => event.preventDefault());
        } else {
          const safeUrl = safeImageUrl(url);
          if (!safeUrl) {
            console.error("Se omitió una red social con una URL no válida.", red);
            return;
          }
          link.href = safeUrl;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }

        const iconMarkup = getSocialIcon(red.icono);
        if (iconMarkup) {
          const icon = document.createElement("span");
          icon.className = "social-icon";
          icon.innerHTML = iconMarkup;
          link.append(icon);
        }
        link.append(document.createTextNode(iconMarkup ? ` ${nombre}` : nombre));
        socialList.append(link);
      });
    } catch (error) {
      console.error("No se pudieron cargar las redes sociales de Supabase.", error);
      socialList.replaceChildren();
    }
  };

  document.querySelector("#current-year").textContent = new Date().getFullYear();
  cargarServicios();
  cargarDetalleServicio();
  cargarClientes();
  cargarResenas();
  cargarRedesSociales();
})();
