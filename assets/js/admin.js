const supabaseClient = window.supabaseClient;

// ==========================================================
// ELEMENTOS DEL DOM
// ==========================================================
const loginForm = document.querySelector("#login-form");
const loginButton = document.querySelector("#btn-login");
const loginError = document.querySelector("#login-error");

const serviceTableBody = document.querySelector("#tabla-servicios-body");
const clientTableBody = document.querySelector("#tabla-clientes-body");
const leadsTableBody = document.querySelector("#tabla-leads-body");
const leadStatusFilter = document.querySelector("#filtro-estado");

const serviceForm = document.querySelector("#form-nuevo-servicio");
const serviceFormContainer = document.querySelector("#contenedor-form-servicio");
const serviceIdInput = document.querySelector("#serv-id");
const serviceTitleInput = document.querySelector("#serv-titulo");
const serviceShortDescInput = document.querySelector("#serv-desc-corta");
const serviceLongDescInput = document.querySelector("#serv-desc-larga");
const serviceImageFileInput = document.querySelector("#serv-imagen-file");
const serviceImageUrlInput = document.querySelector("#serv-imagen-url-actual");
const newServiceButton = document.querySelector("#btn-nuevo-servicio");
const cancelServiceButton = document.querySelector("#btn-cancelar-servicio");

const clientForm = document.querySelector("#form-cliente");
const clientFormContainer = document.querySelector("#contenedor-form-cliente");
const clientIdInput = document.querySelector("#cli-id");
const clientNameInput = document.querySelector("#cli-nombre");
const clientLogoFileInput = document.querySelector("#cli-logo-file");
const clientLogoUrlInput = document.querySelector("#cli-logo-url-actual");
const newClientButton = document.querySelector("#btn-nuevo-cliente");
const cancelClientButton = document.querySelector("#btn-cancelar-cliente");

const socialTableBody = document.querySelector("#tabla-redes-body");
const socialForm = document.querySelector("#form-red");
const socialFormContainer = document.querySelector("#contenedor-form-red");
const socialIdInput = document.querySelector("#red-id");
const socialNameInput = document.querySelector("#red-nombre");
const socialUrlInput = document.querySelector("#red-url");
const socialIconInput = document.querySelector("#red-icono");
const socialActiveInput = document.querySelector("#red-activo");
const newSocialButton = document.querySelector("#btn-nueva-red");
const cancelSocialButton = document.querySelector("#btn-cancelar-red");

const menuTableBody = document.querySelector("#tabla-menu-body");
const menuForm = document.querySelector("#form-menu");
const menuFormContainer = document.querySelector("#contenedor-form-menu");
const menuIdInput = document.querySelector("#menu-id");
const menuLabelInput = document.querySelector("#menu-label");
const menuUrlInput = document.querySelector("#menu-url");
const menuOrderInput = document.querySelector("#menu-orden");
const menuCtaInput = document.querySelector("#menu-cta");
const menuActiveInput = document.querySelector("#menu-activo");
const newMenuButton = document.querySelector("#btn-nuevo-menu");
const cancelMenuButton = document.querySelector("#btn-cancelar-menu");

const resenasTableBody = document.querySelector("#tabla-resenas-body");
const resenaForm = document.querySelector("#form-resena");
const resenaFormContainer = document.querySelector("#contenedor-form-resena");
const resenaIdInput = document.querySelector("#resena-id");
const resenaAutorInput = document.querySelector("#resena-autor");
const resenaCargoInput = document.querySelector("#resena-cargo");
const resenaEmpresaInput = document.querySelector("#resena-empresa");
const resenaContenidoInput = document.querySelector("#resena-contenido");
const resenaCalificacionInput = document.querySelector("#resena-calificacion");
const resenaDestacadoInput = document.querySelector("#resena-destacado");
const resenaActivoInput = document.querySelector("#resena-activo");
const newResenaButton = document.querySelector("#btn-nueva-resena");
const cancelResenaButton = document.querySelector("#btn-cancelar-resena");

const configForm = document.querySelector("#form-configuracion");
const configPalettePreset = document.querySelector("#cfg-preset-paleta");
const configTabs = document.querySelectorAll("#configuracion .config-tab");
const configTabPanels = document.querySelectorAll("#configuracion .config-tab-panel");
const faqTableBody = document.querySelector("#tabla-faqs-body");
const faqForm = document.querySelector("#form-faq");
const faqFormContainer = document.querySelector("#contenedor-form-faq");
const faqIdInput = document.querySelector("#faq-id");
const faqQuestionInput = document.querySelector("#faq-pregunta");
const faqAnswerInput = document.querySelector("#faq-respuesta");
const faqOrderInput = document.querySelector("#faq-orden");
const faqActiveInput = document.querySelector("#faq-activo");
const newFaqButton = document.querySelector("#btn-nueva-faq");
const cancelFaqButton = document.querySelector("#btn-cancelar-faq");

const logoutButton = document.querySelector("#btn-logout");

// ==========================================================
// UTILIDADES
// ==========================================================
const iconPaths = {
  eye: [
    "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z",
    "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  ],
  check: ["M20 6 9 17l-5-5"],
  lock: [
    "M5 11h14v10H5z",
    "M8 11V7a4 4 0 0 1 8 0v4",
  ],
  edit: [
    "M16 4l4 4M4 20l4-.8L20 7a2.1 2.1 0 0 0-3-3L5 16l-1 4Z",
  ],
  whatsapp: [
    "M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21",
    "M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1",
  ],
};

function createIcon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "16");
  svg.setAttribute("height", "16");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const paths = iconPaths[name] || iconPaths.check;
  paths.forEach((d) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    svg.append(path);
  });
  return svg;
}

function createActionButton(className, ariaLabel, iconName) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `btn-icon ${className}`;
  button.setAttribute("aria-label", ariaLabel);
  button.setAttribute("title", ariaLabel);
  button.append(createIcon(iconName));
  return button;
}

function safeImageUrl(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

const imageResizeRules = {
  "cfg-logo-file": { maxWidth: 400, maxHeight: 400, mode: "contain", format: "image/png", quality: 0.85 },
  "cfg-logo-footer-file": { maxWidth: 600, maxHeight: 600, mode: "contain", format: "image/png", quality: 0.85 },
  "cfg-favicon-file": { maxWidth: 512, maxHeight: 512, mode: "cover", format: "image/png", quality: 1 },
  "cfg-nosotros-foto-file": { maxWidth: 1200, maxHeight: 800, mode: "contain", format: "image/webp", quality: 0.8 },
  "cfg-hero-poster-file": { maxWidth: 1200, maxHeight: 800, mode: "cover", format: "image/webp", quality: 0.8 },
  "cfg-hero-carrusel-files": { maxWidth: 1200, maxHeight: 800, mode: "cover", format: "image/webp", quality: 0.8 },
  "cfg-hero-imagen-file": { maxWidth: 1920, maxHeight: 1080, mode: "cover", format: "image/webp", quality: 0.8 },
  "serv-imagen-file": { maxWidth: 800, maxHeight: 600, mode: "cover", format: "image/webp", quality: 0.8 },
  "cli-logo-file": { maxWidth: 400, maxHeight: 200, mode: "contain", format: "image/png", quality: 0.85 },
};

const resizeImage = async (file, options) => {
  const { maxWidth, maxHeight, mode, format, quality = 0.85 } = options;
  if (!(maxWidth > 0) || !(maxHeight > 0) || !["contain", "cover"].includes(mode)) {
    throw new Error("Las opciones de redimensionado no son válidas.");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise((resolve, reject) => {
      const loadedImage = new Image();
      loadedImage.addEventListener("load", () => resolve(loadedImage), { once: true });
      loadedImage.addEventListener("error", () => reject(new Error("No se pudo cargar la imagen.")), { once: true });
      loadedImage.src = objectUrl;
    });

    const sourceWidth = image.naturalWidth;
    const sourceHeight = image.naturalHeight;
    if (!sourceWidth || !sourceHeight) throw new Error("La imagen no tiene dimensiones válidas.");

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) throw new Error("No se pudo preparar el redimensionado de la imagen.");

    if (mode === "contain") {
      const scale = Math.min(maxWidth / sourceWidth, maxHeight / sourceHeight, 1);
      canvas.width = Math.max(1, Math.round(sourceWidth * scale));
      canvas.height = Math.max(1, Math.round(sourceHeight * scale));
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
    } else {
      canvas.width = maxWidth;
      canvas.height = maxHeight;
      const scale = Math.max(maxWidth / sourceWidth, maxHeight / sourceHeight);
      const drawWidth = sourceWidth * scale;
      const drawHeight = sourceHeight * scale;
      context.drawImage(
        image,
        (maxWidth - drawWidth) / 2,
        (maxHeight - drawHeight) / 2,
        drawWidth,
        drawHeight
      );
    }

    const toBlob = (outputFormat) => new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => blob ? resolve(blob) : reject(new Error(`No se pudo exportar la imagen como ${outputFormat}.`)),
        outputFormat,
        quality
      );
    });

    try {
      return await toBlob(format);
    } catch (error) {
      if (format !== "image/webp") throw error;
      return toBlob("image/jpeg");
    }
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
};

const getImageExtension = (blob) => (
  blob.type === "image/jpeg" ? "jpg" : blob.type.split("/")[1]
);

// ==========================================================
// TOASTS
// ==========================================================
function mostrarToast(mensaje, tipo = "success") {
  let container = document.querySelector("#toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className = "toast-container";
    document.body.append(container);
  }
  const toast = document.createElement("div");
  toast.className = `toast toast-${tipo}`;
  toast.textContent = mensaje;
  container.append(toast);
  setTimeout(() => {
    toast.remove();
  }, 4000);
}

