// ==========================================================================
// BLACKBIRD SEGURIDAD - APP.JS COMPLETO (v3)
// ==========================================================================

const CHAT_PROXY_URL = "https://blackbird-chat-proxy.peto-castro.workers.dev/";

// Fix: las variables de supabase-config.js se declaran con `const` (no en window)
const SUPABASE_URL_GLOBAL = typeof SUPABASE_URL !== "undefined" ? SUPABASE_URL : "";
const SUPABASE_KEY_GLOBAL = typeof SUPABASE_KEY !== "undefined" ? SUPABASE_KEY : "";

// ==========================================================================
// UTILIDADES
// ==========================================================================
function escapeHTML(str) {
  if (str == null) return "";
  return String(str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function safeImageUrl(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? url : null;
  } catch { return null; }
}

const socialIcons = {
  instagram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>`,
  facebook: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>`,
  linkedin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>`,
  whatsapp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/></svg>`,
  tiktok: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>`,
  x: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20"/></svg>`,
  youtube: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.94 2C5.12 20 12 20 12 20s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/></svg>`,
};

const whyIcons = {
  "user-check": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 21v-2a7 7 0 0 1 14 0v2m-9-8 2 2 4-4"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  camera: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v10H2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12s3-6 9-6 9 6 9 6-3 6-9 6-9-6-9-6Z"/><circle cx="12" cy="12" r="2.5"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/></svg>`,
  users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  "map-pin": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-3 2a15 15 0 0 0 5 5l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 6c0-1 1-2 2-2Z"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>`,
};

const defaultWhyItems = [
  {
    title: "Personal certificado",
    text: "Equipo seleccionado y capacitado para ofrecer un trato profesional y una respuesta responsable.",
    icon: "user-check",
  },
  {
    title: "Cobertura 24/7",
    text: "Atención y vigilancia planificadas para mantener la protección activa a toda hora.",
    icon: "clock",
  },
  {
    title: "Tecnología de monitoreo",
    text: "Apoyamos la prevención y la detección de incidentes con soluciones tecnológicas adecuadas.",
    icon: "eye",
  },
];

function renderWhyItems(config = {}) {
  defaultWhyItems.forEach((defaults, index) => {
    const number = index + 1;
    const container = document.getElementById(`why-item-${number}`);
    if (!container) return;

    const configuredValue = (field, fallback) => {
      const value = config[`why_${field}_${number}`];
      return typeof value === "string" && value.trim() ? value.trim() : fallback;
    };
    const title = configuredValue("title", defaults.title);
    const text = configuredValue("text", defaults.text);
    const iconName = configuredValue("icon", defaults.icon);
    const icon = whyIcons[iconName] || whyIcons[defaults.icon];

    container.innerHTML = `
      <span class="why-icon" aria-hidden="true">${icon}</span>
      <div><h3>${escapeHTML(title)}</h3><p>${escapeHTML(text)}</p></div>
    `;
  });
}

function getSocialIcon(icono) {
  if (!icono) return "";
  return socialIcons[icono.toLowerCase().trim()] || "";
}

// ==========================================================================
// INICIALIZACIÓN
// ==========================================================================
(() => {
  const header = document.querySelector("#site-header");
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#main-nav");
  const themeToggle = document.querySelector("#theme-toggle");
  const savedTheme = localStorage.getItem("blackbird-theme");
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

  const applyTheme = (theme) => {
    document.body.dataset.theme = theme;
    if (themeToggle) {
      themeToggle.setAttribute("aria-label", theme === "dark" ? "Activar tema claro" : "Activar tema oscuro");
      themeToggle.setAttribute("title", theme === "dark" ? "Activar tema claro" : "Activar tema oscuro");
      themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
    }
  };
  applyTheme(savedTheme === "dark" || savedTheme === "light" ? savedTheme : systemTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = document.body.dataset.theme === "dark" ? "light" : "dark";
      localStorage.setItem("blackbird-theme", next);
      applyTheme(next);
    });
  }
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
    });
  }
  if (header) {
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 30);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
  const yearEl = document.querySelector("#current-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ========================================================================
  // CONFIGURACIÓN PÚBLICA
  // ========================================================================
  async function cargarConfiguracionPublica() {
    renderWhyItems();
    if (!SUPABASE_URL_GLOBAL || !SUPABASE_KEY_GLOBAL) return;
    try {
      const res = await fetch(`${SUPABASE_URL_GLOBAL}/rest/v1/configuracion?id=eq.1&select=*`, {
        headers: { apikey: SUPABASE_KEY_GLOBAL },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data) || !data.length) return;
      const cfg = data[0];
      renderWhyItems(cfg);

      if (cfg.empresa_nombre) {
        document.title = `${cfg.empresa_nombre} | ${cfg.eslogan || ''}`.trim();
        document.querySelectorAll('[data-cfg="empresa_nombre"]').forEach(el => el.textContent = cfg.empresa_nombre);
      }

      if (cfg.navbar_brand_text) {
        document.querySelectorAll('[data-cfg="navbar_brand_text"]').forEach(el => el.textContent = cfg.navbar_brand_text);
      }

      const textos = {
        "telefono-fijo": cfg.telefono_fijo,
        "telefono-movil": cfg.telefono_movil,
        "whatsapp": cfg.whatsapp,
        "email": cfg.email,
        "direccion": cfg.direccion,
        "ciudad": cfg.ciudad,
        "horario": cfg.horario,
      };
      for (const [key, val] of Object.entries(textos)) {
        if (val) document.querySelectorAll(`[data-cfg="${key}"]`).forEach(el => el.textContent = val);
      }

      if (cfg.color_primario) document.documentElement.style.setProperty("--navy", cfg.color_primario);
      if (cfg.color_acento) document.documentElement.style.setProperty("--gold", cfg.color_acento);
      if (cfg.color_fondo) document.documentElement.style.setProperty("--paper", cfg.color_fondo);
      const allowedRadii = ["0", "4px", "8px", "16px", "999px"];
      const savedRadius = String(cfg.border_radius ?? "0");
      document.documentElement.style.setProperty(
        "--radius",
        allowedRadii.includes(savedRadius) ? savedRadius : "0px"
      );

      const getFontValue = value => (
        typeof value === "string" && /^[a-z0-9 -]{1,80}$/i.test(value.trim())
          ? value.trim()
          : ""
      );
      const fontFamily = getFontValue(cfg.font_family);
      const fontDisplay = getFontValue(cfg.font_display);
      const systemFonts = new Set([
        "system-ui", "ui-sans-serif", "ui-serif", "ui-monospace",
        "sans-serif", "serif", "monospace", "cursive", "fantasy",
        "arial", "helvetica", "georgia", "times new roman", "segoe ui",
        "-apple-system", "blinkmacsystemfont",
      ]);
      const googleFonts = [...new Set([fontFamily, fontDisplay])]
        .filter(font => font && !systemFonts.has(font.toLowerCase()));

      if (googleFonts.length) {
        const fontUrl = new URL("https://fonts.googleapis.com/css2");
        googleFonts.forEach(font => {
          fontUrl.searchParams.append("family", `${font}:wght@400;500;600;700`);
        });
        fontUrl.searchParams.set("display", "swap");

        const fontLink = document.createElement("link");
        fontLink.rel = "stylesheet";
        fontLink.href = fontUrl.toString();
        document.head.appendChild(fontLink);
      }

      if (fontFamily) {
        document.documentElement.style.setProperty(
          "--font-body",
          `'${fontFamily}', system-ui, sans-serif`
        );
      }
      if (fontDisplay) {
        document.documentElement.style.setProperty(
          "--font-display",
          `'${fontDisplay}', serif`
        );
      }

      if (cfg.logo_url) {
        document.querySelectorAll('[data-cfg="logo-url"]').forEach(el => { if (el.tagName === "IMG") el.src = cfg.logo_url; });
      }
      if (cfg.logo_footer_url) {
        document.querySelectorAll('[data-cfg="logo-footer-url"]').forEach(el => { if (el.tagName === "IMG") el.src = cfg.logo_footer_url; });
      }
      if (cfg.favicon_url) {
        document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]').forEach(el => el.href = cfg.favicon_url);
      }

      if (cfg.hero_eyebrow) document.querySelectorAll('[data-cfg="hero_eyebrow"]').forEach(el => el.textContent = cfg.hero_eyebrow);
      if (cfg.hero_titulo) document.querySelectorAll('[data-cfg="hero_titulo"]').forEach(el => el.textContent = cfg.hero_titulo);
      if (cfg.hero_subtitulo) document.querySelectorAll('[data-cfg="hero_subtitulo"]').forEach(el => el.textContent = cfg.hero_subtitulo);
      if (cfg.hero_boton1_texto) document.querySelectorAll('[data-cfg="hero_boton1_texto"]').forEach(el => el.textContent = cfg.hero_boton1_texto);
      if (cfg.hero_boton1_url) document.querySelectorAll('[data-cfg="hero_boton1_url"]').forEach(el => el.href = cfg.hero_boton1_url);
      if (cfg.hero_boton2_texto) document.querySelectorAll('[data-cfg="hero_boton2_texto"]').forEach(el => el.textContent = cfg.hero_boton2_texto);
      if (cfg.hero_boton2_url) document.querySelectorAll('[data-cfg="hero_boton2_url"]').forEach(el => el.href = cfg.hero_boton2_url);
      if (cfg.hero_proof1) document.querySelectorAll('[data-cfg="hero_proof1"]').forEach(el => el.textContent = cfg.hero_proof1);
      if (cfg.hero_proof2) document.querySelectorAll('[data-cfg="hero_proof2"]').forEach(el => el.textContent = cfg.hero_proof2);

      if (cfg.nosotros_titulo) document.querySelectorAll('[data-cfg="nosotros-titulo"]').forEach(el => el.textContent = cfg.nosotros_titulo);
      if (cfg.nosotros_texto) document.querySelectorAll('[data-cfg="nosotros-texto"]').forEach(el => el.textContent = cfg.nosotros_texto);
      if (cfg.nosotros_foto_url) document.querySelectorAll('[data-cfg="nosotros-foto-url"]').forEach(el => { if (el.tagName === "IMG") el.src = cfg.nosotros_foto_url; });

      if (cfg.whatsapp) {
        const numLimpio = String(cfg.whatsapp).replace(/\D/g, "");
        document.querySelectorAll('[data-cfg-link="whatsapp"]').forEach(el => {
          const textoActual = el.getAttribute("data-texto") || "Hola, quiero una cotización";
          el.href = `https://wa.me/${numLimpio}?text=${encodeURIComponent(textoActual)}`;
        });
      }

      // Fondo del Hero
      const hero = document.querySelector(".hero");
      const heroVideo = document.querySelector(".hero-video");
      const heroCarrusel = document.querySelector("#hero-carrusel");
      const modo = cfg.hero_fondo_modo || "video";

      if (modo === "video" && cfg.hero_video_url) {
        if (heroVideo) {
          heroVideo.src = cfg.hero_video_url;
          if (cfg.hero_video_poster_url) heroVideo.poster = cfg.hero_video_poster_url;
          heroVideo.style.display = "";
        }
        if (heroCarrusel) heroCarrusel.hidden = true;
      } else if (modo === "imagen" && cfg.hero_imagen_url) {
        if (heroVideo) heroVideo.style.display = "none";
        if (heroCarrusel) heroCarrusel.hidden = true;
        if (hero) hero.style.backgroundImage = `url(${cfg.hero_imagen_url})`;
      } else if (modo === "carrusel" && Array.isArray(cfg.hero_carrusel_urls) && cfg.hero_carrusel_urls.length) {
        if (heroVideo) heroVideo.style.display = "none";
        if (heroCarrusel) {
          heroCarrusel.hidden = false;
          heroCarrusel.innerHTML = "";
          cfg.hero_carrusel_urls.forEach((url, idx) => {
            const div = document.createElement("div");
            div.className = "hero-carrusel-slide" + (idx === 0 ? " active" : "");
            div.style.backgroundImage = `url(${url})`;
            heroCarrusel.appendChild(div);
          });
          const slides = heroCarrusel.querySelectorAll(".hero-carrusel-slide");
          if (slides.length > 1) {
            let idx = 0;
            setInterval(() => {
              slides[idx].classList.remove("active");
              idx = (idx + 1) % slides.length;
              slides[idx].classList.add("active");
            }, 5000);
          }
        }
      }

      // Schema.org
      if (cfg.actividad) {
        const schemaScript = document.querySelector('script[type="application/ld+json"]');
        if (schemaScript) {
          try {
            const schema = JSON.parse(schemaScript.textContent);
            schema.description = cfg.actividad;
            schemaScript.textContent = JSON.stringify(schema);
          } catch (e) {
            console.warn("No se pudo actualizar el Schema.org:", e);
          }
        }
      }
    } catch (e) {
      console.warn("No se pudo cargar la configuración pública:", e);
    }
  }

  // ========================================================================
  // MENÚ DINÁMICO
  // ========================================================================
  async function cargarMenu() {
    if (!SUPABASE_URL_GLOBAL || !SUPABASE_KEY_GLOBAL) return;
    const contenedor = document.querySelector("#nav-menu-items");
    const footerNav = document.querySelector("#footer-nav");
    if (!contenedor && !footerNav) return;
    try {
      const res = await fetch(`${SUPABASE_URL_GLOBAL}/rest/v1/menu_items?select=*&activo=eq.true&order=orden.asc`, {
        headers: { apikey: SUPABASE_KEY_GLOBAL },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data)) return;
      const renderMenu = (target, isFooter) => {
        if (!target) return;
        target.innerHTML = "";
        data.forEach(item => {
          const a = document.createElement("a");
          a.textContent = item.label || "";
          if (item.es_cta) a.className = isFooter ? "footer-cta" : "nav-quote";
          let url = item.url || "#";
          if (window.location.pathname.includes("/pages/") && url.startsWith("#")) {
            url = `../index.html${url}`;
          }
          a.href = url;
          target.appendChild(a);
        });
      };
      renderMenu(contenedor, false);
      renderMenu(footerNav, true);
    } catch (e) {
      console.warn("No se pudo cargar el menú:", e);
    }
  }

  // ========================================================================
  // SERVICIOS
  // ========================================================================
  async function cargarServicios() {
    if (!SUPABASE_URL_GLOBAL || !SUPABASE_KEY_GLOBAL) return;
    const grid = document.querySelector("#servicios-grid");
    if (!grid) return;
    try {
      const res = await fetch(`${SUPABASE_URL_GLOBAL}/rest/v1/servicios?select=*&activo=eq.true&order=id.asc`, {
        headers: { apikey: SUPABASE_KEY_GLOBAL },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data)) return;
      grid.innerHTML = "";
      data.forEach(servicio => {
        const titulo = servicio.titulo || "";
        const descripcion = servicio.descripcion_corta || "";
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
              <a href="pages/servicio.html?id=${escapeHTML(encodeURIComponent(String(servicio.id)))}"
                class="service-card-link" aria-label="Ver servicio: ${escapeHTML(titulo)}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M5 12h14M13 5l7 7-7 7"/>
                </svg>
              </a>
            </div>
          </article>`);
      });
    } catch (e) {
      console.warn("No se pudieron cargar los servicios:", e);
    }
  }

  // ========================================================================
  // CLIENTES (CARRUSEL)
  // ========================================================================
  async function cargarClientes() {
    if (!SUPABASE_URL_GLOBAL || !SUPABASE_KEY_GLOBAL) return;
    const track = document.querySelector(".clientes-track");
    if (!track) return;
    try {
      const res = await fetch(`${SUPABASE_URL_GLOBAL}/rest/v1/clientes?select=*&activo=eq.true&order=id.asc`, {
        headers: { apikey: SUPABASE_KEY_GLOBAL },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data) || !data.length) return;

      const renderLogo = (c, hidden = false) => {
        const url = safeImageUrl(c.logo_url);
        return `<div class="cliente-logo"${hidden ? ' aria-hidden="true"' : ''}>
          ${url ? `<img src="${escapeHTML(url)}" alt="${escapeHTML(c.nombre || '')}" loading="lazy">` : `<span>${escapeHTML(c.nombre || '')}</span>`}
        </div>`;
      };

      let html = data.map(c => renderLogo(c)).join("");
      // Duplicar al menos 2 copias del set completo (mínimo 4 conjuntos en total si hay pocos clientes)
      const copies = Math.max(2, Math.ceil(4 / data.length));
      for (let i = 1; i < copies; i++) {
        html += data.map(c => renderLogo(c, true)).join("");
      }
      track.innerHTML = html;
    } catch (e) {
      console.warn("No se pudieron cargar los clientes:", e);
    }
  }

  // ========================================================================
  // RESEÑAS
  // ========================================================================
  async function cargarResenas() {
    if (!SUPABASE_URL_GLOBAL || !SUPABASE_KEY_GLOBAL) return;
    const seccion = document.querySelector("#resenas");
    const grid = document.querySelector("#resenas-grid");
    if (!seccion || !grid) return;
    try {
      const res = await fetch(`${SUPABASE_URL_GLOBAL}/rest/v1/resenas?select=*&activo=eq.true&order=destacado.desc,orden.asc`, {
        headers: { apikey: SUPABASE_KEY_GLOBAL },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data) || !data.length) { seccion.hidden = true; return; }
      seccion.hidden = false;
      grid.innerHTML = "";
      data.slice(0, 6).forEach(r => {
        const cal = Math.max(1, Math.min(5, r.calificacion || 5));
        const estrellas = "★".repeat(cal) + "☆".repeat(5 - cal);
        const cargo = [r.cargo, r.empresa].filter(Boolean).join(", ");
        grid.insertAdjacentHTML("beforeend", `
          <article class="resena-card">
            <div class="resena-estrellas" aria-label="${cal} de 5 estrellas">${estrellas}</div>
            <p class="resena-contenido">"${escapeHTML(r.contenido || '')}"</p>
            <footer class="resena-autor">
              <strong>${escapeHTML(r.autor || '')}</strong>
              ${cargo ? `<span>${escapeHTML(cargo)}</span>` : ""}
            </footer>
          </article>`);
      });
    } catch (e) {
      console.warn("No se pudieron cargar las reseñas:", e);
    }
  }

  // ========================================================================
  // REDES SOCIALES
  // ========================================================================
  async function cargarRedesSociales() {
    if (!SUPABASE_URL_GLOBAL || !SUPABASE_KEY_GLOBAL) return;
    const contenedor = document.querySelector("#social-list");
    if (!contenedor) return;
    try {
      const res = await fetch(`${SUPABASE_URL_GLOBAL}/rest/v1/redes_sociales?select=*&activo=eq.true&order=orden.asc`, {
        headers: { apikey: SUPABASE_KEY_GLOBAL },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data)) return;
      contenedor.innerHTML = "";
      data.forEach(red => {
        const a = document.createElement("a");
        a.className = "social-link";
        a.innerHTML = `${getSocialIcon(red.icono)}<span>${escapeHTML(red.nombre || "")}</span>`;
        if (red.url === "#" || !red.url) {
          a.href = "#";
          a.classList.add("social-link--pending");
          a.title = `${red.nombre || "Red"} (próximamente)`;
          a.addEventListener("click", e => e.preventDefault());
        } else {
          a.href = red.url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        a.setAttribute("aria-label", red.nombre || "Red social");
        contenedor.appendChild(a);
      });
    } catch (e) {
      console.warn("No se pudieron cargar las redes sociales:", e);
    }
  }

  // ========================================================================
  // DETALLE DEL SERVICIO
  // ========================================================================
  async function cargarServicioDetalle() {
    const detalle = document.querySelector("#servicio-detalle");
    if (!detalle) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    if (!id) {
      window.location.href = "../index.html#servicios";
      return;
    }

    const mostrarServicioNoEncontrado = () => {
      detalle.innerHTML = `
        <p class="eyebrow">Servicios BlackBird</p>
        <h1 class="servicio-detalle-title" id="servicio-titulo">Servicio no encontrado</h1>
        <p>El servicio que buscas no existe o no está disponible.</p>
        <a href="../index.html#servicios" class="button button-primary">Volver a servicios</a>
      `;
    };

    try {
      if (!SUPABASE_URL_GLOBAL || !SUPABASE_KEY_GLOBAL) {
        throw new Error("La configuración de Supabase no está disponible.");
      }

      const res = await fetch(
        `${SUPABASE_URL_GLOBAL}/rest/v1/servicios?id=eq.${encodeURIComponent(id)}&select=*`,
        { headers: { apikey: SUPABASE_KEY_GLOBAL } }
      );
      if (!res.ok) throw new Error(`La consulta del servicio falló (${res.status}).`);

      const data = await res.json();
      if (!Array.isArray(data) || !data.length) {
        mostrarServicioNoEncontrado();
        return;
      }

      const servicio = data[0];
      const titulo = servicio.titulo || "";
      const imageUrl = safeImageUrl(servicio.imagen_url);
      const imageMarkup = imageUrl
        ? `<div class="servicio-detalle-media">
             <img class="servicio-detalle-img" src="${escapeHTML(imageUrl)}"
               alt="${escapeHTML(titulo)}">
           </div>`
        : "";

      detalle.innerHTML = `
        <div class="servicio-detalle-layout${imageUrl ? "" : " servicio-detalle-layout--sin-imagen"}">
          ${imageMarkup}
          <div class="servicio-detalle-content">
            <p class="eyebrow">Servicios BlackBird</p>
            <h1 class="servicio-detalle-title" id="servicio-titulo">${escapeHTML(titulo)}</h1>
            <p class="servicio-detalle-desc">${escapeHTML(servicio.descripcion_larga || "")}</p>
            <div class="servicio-detalle-actions">
              <a href="../index.html#contacto" class="btn-icon-action btn-primary"
                aria-label="Solicitar cotización" title="Solicitar cotización">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
                  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2"/>
                  <path d="m3 7 9 6 9-6"/>
                </svg>
              </a>
              <a href="../index.html#servicios" class="btn-icon-action btn-ghost"
                aria-label="Volver a servicios" title="Volver a servicios">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
                  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="m12 19-7-7 7-7"/>
                  <path d="M5 12h14"/>
                </svg>
              </a>
              <button id="btn-compartir" class="btn-icon-action btn-ghost" type="button"
                aria-label="Compartir" title="Compartir">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
                  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="18" cy="5" r="3"/>
                  <circle cx="6" cy="12" r="3"/>
                  <circle cx="18" cy="19" r="3"/>
                  <path d="m8.7 10.7 6.6-4.4m-6.6 7 6.6 4.4"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      `;

      detalle.querySelector("#btn-compartir").addEventListener("click", async () => {
        const shareData = { title: titulo || document.title, url: window.location.href };
        if (navigator.share) {
          try {
            await navigator.share(shareData);
            return;
          } catch (error) {
            if (error.name === "AbortError") return;
            console.warn("No se pudo compartir el servicio:", error);
          }
        }

        try {
          await navigator.clipboard.writeText(shareData.url);
          window.alert("Enlace copiado al portapapeles.");
        } catch (error) {
          console.warn("No se pudo copiar el enlace del servicio:", error);
          window.prompt("Copia el enlace del servicio:", shareData.url);
        }
      });
    } catch (error) {
      console.warn("No se pudo cargar el servicio:", error);
      mostrarServicioNoEncontrado();
    }
  }

  // ========================================================================
  // CHAT
  // ========================================================================
  const chatHistory = [];
  const chatLauncher = document.querySelector("#chat-launcher");
  const chatPanel = document.querySelector("#chat-panel");
  const chatClose = document.querySelector("#chat-close");
  const chatMessages = document.querySelector("#chat-messages");
  const chatForm = document.querySelector("#chat-form");
  const chatInput = document.querySelector("#chat-input");

  const addChatMessage = (text, sender) => {
    if (!chatMessages) return;
    const div = document.createElement("div");
    div.className = `chat-message chat-message-${sender}`;
    div.textContent = text;
    chatMessages.append(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  };
  const showTyping = () => {
    if (!chatMessages) return null;
    const div = document.createElement("div");
    div.className = "chat-message chat-message-assistant chat-typing";
    div.innerHTML = "<span></span><span></span><span></span>";
    chatMessages.append(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return div;
  };
  async function enviarMensajeAlChat(mensaje) {
    try {
      const res = await fetch(CHAT_PROXY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: mensaje, history: chatHistory.slice(0, -1) }),
      });
      const data = await res.json();
      return data.reply || "No pude procesar tu mensaje. Intenta de nuevo o contáctanos por WhatsApp.";
    } catch (e) {
      return "No pude procesar tu mensaje. Intenta de nuevo o contáctanos por WhatsApp al +591 78458561.";
    }
  }
  if (chatLauncher && chatPanel) {
    chatLauncher.addEventListener("click", () => {
      chatPanel.hidden = false;
      chatLauncher.setAttribute("aria-expanded", "true");
      chatInput?.focus();
    });
  }
  if (chatClose && chatPanel && chatLauncher) {
    chatClose.addEventListener("click", () => {
      chatPanel.hidden = true;
      chatLauncher.setAttribute("aria-expanded", "false");
      chatLauncher.focus();
    });
  }
  if (chatForm && chatInput) {
    chatForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const mensaje = chatInput.value.trim();
      if (!mensaje) return;
      addChatMessage(mensaje, "user");
      chatHistory.push({ role: "user", text: mensaje });
      chatInput.value = "";
      const typing = showTyping();
      const respuesta = await enviarMensajeAlChat(mensaje);
      typing?.remove();
      addChatMessage(respuesta, "assistant");
      chatHistory.push({ role: "model", text: respuesta });
      if (chatHistory.length > 20) chatHistory.splice(0, chatHistory.length - 20);
    });
  }

  // ========================================================================
  // ARRANQUE
  // ========================================================================
  (async () => {
    await cargarConfiguracionPublica();
    cargarMenu();
    cargarServicios();
    cargarClientes();
    cargarResenas();
    cargarRedesSociales();
    if (document.querySelector("#servicio-detalle")) await cargarServicioDetalle();
  })();
})();