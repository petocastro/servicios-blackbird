function mostrarToast(mensaje, tipo) {
  const container = document.querySelector("#toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  const toastType = tipo === "error" ? "error" : "success";
  toast.className = `toast toast-${toastType}`;
  toast.setAttribute("role", toastType === "error" ? "alert" : "status");
  toast.textContent = mensaje;
  container.append(toast);

  window.setTimeout(() => {
    toast.classList.add("toast-exit");
    window.setTimeout(() => toast.remove(), 400);
  }, 3600);
}

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const loginForm = document.querySelector("#login-form");
const loginButton = document.querySelector("#btn-login");
const loginError = document.querySelector("#login-error");

if (loginForm && loginButton && loginError) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    loginError.hidden = true;
    loginError.textContent = "";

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

const serviceTableBody = document.querySelector("#tabla-servicios-body");
const serviceForm = document.querySelector("#form-nuevo-servicio");
const serviceFormContainer = document.querySelector("#contenedor-form-servicio");
const serviceIdInput = document.querySelector("#serv-id");
const newServiceButton = document.querySelector("#btn-nuevo-servicio");
const cancelServiceButton = document.querySelector("#btn-cancelar-servicio");

const setServiceFormVisible = (visible) => {
  if (serviceFormContainer) serviceFormContainer.style.display = visible ? "block" : "none";
};

const resetServiceForm = () => {
  serviceForm.reset();
  serviceIdInput.value = "";
  serviceForm.querySelector('button[type="submit"]').textContent = "Guardar Servicio";
};

const showServiceTableMessage = (message) => {
  serviceTableBody.replaceChildren();
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.colSpan = 5;
  cell.textContent = message;
  row.append(cell);
  serviceTableBody.append(row);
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

const cargarTablaServicios = async () => {
  if (!serviceTableBody) return;
  showServiceTableMessage("Cargando servicios...");

  try {
    const { data, error } = await supabaseClient
      .from("servicios")
      .select("id, titulo, descripcion_corta, imagen_url, activo")
      .order("id", { ascending: true });
    if (error) throw error;

    serviceTableBody.replaceChildren();
    if (!data.length) {
      showServiceTableMessage("No hay servicios registrados.");
      return;
    }

    data.forEach((service) => {
      const row = document.createElement("tr");
      const titleCell = document.createElement("td");
      const descriptionCell = document.createElement("td");
      const imageCell = document.createElement("td");
      const statusCell = document.createElement("td");
      const actionsCell = document.createElement("td");
      const editButton = document.createElement("button");
      const statusButton = document.createElement("button");

      titleCell.textContent = service.titulo ?? "";
      descriptionCell.textContent = service.descripcion_corta ?? "";
      const imageUrl = safeImageUrl(service.imagen_url);
      if (imageUrl) {
        const image = document.createElement("img");
        image.src = imageUrl;
        image.alt = `Imagen de ${service.titulo ?? "servicio"}`;
        image.loading = "lazy";
        image.className = "admin-service-thumbnail";
        imageCell.append(image);
      } else {
        imageCell.textContent = "—";
      }
      statusCell.textContent = service.activo ? "Activo" : "Inactivo";
      statusCell.className = service.activo ? "status-active" : "status-inactive";

      editButton.type = "button";
      editButton.className = "btn-edit";
      editButton.dataset.id = String(service.id);
      editButton.textContent = "Editar";

      statusButton.type = "button";
      statusButton.className = "btn-toggle-status";
      statusButton.dataset.id = String(service.id);
      statusButton.dataset.active = String(Boolean(service.activo));
      statusButton.textContent = service.activo ? "Desactivar" : "Activar";

      actionsCell.className = "admin-table-actions";
      actionsCell.append(editButton, statusButton);
      row.append(titleCell, descriptionCell, imageCell, statusCell, actionsCell);
      serviceTableBody.append(row);
    });
  } catch (error) {
    console.error("No se pudieron cargar los servicios.", error);
    showServiceTableMessage("No se pudieron cargar los servicios.");
  }
};

if (newServiceButton && serviceForm) {
  newServiceButton.addEventListener("click", () => {
    resetServiceForm();
    setServiceFormVisible(true);
    document.querySelector("#serv-titulo").focus();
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
    const id = serviceIdInput.value.trim();
    const imageFileInput = document.querySelector("#serv-imagen-file");
    const imageFile = imageFileInput.files[0];
    submitButton.disabled = true;

    try {
      let imageUrl = document.querySelector("#serv-imagen-url-actual").value.trim() || null;
      if (imageFile) {
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (!allowedTypes.includes(imageFile.type)) {
          throw new Error("Formato no válido. Usa una imagen JPG, PNG o WEBP.");
        }
        if (imageFile.size > 2 * 1024 * 1024) {
          throw new Error("La imagen supera el tamaño máximo de 2 MB.");
        }

        const uniqueId = globalThis.crypto?.randomUUID?.()
          ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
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
        titulo: document.querySelector("#serv-titulo").value.trim(),
        descripcion_corta: document.querySelector("#serv-desc-corta").value.trim(),
        descripcion_larga: document.querySelector("#serv-desc-larga").value.trim(),
        imagen_url: imageUrl
      };
      const result = id
        ? await supabaseClient.from("servicios").update(service).eq("id", id).select("id").single()
        : await supabaseClient.from("servicios").insert([{ ...service, activo: true }]);
      if (result.error) throw result.error;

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
      } catch (error) {
        console.error("No se pudo cambiar el estado del servicio.", error);
        mostrarToast(`No se pudo cambiar el estado del servicio: ${error.message}`, "error");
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

        serviceIdInput.value = String(data.id);
        document.querySelector("#serv-titulo").value = data.titulo ?? "";
        document.querySelector("#serv-desc-corta").value = data.descripcion_corta ?? "";
        document.querySelector("#serv-desc-larga").value = data.descripcion_larga ?? "";
        document.querySelector("#serv-imagen-file").value = "";
        document.querySelector("#serv-imagen-url-actual").value = data.imagen_url ?? "";
        serviceForm.querySelector('button[type="submit"]').textContent = "Actualizar Servicio";
        setServiceFormVisible(true);
        document.querySelector("#serv-titulo").focus();
      } catch (error) {
        console.error("No se pudo cargar el servicio para editarlo.", error);
        mostrarToast(`No se pudo cargar el servicio: ${error.message}`, "error");
      } finally {
        button.disabled = false;
      }
    }
  });
}

if (document.querySelector(".dashboard-page")) {
  if (document.documentElement.classList.contains("auth-ready")) {
    cargarTablaServicios();
  } else {
    document.addEventListener("admin-auth-ready", cargarTablaServicios, { once: true });
  }
}

const logoutButton = document.querySelector("#btn-logout");
if (logoutButton) {
  logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    try {
      const { error } = await supabaseClient.auth.signOut({ scope: "local" });
      if (error) throw error;
      localStorage.removeItem("admin_logged_in");
      window.location.replace("admin.html");
    } catch (error) {
      console.error("No se pudo cerrar la sesión.", error);
      mostrarToast("No se pudo cerrar la sesión. Intenta de nuevo.", "error");
      logoutButton.disabled = false;
    }
  });
}