// ==========================================================
// LOGIN
// ==========================================================
if (loginForm && loginButton && loginError) {
  loginButton.addEventListener("click", async () => {
    loginError.hidden = true;
    loginError.textContent = "";
    if (!loginForm.reportValidity()) return;

    const email = document.querySelector("#login-email").value.trim();
    const password = document.querySelector("#login-password").value;
    loginButton.disabled = true;

    try {
      const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
      if (error) {
        loginError.textContent = "Credenciales incorrectas";
        loginError.hidden = false;
        return;
      }
      window.location.assign("dashboard.html");
    } catch (error) {
      console.error("No se pudo iniciar sesión.", error);
      loginError.textContent = "No se pudo iniciar sesión. Intenta de nuevo.";
      loginError.hidden = false;
    } finally {
      loginButton.disabled = false;
    }
  });
}

// ==========================================================
// LOGOUT
// ==========================================================
if (logoutButton) {
  logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    try {
      const { error } = await supabaseClient.auth.signOut({ scope: "local" });
      if (error) throw error;
      window.location.replace("admin.html");
    } catch (error) {
      console.error("No se pudo cerrar la sesión.", error);
      mostrarToast("No se pudo cerrar la sesión. Intenta de nuevo.", "error");
      logoutButton.disabled = false;
    }
  });
}

// ==========================================================
// SERVICIOS
// ==========================================================
const setServiceFormVisible = (visible) => {
  if (serviceFormContainer) serviceFormContainer.style.display = visible ? "block" : "none";
};

const resetServiceForm = () => {
  if (!serviceForm) return;
  serviceForm.reset();
  if (serviceIdInput) serviceIdInput.value = "";
  if (serviceImageUrlInput) serviceImageUrlInput.value = "";
  const submitBtn = serviceForm.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.textContent = "Guardar Servicio";
};

const cargarTablaServicios = async () => {
  if (!serviceTableBody) return;

  const showMessage = (message) => {
    serviceTableBody.replaceChildren();
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5;
    cell.textContent = message;
    row.append(cell);
    serviceTableBody.append(row);
  };

  showMessage("Cargando servicios...");
  try {
    const { data, error } = await supabaseClient
      .from("servicios")
      .select("id, titulo, descripcion_corta, imagen_url, activo")
      .order("id", { ascending: true });
    if (error) throw error;
    if (!Array.isArray(data)) throw new Error("La respuesta de servicios no es válida.");

    serviceTableBody.replaceChildren();
    if (!data.length) {
      showMessage("No hay servicios registrados.");
      return;
    }

    data.forEach((service) => {
      const row = document.createElement("tr");
      const titleCell = document.createElement("td");
      titleCell.textContent = service.titulo ?? "";
      row.append(titleCell);

      const descCell = document.createElement("td");
      descCell.textContent = service.descripcion_corta ?? "";
      row.append(descCell);

      const imageCell = document.createElement("td");
      const imageUrl = safeImageUrl(service.imagen_url);
      if (imageUrl) {
        const img = document.createElement("img");
        img.src = imageUrl;
        img.alt = `Imagen de ${service.titulo ?? "servicio"}`;
        img.loading = "lazy";
        img.className = "admin-service-thumbnail";
        imageCell.append(img);
      } else {
        imageCell.textContent = "—";
      }
      row.append(imageCell);

      const statusCell = document.createElement("td");
      statusCell.textContent = service.activo ? "Activo" : "Inactivo";
      statusCell.className = service.activo ? "status-active" : "status-inactive";
      row.append(statusCell);

      const actionsCell = document.createElement("td");
      actionsCell.className = "admin-table-actions";

      const editBtn = createActionButton("btn-edit", "Editar servicio", "edit");
      editBtn.dataset.id = String(service.id);

      const toggleBtn = createActionButton(
        "btn-toggle-status",
        service.activo ? "Desactivar servicio" : "Activar servicio",
        service.activo ? "lock" : "check"
      );
      toggleBtn.dataset.id = String(service.id);
      toggleBtn.dataset.active = String(Boolean(service.activo));

      actionsCell.append(editBtn, toggleBtn);
      row.append(actionsCell);
      serviceTableBody.append(row);
    });
  } catch (error) {
    console.error("No se pudieron cargar los servicios.", error);
    showMessage("No se pudieron cargar los servicios.");
  }
};

if (newServiceButton && serviceForm) {
  newServiceButton.addEventListener("click", () => {
    resetServiceForm();
    setServiceFormVisible(true);
    serviceTitleInput?.focus();
  });
}

if (cancelServiceButton) {
  cancelServiceButton.addEventListener("click", () => {
    resetServiceForm();
    setServiceFormVisible(false);
  });
}

if (serviceForm) {
  serviceForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = serviceForm.querySelector('button[type="submit"]');
    const id = serviceIdInput?.value.trim();
    const imageFile = serviceImageFileInput?.files[0];
    submitButton.disabled = true;

    try {
      let imageUrl = serviceImageUrlInput?.value.trim() || null;
      if (imageFile) {
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (!allowedTypes.includes(imageFile.type)) {
          throw new Error("Formato no válido. Usa una imagen JPG, PNG o WEBP.");
        }
        if (imageFile.size > 2 * 1024 * 1024) {
          throw new Error("La imagen supera el tamaño máximo de 2 MB.");
        }

        const uniqueId =
          globalThis.crypto?.randomUUID?.() ??
          `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const resizedImage = await resizeImage(imageFile, imageResizeRules["serv-imagen-file"]);
        const uniqueFileName = `${Date.now()}-${uniqueId}.${getImageExtension(resizedImage)}`;

        const { data: uploadedFile, error: uploadError } = await supabaseClient
          .storage
          .from("imagenes-servicios")
          .upload(uniqueFileName, resizedImage, { contentType: resizedImage.type, upsert: false });
        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabaseClient
          .storage
          .from("imagenes-servicios")
          .getPublicUrl(uploadedFile.path);
        imageUrl = publicUrlData.publicUrl;
      }

      const service = {
        titulo: serviceTitleInput.value.trim(),
        descripcion_corta: serviceShortDescInput.value.trim(),
        descripcion_larga: serviceLongDescInput.value.trim(),
        imagen_url: imageUrl,
      };

      if (id) {
        const { error } = await supabaseClient
          .from("servicios")
          .update(service)
          .eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await supabaseClient
          .from("servicios")
          .insert([{ ...service, activo: true }]);
        if (error) throw error;
      }

      resetServiceForm();
      setServiceFormVisible(false);
      await cargarTablaServicios();
      mostrarToast(id ? "Servicio actualizado" : "Servicio guardado", "success");
    } catch (error) {
      console.error("No se pudo guardar el servicio.", error);
      mostrarToast(`No se pudo guardar el servicio: ${error.message}`, "error");
    } finally {
      submitButton.disabled = false;
    }
  });
}

if (serviceTableBody) {
  serviceTableBody.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-id]");
    if (!button || !serviceTableBody.contains(button)) return;
    const id = button.dataset.id;

    if (button.classList.contains("btn-toggle-status")) {
      const isActive = button.dataset.active === "true";
      button.disabled = true;
      try {
        const { error } = await supabaseClient
          .from("servicios")
          .update({ activo: !isActive })
          .eq("id", id);
        if (error) throw error;
        await cargarTablaServicios();
        mostrarToast(`Servicio ${isActive ? "desactivado" : "activado"}`, "success");
      } catch (error) {
        console.error("No se pudo cambiar el estado del servicio.", error);
        mostrarToast(`No se pudo cambiar el estado: ${error.message}`, "error");
      } finally {
        button.disabled = false;
      }
      return;
    }

    if (button.classList.contains("btn-edit")) {
      button.disabled = true;
      try {
        const { data, error } = await supabaseClient
          .from("servicios")
          .select("*")
          .eq("id", id)
          .single();
        if (error) throw error;

        if (serviceIdInput) serviceIdInput.value = String(data.id);
        if (serviceTitleInput) serviceTitleInput.value = data.titulo ?? "";
        if (serviceShortDescInput) serviceShortDescInput.value = data.descripcion_corta ?? "";
        if (serviceLongDescInput) serviceLongDescInput.value = data.descripcion_larga ?? "";
        if (serviceImageFileInput) serviceImageFileInput.value = "";
        if (serviceImageUrlInput) serviceImageUrlInput.value = data.imagen_url ?? "";

        const submitBtn = serviceForm.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.textContent = "Actualizar Servicio";
        setServiceFormVisible(true);
        serviceTitleInput?.focus();
      } catch (error) {
        console.error("No se pudo cargar el servicio para editarlo.", error);
        mostrarToast(`No se pudo cargar el servicio: ${error.message}`, "error");
      } finally {
        button.disabled = false;
      }
    }
  });
}

// ==========================================================
// CLIENTES
// ==========================================================
const setClientFormVisible = (visible) => {
  if (clientFormContainer) clientFormContainer.style.display = visible ? "block" : "none";
};

const resetClientForm = () => {
  if (!clientForm) return;
  clientForm.reset();
  if (clientIdInput) clientIdInput.value = "";
  if (clientLogoUrlInput) clientLogoUrlInput.value = "";
  const submitBtn = clientForm.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.textContent = "Guardar Cliente";
};

const cargarTablaClientes = async () => {
  if (!clientTableBody) return;

  const showMessage = (message) => {
    clientTableBody.replaceChildren();
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.textContent = message;
    row.append(cell);
    clientTableBody.append(row);
  };

  showMessage("Cargando clientes...");
  try {
    const { data, error } = await supabaseClient
      .from("clientes")
      .select("id, nombre, logo_url, activo")
      .order("nombre", { ascending: true });
    if (error) throw error;
    if (!Array.isArray(data)) throw new Error("La respuesta de clientes no es válida.");

    clientTableBody.replaceChildren();
    if (!data.length) {
      showMessage("No hay clientes registrados.");
      return;
    }

    data.forEach((client) => {
      const row = document.createElement("tr");

      const nameCell = document.createElement("td");
      nameCell.textContent = client.nombre ?? "";
      row.append(nameCell);

      const logoCell = document.createElement("td");
      const logoUrl = safeImageUrl(client.logo_url);
      if (logoUrl) {
        const logo = document.createElement("img");
        logo.src = logoUrl;
        logo.alt = `Logo de ${client.nombre ?? "cliente"}`;
        logo.loading = "lazy";
        logo.className = "admin-client-logo-thumbnail";
        logoCell.append(logo);
      } else {
        logoCell.textContent = "—";
      }
      row.append(logoCell);

      const statusCell = document.createElement("td");
      statusCell.textContent = client.activo ? "Activo" : "Inactivo";
      statusCell.className = client.activo ? "status-active" : "status-inactive";
      row.append(statusCell);

      const actionsCell = document.createElement("td");
      actionsCell.className = "admin-table-actions";

      const editButton = createActionButton("btn-edit", "Editar cliente", "edit");
      editButton.dataset.id = String(client.id);

      const statusButton = createActionButton(
        "btn-toggle-status",
        client.activo ? "Desactivar cliente" : "Activar cliente",
        client.activo ? "lock" : "check"
      );
      statusButton.dataset.id = String(client.id);
      statusButton.dataset.active = String(Boolean(client.activo));

      actionsCell.append(editButton, statusButton);
      row.append(actionsCell);
      clientTableBody.append(row);
    });
  } catch (error) {
    console.error("No se pudieron cargar los clientes.", error);
    showMessage("No se pudieron cargar los clientes.");
  }
};

if (newClientButton && clientForm) {
  newClientButton.addEventListener("click", () => {
    resetClientForm();
    setClientFormVisible(true);
    clientNameInput?.focus();
  });
}

if (cancelClientButton) {
  cancelClientButton.addEventListener("click", () => {
    resetClientForm();
    setClientFormVisible(false);
  });
}

if (clientForm) {
  clientForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = clientForm.querySelector('button[type="submit"]');
    const id = clientIdInput?.value.trim();
    const logoFile = clientLogoFileInput?.files[0];
    submitButton.disabled = true;

    try {
      let logoUrl = clientLogoUrlInput?.value.trim() || null;
      if (logoFile) {
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (!allowedTypes.includes(logoFile.type)) {
          throw new Error("Formato no válido. Usa una imagen JPG, PNG o WEBP.");
        }
        if (logoFile.size > 2 * 1024 * 1024) {
          throw new Error("La imagen supera el tamaño máximo de 2 MB.");
        }

        const uniqueId =
          globalThis.crypto?.randomUUID?.() ??
          `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const resizedLogo = await resizeImage(logoFile, imageResizeRules["cli-logo-file"]);
        const uniqueFileName = `${Date.now()}-${uniqueId}.${getImageExtension(resizedLogo)}`;

        const { data: uploadedFile, error: uploadError } = await supabaseClient
          .storage
          .from("logos-clientes")
          .upload(uniqueFileName, resizedLogo, { contentType: resizedLogo.type, upsert: false });
        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabaseClient
          .storage
          .from("logos-clientes")
          .getPublicUrl(uploadedFile.path);
        logoUrl = publicUrlData.publicUrl;
      }

      const client = {
        nombre: clientNameInput.value.trim(),
        logo_url: logoUrl,
      };

      if (id) {
        const { error } = await supabaseClient
          .from("clientes")
          .update(client)
          .eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await supabaseClient
          .from("clientes")
          .insert([{ ...client, activo: true }]);
        if (error) throw error;
      }

      resetClientForm();
      setClientFormVisible(false);
      await cargarTablaClientes();
      mostrarToast(id ? "Cliente actualizado" : "Cliente guardado", "success");
    } catch (error) {
      console.error("No se pudo guardar el cliente.", error);
      mostrarToast(`No se pudo guardar el cliente: ${error.message}`, "error");
    } finally {
      submitButton.disabled = false;
    }
  });
}

