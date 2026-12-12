(() => {
  const header = document.querySelector("#site-header");
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#main-nav");
  const form = document.querySelector("#quote-form");
  const status = document.querySelector("#form-status");
  const fields = form ? Array.from(form.querySelectorAll("input, select, textarea")) : [];
  const chatLauncher = document.querySelector("#chat-launcher");
  const chatPanel = document.querySelector("#chat-panel");
  const chatClose = document.querySelector("#chat-close");
  const chatMessages = document.querySelector("#chat-messages");
  const chatForm = document.querySelector("#chat-form");
  const chatInput = document.querySelector("#chat-input");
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

  const closeChat = () => {
    if (chatPanel.hidden) return;
    chatPanel.hidden = true;
    chatLauncher.setAttribute("aria-expanded", "false");
    chatLauncher.focus();
  };
  const openChat = () => {
    chatPanel.hidden = false;
    chatLauncher.setAttribute("aria-expanded", "true");
    chatInput.focus();
  };
  const addChatMessage = (text, sender) => {
    const message = document.createElement("div");
    message.className = `chat-message chat-message-${sender}`;
    message.textContent = text;
    chatMessages.append(message);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  };

  chatLauncher.addEventListener("click", () => {
    if (chatPanel.hidden) openChat();
    else closeChat();
  });
  chatClose.addEventListener("click", closeChat);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeChat();
  });
  document.addEventListener("click", (event) => {
    if (!chatPanel.hidden && !chatPanel.contains(event.target) && !chatLauncher.contains(event.target)) {
      closeChat();
      window.setTimeout(() => chatLauncher.focus(), 0);
    }
  });

  chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;

    addChatMessage(text, "user");
    chatInput.value = "";
    const normalized = text.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    let response = "No tengo esa información, pero puedo ayudarte con: servicios, precios, cobertura, certificaciones, tiempos de respuesta o proceso de contratación. También puedes usar el formulario de contacto para hablar con un asesor.";
    if (/emergencia|urgente|ahora/.test(normalized)) {
      response = "Si es una emergencia, llama inmediatamente al +591 78458561 (línea 24/7). Este chat no atiende emergencias en tiempo real.";
    } else if (/gracias/.test(normalized)) {
      response = "De nada. ¿Hay algo más en lo que pueda ayudarte?";
    } else if (/adios|chao|hasta luego/.test(normalized)) {
      response = "Gracias por contactar a BlackBird. Que tengas un buen día.";
    } else if (/\b(hola|buenas|buenos dias|buenas tardes|buenas noches)\b/.test(normalized)) {
      response = "¡Hola! Decime, ¿en qué te puedo ayudar?";
    } else if (/tiempo|tardan|demora/.test(normalized)) {
      response = "Respondemos las solicitudes de cotización en menos de 24 horas hábiles. Para casos urgentes, llámanos al +591 78458561.";
    } else if (/contratar|contrato|como empiezo/.test(normalized)) {
      response = "El proceso es simple: 1) solicitas una cotización en el formulario, 2) un asesor te contacta en 24h, 3) hacemos una visita de evaluación, 4) recibes una propuesta a medida. Sin compromiso.";
    } else if (/confiable|garantia|antecedente/.test(normalized)) {
      response = "Todo nuestro personal pasa por verificación de antecedentes, recibe capacitación continua y cuenta con seguro de responsabilidad civil. Puedes solicitar los certificados en el formulario de contacto.";
    } else if (/cancelar|cancelacion/.test(normalized)) {
      response = "Puedes cancelar el servicio avisando con 30 días de anticipación, sin penalización. Escríbenos a contacto@blackbird.com.bo para gestionarlo.";
    } else if (/rural|campo|provincia/.test(normalized)) {
      response = "Cubrimos principalmente el área urbana de Santa Cruz de la Sierra. Para zonas rurales o provincias, evaluamos cada caso según distancia y tipo de servicio. Consúltanos por el formulario.";
    } else if (/servicio/.test(normalized)) {
      response = "Ofrecemos vigilancia empresarial, seguridad residencial, eventos y escolta, y monitoreo con alarmas. ¿Cuál te interesa?";
    } else if (/precio|costo|cuanto/.test(normalized)) {
      response = "Los precios dependen del servicio y la cobertura. Solicita una cotización en el formulario de contacto y te respondemos en menos de 24 horas.";
    } else if (/cobertura|donde|zona/.test(normalized)) {
      response = "Cubrimos Santa Cruz de la Sierra y alrededores. Para otras regiones, contáctanos.";
    } else if (/certificacion|certificado/.test(normalized)) {
      response = "Nuestro personal está certificado y contamos con seguros de responsabilidad civil. Podemos enviarte los detalles por correo.";
    }

    const typing = document.createElement("div");
    typing.className = "chat-typing";
    typing.setAttribute("role", "status");
    typing.setAttribute("aria-label", "Escribiendo");
    for (let index = 0; index < 3; index += 1) {
      typing.append(document.createElement("span"));
    }
    chatMessages.append(typing);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    window.setTimeout(() => {
      typing.remove();
      addChatMessage(response, "assistant");
    }, 600);
  });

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

  const filterButtons = Array.from(document.querySelectorAll(".service-filter"));
  const serviceCards = Array.from(document.querySelectorAll(".service-card"));
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.dataset.filter;
      filterButtons.forEach((filterButton) => {
        filterButton.setAttribute("aria-pressed", String(filterButton === button));
      });
      serviceCards.forEach((card) => {
        const matches = category === "todos" || card.dataset.categoria === category;
        card.setAttribute("aria-hidden", String(!matches));
        if (matches) {
          if (card.hidden) {
            card.hidden = false;
            card.getBoundingClientRect();
          }
          card.classList.remove("is-filtering-out");
        } else if (!card.hidden) {
          card.classList.add("is-filtering-out");
          const finishFilterTransition = (event) => {
            if (event.target !== card || event.propertyName !== "opacity") return;
            card.removeEventListener("transitionend", finishFilterTransition);
            card.removeEventListener("transitioncancel", finishFilterTransition);
            if (card.classList.contains("is-filtering-out")) card.hidden = true;
          };
          card.addEventListener("transitionend", finishFilterTransition);
          card.addEventListener("transitioncancel", finishFilterTransition);
        }
      });
    });
  });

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

  const errorFor = (field) => document.querySelector(`#${field.id}-error`);
  const validate = (field) => {
    const value = field.value.trim();
    let error = "";
    if (field.required && !value) {
      error = "Este campo es obligatorio.";
    } else if (field.id === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      error = "Ingresa un correo electrónico válido.";
    } else if (field.id === "phone" && value && value.replace(/\D/g, "").length < 7) {
      error = "El teléfono debe tener al menos 7 dígitos.";
    }
    field.setAttribute("aria-invalid", String(Boolean(error)));
    errorFor(field).textContent = error;
    return !error;
  };

  fields.forEach((field) => {
    field.addEventListener("input", () => {
      validate(field);
      status.textContent = "";
    });
    field.addEventListener("change", () => validate(field));
  });

  // TODO: conectar a backend real para envío de datos.
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const invalidFields = fields.filter((field) => !validate(field));
      if (invalidFields.length) {
        status.textContent = "Revisa los campos señalados antes de enviar.";
        invalidFields[0].focus();
        return;
      }
      status.textContent = "Gracias, te contactaremos en menos de 24 horas";
      fields.forEach((field) => {
        field.setAttribute("aria-invalid", "false");
        errorFor(field).textContent = "";
      });
    });
  }

  document.querySelector("#current-year").textContent = new Date().getFullYear();
})();
