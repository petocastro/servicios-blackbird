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
      } else {
        image.hidden = true;
        image.removeAttribute("src");
        image.alt = "";
      }
      document.title = `${titulo} | BlackBird`;
    } catch (error) {
      console.error("No se pudo cargar el detalle del servicio.", error);
      title.textContent = "Servicio no disponible";
      description.textContent = error.message || "No se pudo cargar este servicio.";
      image.hidden = true;
    }
  };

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

  document.querySelector("#current-year").textContent = new Date().getFullYear();
  cargarServicios();
  cargarDetalleServicio();
  cargarClientes();
})();