if (clientTableBody) {
  clientTableBody.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-id]");
    if (!button || !clientTableBody.contains(button)) return;
    const id = button.dataset.id;

    if (button.classList.contains("btn-toggle-status")) {
      const isActive = button.dataset.active === "true";
      button.disabled = true;
      try {
        const { error } = await supabaseClient
          .from("clientes")
          .update({ activo: !isActive })
          .eq("id", id);
        if (error) throw error;
        await cargarTablaClientes();
        mostrarToast(`Cliente ${isActive ? "desactivado" : "activado"}`, "success");
      } catch (error) {
        console.error("No se pudo cambiar el estado del cliente.", error);
        mostrarToast(`No se pudo cambiar el estado: ${error.message}`, "error");
      } finally {
        button.disabled = false;
      }
      return;
    }

    if (button.classList.contains("btn-edit")) {
      button.disabled = true;
      try {
        const { data, error } = await supabaseClient
          .from("clientes")
          .select("*")
          .eq("id", id)
          .single();
        if (error) throw error;

        if (clientIdInput) clientIdInput.value = String(data.id);
        if (clientNameInput) clientNameInput.value = data.nombre ?? "";
        if (clientLogoFileInput) clientLogoFileInput.value = "";
        if (clientLogoUrlInput) clientLogoUrlInput.value = data.logo_url ?? "";

        const submitBtn = clientForm.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.textContent = "Actualizar Cliente";
        setClientFormVisible(true);
        clientNameInput?.focus();
      } catch (error) {
        console.error("No se pudo cargar el cliente para editarlo.", error);
        mostrarToast(`No se pudo cargar el cliente: ${error.message}`, "error");
      } finally {
        button.disabled = false;
      }
    }
  });
}

// ==========================================================
// REDES SOCIALES
// ==========================================================
const setSocialFormVisible = (visible) => {
  if (socialFormContainer) socialFormContainer.style.display = visible ? "block" : "none";
};

const resetSocialForm = () => {
  if (!socialForm) return;
  socialForm.reset();
  if (socialIdInput) socialIdInput.value = "";
  if (socialActiveInput) socialActiveInput.value = "";
  const submitButton = socialForm.querySelector('button[type="submit"]');
  if (submitButton) submitButton.textContent = "Guardar";
};

const cargarTablaRedes = async () => {
  if (!socialTableBody) return;

  const showMessage = (message) => {
    socialTableBody.replaceChildren();
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.textContent = message;
    row.append(cell);
    socialTableBody.append(row);
  };

  showMessage("Cargando redes sociales...");
  try {
    const { data, error } = await supabaseClient
      .from("redes_sociales")
      .select("id, nombre, url, icono, activo, orden")
      .order("orden", { ascending: true })
      .order("id", { ascending: true });
    if (error) throw error;
    if (!Array.isArray(data)) throw new Error("La respuesta de redes sociales no es válida.");

    socialTableBody.replaceChildren();
    if (!data.length) {
      showMessage("No hay redes sociales registradas.");
      return;
    }

    data.forEach((social) => {
      const row = document.createElement("tr");
      const nameCell = document.createElement("td");
      const urlCell = document.createElement("td");
      const statusCell = document.createElement("td");
      const actionsCell = document.createElement("td");

      nameCell.textContent = social.nombre ?? "";
      urlCell.textContent = social.url ?? "";
      statusCell.textContent = social.activo ? "Activo" : "Inactivo";
      statusCell.className = social.activo ? "status-active" : "status-inactive";

      const editButton = createActionButton("btn-edit", "Editar red social", "edit");
      editButton.dataset.id = String(social.id);

      const statusButton = createActionButton(
        "btn-toggle-status",
        social.activo ? "Desactivar red social" : "Activar red social",
        social.activo ? "lock" : "check"
      );
      statusButton.dataset.id = String(social.id);
      statusButton.dataset.active = String(Boolean(social.activo));

      actionsCell.className = "admin-table-actions";
      actionsCell.append(editButton, statusButton);
      row.append(nameCell, urlCell, statusCell, actionsCell);
      socialTableBody.append(row);
    });
  } catch (error) {
    console.error("No se pudieron cargar las redes sociales.", error);
    showMessage("No se pudieron cargar las redes sociales.");
  }
};

if (newSocialButton && socialForm) {
  newSocialButton.addEventListener("click", () => {
    resetSocialForm();
    setSocialFormVisible(true);
    socialNameInput?.focus();
  });
}

if (cancelSocialButton) {
  cancelSocialButton.addEventListener("click", () => {
    resetSocialForm();
    setSocialFormVisible(false);
  });
}

