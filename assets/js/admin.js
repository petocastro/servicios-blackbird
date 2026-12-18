const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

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
        const safeFileName = imageFile.name.replace(/[^a-zA-Z0-9._-]/g, "_") || "imagen";
        const uniqueFileName = `${Date.now()}-${uniqueId}-${safeFileName}`;

        const { data: uploadedFile, error: uploadError } = await supabaseClient
          .storage
          .from("imagenes-servicios")
          .upload(uniqueFileName, imageFile, { contentType: imageFile.type, upsert: false });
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
        const safeFileName = logoFile.name.replace(/[^a-zA-Z0-9._-]/g, "_") || "logo";
        const uniqueFileName = `${Date.now()}-${uniqueId}-${safeFileName}`;

        const { data: uploadedFile, error: uploadError } = await supabaseClient
          .storage
          .from("logos-clientes")
          .upload(uniqueFileName, logoFile, { contentType: logoFile.type, upsert: false });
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
    cargarTablaResenas();
    cargarTablaLeads();
  } catch (error) {
    console.error("No se pudo verificar la sesión.", error);
    window.location.replace("admin.html");
  }
})();