if (socialForm) {
  socialForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = socialForm.querySelector('button[type="submit"]');
    const id = socialIdInput?.value.trim();
    submitButton.disabled = true;

    try {
      const nombre = socialNameInput.value.trim();
      const url = socialUrlInput.value.trim();
      if (!nombre) throw new Error("Ingresa el nombre de la red social.");
      if (url !== "#" && !/^https?:\/\//i.test(url)) {
        throw new Error("La URL debe comenzar con http:// o https://, o ser #.");
      }

      const social = {
        nombre,
        url,
        icono: socialIconInput.value.trim() || null,
        activo: id ? socialActiveInput.value === "true" : true,
      };

      if (id) {
        const { error } = await supabaseClient
          .from("redes_sociales")
          .update(social)
          .eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await supabaseClient
          .from("redes_sociales")
          .insert([social]);
        if (error) throw error;
      }

      resetSocialForm();
      setSocialFormVisible(false);
      await cargarTablaRedes();
      mostrarToast(id ? "Red social actualizada" : "Red social guardada", "success");
    } catch (error) {
      console.error("No se pudo guardar la red social.", error);
      mostrarToast(`No se pudo guardar la red social: ${error.message}`, "error");
    } finally {
      submitButton.disabled = false;
    }
  });
}

if (socialTableBody) {
  socialTableBody.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-id]");
    if (!button || !socialTableBody.contains(button)) return;
    const id = button.dataset.id;

    if (button.classList.contains("btn-toggle-status")) {
      const isActive = button.dataset.active === "true";
      button.disabled = true;
      try {
        const { error } = await supabaseClient
          .from("redes_sociales")
          .update({ activo: !isActive })
          .eq("id", id);
        if (error) throw error;
        await cargarTablaRedes();
        mostrarToast(`Red social ${isActive ? "desactivada" : "activada"}`, "success");
      } catch (error) {
        console.error("No se pudo cambiar el estado de la red social.", error);
        mostrarToast(`No se pudo cambiar el estado: ${error.message}`, "error");
      } finally {
        button.disabled = false;
      }
      return;
    }

    if (button.classList.contains("btn-edit")) {
      button.disabled = true;
      try {
        const { data, error } = await supabaseClient
          .from("redes_sociales")
          .select("id, nombre, url, icono, activo")
          .eq("id", id)
          .single();
        if (error) throw error;

        socialIdInput.value = String(data.id);
        socialNameInput.value = data.nombre ?? "";
        socialUrlInput.value = data.url ?? "";
        socialIconInput.value = data.icono ?? "";
        socialActiveInput.value = String(Boolean(data.activo));
        socialForm.querySelector('button[type="submit"]').textContent = "Actualizar";
        setSocialFormVisible(true);
        socialNameInput.focus();
      } catch (error) {
        console.error("No se pudo cargar la red social para editarla.", error);
        mostrarToast(`No se pudo cargar la red social: ${error.message}`, "error");
      } finally {
        button.disabled = false;
      }
    }
  });
}

// ==========================================================
// MENÚ PRINCIPAL
// ==========================================================
const setMenuFormVisible = (visible) => {
  if (menuFormContainer) {
    menuFormContainer.style.display = visible ? "block" : "none";
  }
};

const resetMenuForm = () => {
  if (!menuForm) return;
  menuForm.reset();
  if (menuIdInput) menuIdInput.value = "";
  if (menuActiveInput) menuActiveInput.value = "";
  const submitButton = menuForm.querySelector('button[type="submit"]');
  if (submitButton) submitButton.textContent = "Guardar";
};

const cargarTablaMenu = async () => {
  if (!menuTableBody) return;

  const showMessage = (message) => {
    menuTableBody.replaceChildren();
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5;
    cell.textContent = message;
    row.append(cell);
    menuTableBody.append(row);
  };

  showMessage("Cargando enlaces del menú...");
  try {
    const { data, error } = await supabaseClient
      .from("menu_items")
      .select("id, label, url, orden, es_cta, activo")
      .order("orden", { ascending: true })
      .order("id", { ascending: true });
    if (error) throw error;
    if (!Array.isArray(data)) {
      throw new Error("La respuesta del menú no es válida.");
    }

    menuTableBody.replaceChildren();
    if (!data.length) {
      showMessage("No hay enlaces registrados.");
      return;
    }

    data.forEach((item) => {
      const row = document.createElement("tr");
      const labelCell = document.createElement("td");
      const urlCell = document.createElement("td");
      const orderCell = document.createElement("td");
      const statusCell = document.createElement("td");
      const actionsCell = document.createElement("td");

      labelCell.textContent = item.label ?? "";
      urlCell.textContent = item.url ?? "";
      orderCell.textContent = String(item.orden ?? 0);
      statusCell.textContent = item.activo ? "Activo" : "Inactivo";
      statusCell.className = item.activo ? "status-active" : "status-inactive";

      const editButton = createActionButton("btn-edit", "Editar enlace del menú", "edit");
      editButton.dataset.id = String(item.id);

      const statusButton = createActionButton(
        "btn-toggle-status",
        item.activo ? "Desactivar enlace" : "Activar enlace",
        item.activo ? "lock" : "check"
      );
      statusButton.dataset.id = String(item.id);
      statusButton.dataset.active = String(Boolean(item.activo));

      actionsCell.className = "admin-table-actions";
      actionsCell.append(editButton, statusButton);
      row.append(labelCell, urlCell, orderCell, statusCell, actionsCell);
      menuTableBody.append(row);
    });
  } catch (error) {
    console.error("No se pudo cargar el menú principal.", error);
    showMessage("No se pudo cargar el menú principal.");
  }
};

if (newMenuButton && menuForm) {
  newMenuButton.addEventListener("click", () => {
    resetMenuForm();
    setMenuFormVisible(true);
    menuLabelInput?.focus();
  });
}

if (cancelMenuButton) {
  cancelMenuButton.addEventListener("click", () => {
    resetMenuForm();
    setMenuFormVisible(false);
  });
}

if (menuForm) {
  menuForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = menuForm.querySelector('button[type="submit"]');
    const id = menuIdInput.value.trim();
    if (submitButton) submitButton.disabled = true;

    try {
      const label = menuLabelInput.value.trim();
      const url = menuUrlInput.value.trim();
      const orderValue = menuOrderInput.value.trim();
      const orden = orderValue === "" ? 0 : Number(orderValue);

      if (!label) throw new Error("Ingresa una etiqueta para el enlace.");
      if (!url.startsWith("#") && !url.startsWith("/") && !/^https?:\/\//i.test(url)) {
        throw new Error("La URL debe ser un enlace interno, una ruta o comenzar con http:// o https://.");
      }
      if (!Number.isInteger(orden)) throw new Error("El orden debe ser un número entero.");

      const menuItem = {
        label,
        url,
        orden,
        es_cta: menuCtaInput.checked,
        activo: id ? menuActiveInput.value === "true" : true,
      };

      if (id) {
        const { error } = await supabaseClient
          .from("menu_items")
          .update(menuItem)
          .eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await supabaseClient
          .from("menu_items")
          .insert([menuItem]);
        if (error) throw error;
      }

      resetMenuForm();
      setMenuFormVisible(false);
      await cargarTablaMenu();
      mostrarToast(id ? "Enlace actualizado" : "Enlace guardado", "success");
    } catch (error) {
      console.error("No se pudo guardar el enlace del menú.", error);
      mostrarToast(`No se pudo guardar el enlace: ${error.message}`, "error");
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}

if (menuTableBody) {
  menuTableBody.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-id]");
    if (!button || !menuTableBody.contains(button)) return;
    const id = button.dataset.id;

    if (button.classList.contains("btn-toggle-status")) {
      const isActive = button.dataset.active === "true";
      button.disabled = true;
      try {
        const { error } = await supabaseClient
          .from("menu_items")
          .update({ activo: !isActive })
          .eq("id", id);
        if (error) throw error;
        await cargarTablaMenu();
        mostrarToast(`Enlace ${isActive ? "desactivado" : "activado"}`, "success");
      } catch (error) {
        console.error("No se pudo cambiar el estado del enlace.", error);
        mostrarToast(`No se pudo cambiar el estado: ${error.message}`, "error");
      } finally {
        button.disabled = false;
      }
      return;
    }

    if (button.classList.contains("btn-edit")) {
      button.disabled = true;
      try {
        const { data, error } = await supabaseClient
          .from("menu_items")
          .select("id, label, url, orden, es_cta, activo")
          .eq("id", id)
          .single();
        if (error) throw error;

        menuIdInput.value = String(data.id);
        menuLabelInput.value = data.label ?? "";
        menuUrlInput.value = data.url ?? "";
        menuOrderInput.value = String(data.orden ?? 0);
        menuCtaInput.checked = Boolean(data.es_cta);
        menuActiveInput.value = String(Boolean(data.activo));
        menuForm.querySelector('button[type="submit"]').textContent = "Actualizar";
        setMenuFormVisible(true);
        menuLabelInput.focus();
      } catch (error) {
        console.error("No se pudo cargar el enlace para editarlo.", error);
        mostrarToast(`No se pudo cargar el enlace: ${error.message}`, "error");
      } finally {
        button.disabled = false;
      }
    }
  });
}

// ==========================================================
// PREGUNTAS FRECUENTES
// ==========================================================
const setFaqFormVisible = (visible) => {
  if (faqFormContainer) faqFormContainer.style.display = visible ? "block" : "none";
};

const resetFaqForm = () => {
  if (!faqForm) return;
  faqForm.reset();
  faqIdInput.value = "";
  faqActiveInput.value = "true";
  const submitButton = faqForm.querySelector('button[type="submit"]');
  if (submitButton) submitButton.textContent = "Guardar";
};

const cargarTablaFaqs = async () => {
  if (!faqTableBody) return;

  const showMessage = (message) => {
    faqTableBody.replaceChildren();
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.textContent = message;
    row.append(cell);
    faqTableBody.append(row);
  };

  showMessage("Cargando preguntas frecuentes...");
  try {
    const { data, error } = await supabaseClient
      .from("faqs")
      .select("id, pregunta, orden, activo")
      .order("orden", { ascending: true })
      .order("id", { ascending: true });
    if (error) throw error;
    if (!Array.isArray(data)) {
      throw new Error("La respuesta de preguntas frecuentes no es válida.");
    }

    faqTableBody.replaceChildren();
    if (!data.length) {
      showMessage("No hay preguntas frecuentes registradas.");
      return;
    }

    data.forEach((faq) => {
      const row = document.createElement("tr");
      const questionCell = document.createElement("td");
      const orderCell = document.createElement("td");
      const statusCell = document.createElement("td");
      const actionsCell = document.createElement("td");

      questionCell.textContent = faq.pregunta ?? "";
      orderCell.textContent = String(faq.orden ?? 0);
      statusCell.textContent = faq.activo ? "Activo" : "Inactivo";
      statusCell.className = faq.activo ? "status-active" : "status-inactive";

      const editButton = createActionButton("btn-edit", "Editar pregunta", "edit");
      editButton.dataset.id = String(faq.id);
      const statusButton = createActionButton(
        "btn-toggle-status",
        faq.activo ? "Desactivar pregunta" : "Activar pregunta",
        faq.activo ? "lock" : "check"
      );
      statusButton.dataset.id = String(faq.id);
      statusButton.dataset.active = String(Boolean(faq.activo));

      actionsCell.className = "admin-table-actions";
      actionsCell.append(editButton, statusButton);
      row.append(questionCell, orderCell, statusCell, actionsCell);
      faqTableBody.append(row);
    });
  } catch (error) {
    console.error("No se pudieron cargar las preguntas frecuentes.", error);
    showMessage("No se pudieron cargar las preguntas frecuentes.");
  }
};

if (newFaqButton && faqForm) {
  newFaqButton.addEventListener("click", () => {
    resetFaqForm();
    setFaqFormVisible(true);
    faqQuestionInput.focus();
  });
}

if (cancelFaqButton) {
  cancelFaqButton.addEventListener("click", () => {
    resetFaqForm();
    setFaqFormVisible(false);
  });
}

if (faqForm) {
  faqForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = faqForm.querySelector('button[type="submit"]');
    const id = faqIdInput.value.trim();
    if (submitButton) submitButton.disabled = true;

    try {
      const pregunta = faqQuestionInput.value.trim();
      const respuesta = faqAnswerInput.value.trim();
      const orderValue = faqOrderInput.value.trim();
      const orden = orderValue === "" ? 0 : Number(orderValue);
      if (!pregunta) throw new Error("Ingresa la pregunta.");
      if (!respuesta) throw new Error("Ingresa la respuesta.");
      if (!Number.isInteger(orden)) throw new Error("El orden debe ser un número entero.");

      const faq = {
        pregunta,
        respuesta,
        orden,
        activo: id ? faqActiveInput.value === "true" : true,
      };

      if (id) {
        const { error } = await supabaseClient
          .from("faqs")
          .update(faq)
          .eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await supabaseClient
          .from("faqs")
          .insert([faq]);
        if (error) throw error;
      }

      resetFaqForm();
      setFaqFormVisible(false);
      await cargarTablaFaqs();
      mostrarToast(id ? "Pregunta actualizada" : "Pregunta guardada", "success");
    } catch (error) {
      console.error("No se pudo guardar la pregunta frecuente.", error);
      mostrarToast(`No se pudo guardar la pregunta: ${error.message}`, "error");
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}

if (faqTableBody) {
  faqTableBody.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-id]");
    if (!button || !faqTableBody.contains(button)) return;
    const id = button.dataset.id;

    if (button.classList.contains("btn-toggle-status")) {
      const isActive = button.dataset.active === "true";
      button.disabled = true;
      try {
        const { error } = await supabaseClient
          .from("faqs")
          .update({ activo: !isActive })
          .eq("id", id);
        if (error) throw error;
        await cargarTablaFaqs();
        mostrarToast(`Pregunta ${isActive ? "desactivada" : "activada"}`, "success");
      } catch (error) {
        console.error("No se pudo cambiar el estado de la pregunta.", error);
        mostrarToast(`No se pudo cambiar el estado: ${error.message}`, "error");
      } finally {
        button.disabled = false;
      }
      return;
    }

    if (button.classList.contains("btn-edit")) {
      button.disabled = true;
      try {
        const { data, error } = await supabaseClient
          .from("faqs")
          .select("id, pregunta, respuesta, orden, activo")
          .eq("id", id)
          .single();
        if (error) throw error;

        faqIdInput.value = String(data.id);
        faqQuestionInput.value = data.pregunta ?? "";
        faqAnswerInput.value = data.respuesta ?? "";
        faqOrderInput.value = String(data.orden ?? 0);
        faqActiveInput.value = String(Boolean(data.activo));
        faqForm.querySelector('button[type="submit"]').textContent = "Actualizar";
        setFaqFormVisible(true);
        faqQuestionInput.focus();
      } catch (error) {
        console.error("No se pudo cargar la pregunta para editarla.", error);
        mostrarToast(`No se pudo cargar la pregunta: ${error.message}`, "error");
      } finally {
        button.disabled = false;
      }
    }
  });
}

// ==========================================================
// RESEÑAS
// ==========================================================
const setResenaFormVisible = (visible) => {
  if (resenaFormContainer) resenaFormContainer.style.display = visible ? "block" : "none";
};

const resetResenaForm = () => {
  if (!resenaForm) return;
  resenaForm.reset();
  resenaIdInput.value = "";
  resenaActivoInput.value = "";
  resenaCalificacionInput.value = "5";
  const submitButton = resenaForm.querySelector('button[type="submit"]');
  if (submitButton) submitButton.textContent = "Guardar";
};

const cargarTablaResenas = async () => {
  if (!resenasTableBody) return;

  const showMessage = (message) => {
    resenasTableBody.replaceChildren();
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.textContent = message;
    row.append(cell);
    resenasTableBody.append(row);
  };

  showMessage("Cargando reseñas...");
  try {
    const { data, error } = await supabaseClient
      .from("resenas")
      .select("id, autor, calificacion, activo, orden, creado_en")
      .order("orden", { ascending: true })
      .order("creado_en", { ascending: false });
    if (error) throw error;
    if (!Array.isArray(data)) throw new Error("La respuesta de reseñas no es válida.");

    resenasTableBody.replaceChildren();
    if (!data.length) {
      showMessage("No hay reseñas registradas.");
      return;
    }

    data.forEach((resena) => {
      const row = document.createElement("tr");
      const authorCell = document.createElement("td");
      const ratingCell = document.createElement("td");
      const statusCell = document.createElement("td");
      const actionsCell = document.createElement("td");

      authorCell.textContent = resena.autor ?? "";

      const rating = Number(resena.calificacion);
      const safeRating = Number.isFinite(rating)
        ? Math.min(5, Math.max(0, Math.round(rating)))
        : 0;
      const stars = document.createElement("span");
      stars.className = "resena-rating-stars";
      stars.setAttribute("role", "img");
      stars.setAttribute("aria-label", `${safeRating} de 5 estrellas`);
      for (let index = 1; index <= 5; index += 1) {
        const star = document.createElement("span");
        star.className = index <= safeRating
          ? "resena-rating-star"
          : "resena-rating-star is-empty";
        star.textContent = index <= safeRating ? "★" : "☆";
        stars.append(star);
      }
      ratingCell.append(stars);

      statusCell.textContent = resena.activo ? "Activo" : "Inactivo";
      statusCell.className = resena.activo ? "status-active" : "status-inactive";

      const editButton = createActionButton("btn-edit", "Editar reseña", "edit");
      editButton.dataset.id = String(resena.id);
      const statusButton = createActionButton(
        "btn-toggle-status",
        resena.activo ? "Desactivar reseña" : "Activar reseña",
        resena.activo ? "lock" : "check"
      );
      statusButton.dataset.id = String(resena.id);
      statusButton.dataset.active = String(Boolean(resena.activo));

      actionsCell.className = "admin-table-actions";
      actionsCell.append(editButton, statusButton);
      row.append(authorCell, ratingCell, statusCell, actionsCell);
      resenasTableBody.append(row);
    });
  } catch (error) {
    console.error("No se pudieron cargar las reseñas.", error);
    showMessage("No se pudieron cargar las reseñas.");
  }
};

if (newResenaButton && resenaForm) {
  newResenaButton.addEventListener("click", () => {
    resetResenaForm();
    setResenaFormVisible(true);
    resenaAutorInput.focus();
  });
}

if (cancelResenaButton) {
  cancelResenaButton.addEventListener("click", () => {
    resetResenaForm();
    setResenaFormVisible(false);
  });
}

if (resenaForm) {
  resenaForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = resenaForm.querySelector('button[type="submit"]');
    const id = resenaIdInput.value.trim();
    submitButton.disabled = true;

    try {
      const autor = resenaAutorInput.value.trim();
      const contenido = resenaContenidoInput.value.trim();
      const calificacion = Number(resenaCalificacionInput.value);
      if (!autor) throw new Error("Ingresa el nombre del autor.");
      if (!contenido) throw new Error("Ingresa el texto de la reseña.");
      if (!Number.isInteger(calificacion) || calificacion < 1 || calificacion > 5) {
        throw new Error("La calificación debe estar entre 1 y 5.");
      }

      const resena = {
        autor,
        cargo: resenaCargoInput.value.trim() || null,
        empresa: resenaEmpresaInput.value.trim() || null,
        contenido,
        calificacion,
        destacado: resenaDestacadoInput.checked,
        activo: id ? resenaActivoInput.value === "true" : true,
      };

      if (id) {
        const { error } = await supabaseClient
          .from("resenas")
          .update(resena)
          .eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await supabaseClient
          .from("resenas")
          .insert([{ ...resena, activo: true }]);
        if (error) throw error;
      }

      resetResenaForm();
      setResenaFormVisible(false);
      await cargarTablaResenas();
      mostrarToast(id ? "Reseña actualizada" : "Reseña guardada", "success");
    } catch (error) {
      console.error("No se pudo guardar la reseña.", error);
      mostrarToast(`No se pudo guardar la reseña: ${error.message}`, "error");
    } finally {
      submitButton.disabled = false;
    }
  });
}

if (resenasTableBody) {
  resenasTableBody.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-id]");
    if (!button || !resenasTableBody.contains(button)) return;
    const id = button.dataset.id;

    if (button.classList.contains("btn-toggle-status")) {
      const isActive = button.dataset.active === "true";
      button.disabled = true;
      try {
        const { error } = await supabaseClient
          .from("resenas")
          .update({ activo: !isActive })
          .eq("id", id);
        if (error) throw error;
        await cargarTablaResenas();
        mostrarToast(`Reseña ${isActive ? "desactivada" : "activada"}`, "success");
      } catch (error) {
        console.error("No se pudo cambiar el estado de la reseña.", error);
        mostrarToast(`No se pudo cambiar el estado: ${error.message}`, "error");
      } finally {
        button.disabled = false;
      }
      return;
    }

    if (button.classList.contains("btn-edit")) {
      button.disabled = true;
      try {
        const { data, error } = await supabaseClient
          .from("resenas")
          .select("id, autor, cargo, empresa, contenido, calificacion, destacado, activo")
          .eq("id", id)
          .single();
        if (error) throw error;

        resenaIdInput.value = String(data.id);
        resenaAutorInput.value = data.autor ?? "";
        resenaCargoInput.value = data.cargo ?? "";
        resenaEmpresaInput.value = data.empresa ?? "";
        resenaContenidoInput.value = data.contenido ?? "";
        resenaCalificacionInput.value = String(data.calificacion ?? 5);
        resenaDestacadoInput.checked = Boolean(data.destacado);
        resenaActivoInput.value = String(Boolean(data.activo));
        resenaForm.querySelector('button[type="submit"]').textContent = "Actualizar";
        setResenaFormVisible(true);
        resenaAutorInput.focus();
      } catch (error) {
        console.error("No se pudo cargar la reseña para editarla.", error);
        mostrarToast(`No se pudo cargar la reseña: ${error.message}`, "error");
      } finally {
        button.disabled = false;
      }
    }
  });
}

// ==========================================================
// LEADS
// ==========================================================
const cargarTablaLeads = async (filtroEstado = "") => {
  if (!leadsTableBody) return;

  const showMessage = (message) => {
    leadsTableBody.replaceChildren();
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 8;
    cell.textContent = message;
    row.append(cell);
    leadsTableBody.append(row);
  };

  showMessage("Cargando leads...");
  try {
    let query = supabaseClient
      .from("leads")
      .select("id, creado_en, nombre, telefono, servicio, zona, horario, notas, estado")
      .order("creado_en", { ascending: false });
    if (filtroEstado) query = query.eq("estado", filtroEstado);

    const { data, error } = await query;
    if (error) throw error;
    if (!Array.isArray(data)) throw new Error("La respuesta de leads no es válida.");

    leadsTableBody.replaceChildren();
    if (!data.length) {
      showMessage("No hay leads registrados.");
      return;
    }

    const statusLabels = { nuevo: "Nuevo", contactado: "Contactado", cerrado: "Cerrado" };

    data.forEach((lead) => {
      const row = document.createElement("tr");

      const dateCell = document.createElement("td");
      dateCell.textContent = lead.creado_en
        ? new Date(lead.creado_en).toLocaleDateString("es-BO")
        : "—";
      row.append(dateCell);

      const nameCell = document.createElement("td");
      nameCell.textContent = lead.nombre ?? "—";
      row.append(nameCell);

      const phoneCell = document.createElement("td");
      phoneCell.textContent = lead.telefono ?? "—";
      row.append(phoneCell);

      const serviceCell = document.createElement("td");
      serviceCell.textContent = lead.servicio ?? "—";
      row.append(serviceCell);

      const detailsCell = document.createElement("td");
      const line1 = document.createElement("div");
      line1.textContent = `${lead.zona || "—"} · ${lead.horario || "—"}`;
      detailsCell.append(line1);
      if (lead.notas) {
        const line2 = document.createElement("div");
        line2.style.fontSize = "0.8em";
        line2.style.color = "var(--muted)";
        line2.textContent =
          lead.notas.length > 60 ? `${lead.notas.substring(0, 60)}…` : lead.notas;
        detailsCell.append(line2);
      }
      row.append(detailsCell);

      const statusCell = document.createElement("td");
      const status = document.createElement("span");
      status.className = `lead-status ${lead.estado || "nuevo"}`;
      status.textContent = statusLabels[lead.estado] ?? String(lead.estado ?? "Sin estado");
      statusCell.append(status);
      row.append(statusCell);

      const actionsCell = document.createElement("td");
      actionsCell.className = "admin-table-actions";

      if (lead.estado === "nuevo" || lead.estado === "contactado") {
        const button = createActionButton(
          lead.estado === "nuevo" ? "btn-lead-contactado" : "btn-lead-cerrado",
          lead.estado === "nuevo" ? "Marcar como contactado" : "Marcar como cerrado",
          "check"
        );
        button.dataset.leadId = String(lead.id);
        actionsCell.append(button);
      }

      const phone = String(lead.telefono ?? "").replace(/\D/g, "");
      if (phone) {
        const whatsapp = document.createElement("a");
        whatsapp.className = "btn-icon btn-lead-whatsapp";
        whatsapp.href = `https://wa.me/${phone}`;
        whatsapp.target = "_blank";
        whatsapp.rel = "noopener noreferrer";
        whatsapp.setAttribute("aria-label", "Abrir WhatsApp");
        whatsapp.setAttribute("title", "Abrir WhatsApp");
        whatsapp.append(createIcon("whatsapp"));
        actionsCell.append(whatsapp);
      }

      row.append(actionsCell);
      leadsTableBody.append(row);
    });
  } catch (error) {
    console.error("No se pudieron cargar los leads.", error);
    showMessage("No se pudieron cargar los leads.");
  }
};

if (leadsTableBody) {
  leadsTableBody.addEventListener("click", async (event) => {
    const button = event.target.closest(".btn-lead-contactado, .btn-lead-cerrado");
    if (!button || !leadsTableBody.contains(button)) return;

    const estado = button.classList.contains("btn-lead-contactado") ? "contactado" : "cerrado";
    button.disabled = true;
    try {
      const { error } = await supabaseClient
        .from("leads")
        .update({ estado })
        .eq("id", button.dataset.leadId);
      if (error) throw error;
      await cargarTablaLeads(leadStatusFilter?.value ?? "");
      mostrarToast(`Lead marcado como ${estado}`, "success");
    } catch (error) {
      console.error("No se pudo actualizar el estado del lead.", error);
      mostrarToast(`No se pudo actualizar el lead: ${error.message}`, "error");
    } finally {
      button.disabled = false;
    }
  });
}

if (leadStatusFilter) {
  leadStatusFilter.addEventListener("change", () => cargarTablaLeads(leadStatusFilter.value));
}

// ==========================================================
// CONFIGURACIÓN DE MARCA
// ==========================================================
const configurationFields = [
  ["empresa_nombre", "#cfg-nombre"],
  ["eslogan", "#cfg-eslogan"],
  ["actividad", "#cfg-actividad"],
  ["telefono_fijo", "#cfg-telefono-fijo"],
  ["telefono_movil", "#cfg-telefono-movil"],
  ["whatsapp", "#cfg-whatsapp"],
  ["email", "#cfg-email"],
  ["direccion", "#cfg-direccion"],
  ["ciudad", "#cfg-ciudad"],
  ["pais", "#cfg-pais"],
  ["horario", "#cfg-horario"],
  ["color_primario", "#cfg-color-primario"],
  ["color_acento", "#cfg-color-acento"],
  ["color_fondo", "#cfg-color-fondo"],
  ["border_radius", "#cfg-border-radius"],
  ["font_family", "#cfg-font-family"],
  ["font_display", "#cfg-font-display"],
  ["logo_url", "#cfg-logo-url"],
  ["logo_footer_url", "#cfg-logo-footer-url"],
  ["favicon_url", "#cfg-favicon-url"],
  ["navbar_brand_text", "#cfg-navbar-brand-text"],
  ["hero_fondo_modo", "#cfg-hero-modo"],
  ["hero_video_url", "#cfg-hero-video-url"],
  ["hero_video_poster_url", "#cfg-hero-poster-url"],
  ["hero_carrusel_urls", "#cfg-hero-carrusel-urls"],
  ["hero_imagen_url", "#cfg-hero-imagen-url"],
  ["hero_eyebrow", "#cfg-hero-eyebrow"],
  ["hero_titulo", "#cfg-hero-titulo"],
  ["hero_subtitulo", "#cfg-hero-subtitulo"],
  ["hero_boton1_texto", "#cfg-hero-boton1-texto"],
  ["hero_boton1_url", "#cfg-hero-boton1-url"],
  ["hero_boton2_texto", "#cfg-hero-boton2-texto"],
  ["hero_boton2_url", "#cfg-hero-boton2-url"],
  ["hero_proof1", "#cfg-hero-proof1"],
  ["hero_proof2", "#cfg-hero-proof2"],
  ["nosotros_titulo", "#cfg-nosotros-titulo"],
  ["nosotros_texto", "#cfg-nosotros-texto"],
  ["nosotros_foto_url", "#cfg-nosotros-foto-url"],
  ["why_title_1", "#cfg-why-title-1"],
  ["why_text_1", "#cfg-why-text-1"],
  ["why_icon_1", "#cfg-why-icon-1"],
  ["why_title_2", "#cfg-why-title-2"],
  ["why_text_2", "#cfg-why-text-2"],
  ["why_icon_2", "#cfg-why-icon-2"],
  ["why_title_3", "#cfg-why-title-3"],
  ["why_text_3", "#cfg-why-text-3"],
  ["why_icon_3", "#cfg-why-icon-3"],
];

const configurationColorVariables = {
  color_primario: "--navy",
  color_acento: "--gold",
  color_fondo: "--paper",
};

const colorPresets = {
  corporativo: {
    color_primario: "#0D1B2A",
    color_acento: "#C9A227",
    color_fondo: "#F7F8F6",
  },
  verde: {
    color_primario: "#111A16",
    color_acento: "#2D8A5E",
    color_fondo: "#F2F4F2",
  },
  calido: {
    color_primario: "#4A2F24",
    color_acento: "#B77945",
    color_fondo: "#F7F0E3",
  },
  minimalista: {
    color_primario: "#3E4656",
    color_acento: "#5555A5",
    color_fondo: "#F3F4F6",
  },
  burdeos: {
    color_primario: "#4A1525",
    color_acento: "#B08D57",
    color_fondo: "#F8F3EC",
  },
};

const configurationColorInputs = {
  color_primario: "#cfg-color-primario",
  color_acento: "#cfg-color-acento",
  color_fondo: "#cfg-color-fondo",
};

const configurationColorOutputs = {
  color_primario: "#cfg-color-primario-hex",
  color_acento: "#cfg-color-acento-hex",
  color_fondo: "#cfg-color-fondo-hex",
};

const configurationImageFields = [
  {
    fieldName: "cfg-logo-file",
    column: "logo_url",
    fileSelector: "#cfg-logo-file",
    urlSelector: "#cfg-logo-url",
    previewSelector: "#cfg-logo-preview",
    detectPalette: true,
  },
  {
    fieldName: "cfg-logo-footer-file",
    column: "logo_footer_url",
    fileSelector: "#cfg-logo-footer-file",
    urlSelector: "#cfg-logo-footer-url",
    previewSelector: "#cfg-logo-footer-preview",
  },
  {
    fieldName: "cfg-favicon-file",
    column: "favicon_url",
    fileSelector: "#cfg-favicon-file",
    urlSelector: "#cfg-favicon-url",
    previewSelector: "#cfg-favicon-preview",
  },
  {
    fieldName: "cfg-nosotros-foto-file",
    column: "nosotros_foto_url",
    fileSelector: "#cfg-nosotros-foto-file",
    urlSelector: "#cfg-nosotros-foto-url",
    previewSelector: "#cfg-nosotros-foto-preview",
  },
  {
    fieldName: "cfg-hero-poster-file",
    column: "hero_poster_url",
    fileSelector: "#cfg-hero-poster-file",
    urlSelector: "#cfg-hero-poster-url",
    previewSelector: null,
  },
  {
    fieldName: "cfg-hero-imagen-file",
    column: "hero_imagen_url",
    fileSelector: "#cfg-hero-imagen-file",
    urlSelector: "#cfg-hero-imagen-url",
    previewSelector: null,
  },
];

let heroCarouselUrls = [];

const parseHeroCarouselUrls = (value) => {
  let urls = value;
  if (typeof urls === "string") {
    try {
      urls = JSON.parse(urls || "[]");
    } catch (error) {
      console.error("No se pudieron leer las URLs del carrusel.", error);
      return [];
    }
  }
  if (!Array.isArray(urls)) {
    if (urls != null && urls !== "") {
      console.error("Las URLs guardadas del carrusel no tienen un formato válido.");
    }
    return [];
  }
  return urls.filter((url) => typeof url === "string" && safeImageUrl(url));
};

const renderHeroCarouselPreview = () => {
  const preview = configForm?.querySelector("#cfg-hero-carrusel-preview");
  if (!preview) return;

  preview.replaceChildren();
  heroCarouselUrls.forEach((url, index) => {
    const safeUrl = safeImageUrl(url);
    if (!safeUrl) return;

    const item = document.createElement("div");
    item.className = "config-carousel-item";
    const image = document.createElement("img");
    image.src = safeUrl;
    image.alt = `Imagen ${index + 1} del carrusel`;
    image.loading = "lazy";
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "config-carousel-remove";
    removeButton.textContent = "×";
    removeButton.setAttribute("aria-label", `Eliminar imagen ${index + 1} del carrusel`);
    removeButton.addEventListener("click", () => {
      heroCarouselUrls.splice(index, 1);
      syncHeroCarouselUrls();
    });
    item.append(image, removeButton);
    preview.append(item);
  });
};

const syncHeroCarouselUrls = () => {
  const urlsInput = configForm?.querySelector("#cfg-hero-carrusel-urls");
  if (urlsInput) urlsInput.value = JSON.stringify(heroCarouselUrls);
  renderHeroCarouselPreview();
};

const updateHeroModeBlocks = () => {
  const modeSelect = configForm?.querySelector("#cfg-hero-modo");
  if (!modeSelect) return;
  if (!["video", "carrusel", "imagen"].includes(modeSelect.value)) {
    modeSelect.value = "video";
  }
  ["video", "carrusel", "imagen"].forEach((mode) => {
    const block = configForm.querySelector(`#cfg-hero-${mode}-block`);
    if (block) block.hidden = modeSelect.value !== mode;
  });
};

const applyConfigurationColor = (column, value) => {
  const variable = configurationColorVariables[column];
  if (variable && /^#[0-9a-f]{6}$/i.test(value)) {
    document.documentElement.style.setProperty(variable, value);
  }
  const output = document.querySelector(configurationColorOutputs[column]);
  if (output) output.textContent = value.toUpperCase();
};

const uploadConfigImage = async (file, fieldName) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  const isHeroImage = fieldName.startsWith("cfg-hero-");
  if (isHeroImage ? !file.type.startsWith("image/") : !allowedTypes.includes(file.type)) {
    throw new Error(isHeroImage
      ? "El archivo seleccionado no es una imagen válida."
      : "Formato no válido. Usa una imagen JPG, PNG o WEBP.");
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new Error("La imagen supera el tamaño máximo de 2 MB.");
  }

  const uniqueId = globalThis.crypto?.randomUUID?.()
    ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const resizeOptions = imageResizeRules[fieldName];
  if (!resizeOptions) throw new Error("No hay una regla de redimensionado para esta imagen.");
  const resizedImage = await resizeImage(file, resizeOptions);
  const fileName = `${fieldName}-${Date.now()}-${uniqueId}.${getImageExtension(resizedImage)}`;
  const { data, error } = await supabaseClient
    .storage
    .from("marca-empresa")
    .upload(fileName, resizedImage, { contentType: resizedImage.type, upsert: false });
  if (error) throw error;

  const { data: publicUrlData } = supabaseClient
    .storage
    .from("marca-empresa")
    .getPublicUrl(data.path);
  if (!publicUrlData?.publicUrl) {
    throw new Error("No se pudo obtener la URL pública de la imagen.");
  }
  return publicUrlData.publicUrl;
};

const uploadHeroVideo = async (file) => {
  const extensions = { "video/mp4": "mp4", "video/webm": "webm" };
  const extension = extensions[file.type];
  if (!extension) throw new Error("Formato no válido. Usa un video MP4 o WebM.");
  if (file.size > 25 * 1024 * 1024) {
    throw new Error("El video supera el tamaño máximo de 25 MB.");
  }

  const uniqueId = globalThis.crypto?.randomUUID?.()
    ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const fileName = `hero-video-${Date.now()}-${uniqueId}.${extension}`;
  const { data, error } = await supabaseClient
    .storage
    .from("marca-empresa")
    .upload(fileName, file, { contentType: file.type, upsert: false });
  if (error) throw error;

  const { data: publicUrlData } = supabaseClient
    .storage
    .from("marca-empresa")
    .getPublicUrl(data.path);
  if (!publicUrlData?.publicUrl) {
    throw new Error("No se pudo obtener la URL pública del video.");
  }
  return publicUrlData.publicUrl;
};

const setConfigImagePreview = (imageField, url) => {
  if (!imageField.previewSelector) return;
  const preview = configForm.querySelector(imageField.previewSelector);
  if (!preview) return;
  const safeUrl = safeImageUrl(url);
  if (safeUrl) {
    preview.src = safeUrl;
    preview.hidden = false;
  } else {
    preview.removeAttribute("src");
    preview.hidden = true;
  }
};

const applyColorPreset = (presetName) => {
  const preset = colorPresets[presetName];
  if (!preset || !configForm) return;

  Object.entries(preset).forEach(([column, value]) => {
    const input = configForm.querySelector(configurationColorInputs[column]);
    if (!input) return;
    input.value = value;
    applyConfigurationColor(column, value);
  });
};

const readFileAsDataUrl = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    if (typeof reader.result === "string") resolve(reader.result);
    else reject(new Error("No se pudo leer el archivo de imagen."));
  }, { once: true });
  reader.addEventListener("error", () => reject(new Error("No se pudo leer el archivo de imagen.")), { once: true });
  reader.readAsDataURL(file);
});

const extractLogoPalette = (dataUrl) => new Promise((resolve, reject) => {
  const image = new Image();
  image.addEventListener("load", () => {
    try {
      if (typeof window.ColorThief !== "function") {
        throw new Error("No se pudo cargar el detector de colores.");
      }

      const maxDimension = 200;
      const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) throw new Error("No se pudo procesar la imagen del logo.");
      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      const palette = new window.ColorThief().getPalette(canvas, 8);
      if (!Array.isArray(palette) || !palette.length) {
        throw new Error("No se pudieron detectar colores en el logo.");
      }

      const luminance = ([red, green, blue]) => 0.2126 * red + 0.7152 * green + 0.0722 * blue;
      const saturation = ([red, green, blue]) => {
        const maximum = Math.max(red, green, blue);
        const minimum = Math.min(red, green, blue);
        return maximum === 0 ? 0 : (maximum - minimum) / maximum;
      };
      const toHex = (rgb) => `#${rgb.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;
      const darkest = [...palette].sort((a, b) => luminance(a) - luminance(b))[0];
      const mostSaturated = [...palette].sort((a, b) => saturation(b) - saturation(a))[0];
      const lightest = [...palette].sort((a, b) => luminance(b) - luminance(a))[0];

      resolve({
        color_primario: toHex(darkest),
        color_acento: toHex(mostSaturated),
        color_fondo: toHex(lightest),
      });
    } catch (error) {
      reject(error);
    }
  }, { once: true });
  image.addEventListener("error", () => reject(new Error("El archivo no es una imagen válida.")), { once: true });
  image.src = dataUrl;
});

const cargarConfiguracion = async () => {
  if (!configForm) return;

  try {
    const { data, error } = await supabaseClient
      .from("configuracion")
      .select("*")
      .eq("id", 1)
      .single();
    if (error) throw error;
    if (!data) throw new Error("No se encontró la configuración de marca.");

    configurationFields.forEach(([column, selector]) => {
      const field = configForm.querySelector(selector);
      if (!field) return;

      const value = data[column];
      if (field.type === "color") {
        const variable = configurationColorVariables[column];
        const fallback = getComputedStyle(document.documentElement)
          .getPropertyValue(variable)
          .trim();
        field.value = typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)
          ? value
          : fallback;
        applyConfigurationColor(column, field.value);
      } else {
        if (column === "border_radius") {
          const allowedRadii = ["0", "4px", "8px", "16px", "999px"];
          const savedRadius = String(value ?? "0");
          field.value = allowedRadii.includes(savedRadius) ? savedRadius : "0";
        } else if (column === "hero_carrusel_urls") {
          heroCarouselUrls = parseHeroCarouselUrls(value);
          field.value = JSON.stringify(heroCarouselUrls);
        } else if (column === "font_family" || column === "font_display") {
          const availableFonts = Array.from(field.options, (option) => option.value);
          if (value != null && availableFonts.includes(String(value))) {
            field.value = String(value);
          }
        } else {
          field.value = value == null ? "" : String(value);
        }
      }
    });

    configurationImageFields.forEach((imageField) => {
      const urlInput = configForm.querySelector(imageField.urlSelector);
      setConfigImagePreview(imageField, urlInput.value);
    });
    updateHeroModeBlocks();
    renderHeroCarouselPreview();
  } catch (error) {
    console.error("No se pudo cargar la configuración de marca.", error);
    mostrarToast(`No se pudo cargar la configuración: ${error.message}`, "error");
  }
};

if (configForm) {
  configTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const selectedTab = tab.dataset.tab;
      configTabs.forEach((candidate) => {
        const isActive = candidate.dataset.tab === selectedTab;
        candidate.classList.toggle("active", isActive);
        candidate.setAttribute("aria-selected", String(isActive));
      });
      configTabPanels.forEach((panel) => {
        const isActive = panel.dataset.tab === selectedTab;
        panel.classList.toggle("active", isActive);
        panel.hidden = !isActive;
      });
      const configActions = configForm.querySelector(".config-actions");
      if (configActions) {
        configActions.hidden = ["faq", "menu", "redes"].includes(selectedTab);
      }
    });
  });

  const heroModeSelect = configForm.querySelector("#cfg-hero-modo");
  const heroVideoFileInput = configForm.querySelector("#cfg-hero-video-file");
  const heroVideoUrlInput = configForm.querySelector("#cfg-hero-video-url");
  const heroCarouselFileInput = configForm.querySelector("#cfg-hero-carrusel-files");

  updateHeroModeBlocks();
  heroModeSelect?.addEventListener("change", updateHeroModeBlocks);

  heroVideoFileInput?.addEventListener("change", async () => {
    const file = heroVideoFileInput.files[0];
    if (!file) return;
    heroVideoFileInput.disabled = true;
    try {
      heroVideoUrlInput.value = await uploadHeroVideo(file);
      mostrarToast("Video del Hero cargado", "success");
    } catch (error) {
      console.error("No se pudo cargar el video del Hero.", error);
      mostrarToast(`No se pudo cargar el video: ${error.message}`, "error");
    } finally {
      heroVideoFileInput.disabled = false;
      heroVideoFileInput.value = "";
    }
  });

  heroCarouselFileInput?.addEventListener("change", async () => {
    const files = Array.from(heroCarouselFileInput.files);
    if (!files.length) return;
    heroCarouselFileInput.disabled = true;
    let uploadedCount = 0;
    try {
      for (const file of files) {
        const url = await uploadConfigImage(file, "cfg-hero-carrusel-files");
        heroCarouselUrls.push(url);
        syncHeroCarouselUrls();
        uploadedCount += 1;
      }
      mostrarToast(
        uploadedCount === 1 ? "Imagen añadida al carrusel" : `${uploadedCount} imágenes añadidas al carrusel`,
        "success"
      );
    } catch (error) {
      console.error("No se pudo cargar una imagen del carrusel.", error);
      mostrarToast(`No se pudo cargar una imagen: ${error.message}`, "error");
    } finally {
      heroCarouselFileInput.disabled = false;
      heroCarouselFileInput.value = "";
    }
  });

  configPalettePreset?.addEventListener("change", () => {
    if (configPalettePreset.value !== "personalizada") {
      applyColorPreset(configPalettePreset.value);
    }
  });

  Object.entries(configurationColorVariables).forEach(([column]) => {
    const input = configForm.querySelector(configurationColorInputs[column]);
    input?.addEventListener("input", () => {
      applyConfigurationColor(column, input.value);
      if (configPalettePreset) configPalettePreset.value = "personalizada";
    });
  });

  configForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = configForm.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;

    try {
      const configuration = Object.fromEntries(
        configurationFields.map(([column, selector]) => [
          column,
          configForm.querySelector(selector).value.trim(),
        ])
      );
      const { error } = await supabaseClient
        .from("configuracion")
        .update(configuration)
        .eq("id", 1);
      if (error) throw error;

      mostrarToast("Configuración guardada", "success");
      await cargarConfiguracion();
    } catch (error) {
      console.error("No se pudo guardar la configuración de marca.", error);
      mostrarToast(`No se pudo guardar la configuración: ${error.message}`, "error");
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });

  configurationImageFields.forEach((imageField) => {
    const fileInput = configForm.querySelector(imageField.fileSelector);
    fileInput.addEventListener("change", async () => {
      const file = fileInput.files[0];
      if (!file) return;
      fileInput.disabled = true;

      try {
        const url = await uploadConfigImage(file, imageField.fieldName);
        const urlInput = configForm.querySelector(imageField.urlSelector);
        urlInput.value = url;
        setConfigImagePreview(imageField, url);
        mostrarToast("Imagen cargada", "success");

        if (imageField.detectPalette) {
          try {
            const dataUrl = await readFileAsDataUrl(file);
            const palette = await extractLogoPalette(dataUrl);
            Object.entries(palette).forEach(([column, value]) => {
              const input = configForm.querySelector(configurationColorInputs[column]);
              if (!input) return;
              input.value = value;
              applyConfigurationColor(column, value);
            });
            if (configPalettePreset) configPalettePreset.value = "personalizada";
          } catch (error) {
            console.error("No se pudo detectar la paleta del logo.", error);
            mostrarToast("El logo se cargó, pero no se pudo detectar su paleta.", "error");
          }
        }
      } catch (error) {
        console.error("No se pudo cargar la imagen de configuración.", error);
        mostrarToast(`No se pudo cargar la imagen: ${error.message}`, "error");
      } finally {
        fileInput.disabled = false;
        fileInput.value = "";
      }
    });
  });
}

// ==========================================================
// INICIALIZACIÓN DEL DASHBOARD (sin race condition)
// ==========================================================
(async () => {
  if (!document.querySelector(".dashboard-page")) return;

  try {
    const { data, error } = await supabaseClient.auth.getUser();
    if (error || !data.user) {
      window.location.replace("admin.html");
      return;
    }

    document.documentElement.classList.add("auth-ready");

    cargarTablaServicios();
    cargarTablaClientes();
    cargarTablaRedes();
    cargarTablaMenu();
    cargarTablaResenas();
    cargarTablaFaqs();
    cargarTablaLeads();
    cargarConfiguracion();
  } catch (error) {
    console.error("No se pudo verificar la sesión.", error);
    window.location.replace("admin.html");
  }
})();