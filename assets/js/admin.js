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
const leadsTableBody = document.querySelector("#tabla-leads-body");
const leadStatusFilter = document.querySelector("#filtro-estado");
const leadModal = document.querySelector("#lead-modal");
const leadModalContent = document.querySelector("#lead-modal-content");
const leadModalCloseButton = document.querySelector("#lead-modal-close");
const exportLeadsButton = document.querySelector("#btn-exportar-pdf");
const serviceForm = document.querySelector("#form-nuevo-servicio");
const serviceFormContainer = document.querySelector("#contenedor-form-servicio");
const serviceIdInput = document.querySelector("#serv-id");
const newServiceButton = document.querySelector("#btn-nuevo-servicio");
const cancelServiceButton = document.querySelector("#btn-cancelar-servicio");

const createLeadIcon = (iconName) => {
  const paths = {
    eye: [
      "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z",
      "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
    ],
    check: ["m5 12 4 4L19 6"],
    lock: [
      "M5 11h14v10H5z",
      "M8 11V7a4 4 0 0 1 8 0v4",
    ],
    whatsapp: [
      "M20 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-5A8.5 8.5 0 1 1 20 11.5Z",
      "M8.5 7.5c.3-.3.7-.3 1-.1l1.3 1.8c.2.3.1.7-.2.9l-.7.5c.7 1.4 1.8 2.5 3.2 3.2l.5-.7c.2-.3.6-.4.9-.2l1.8 1.3c.3.2.3.7 0 1-.5.5-1.1.8-1.8.7-3.9-.6-7-3.7-7.6-7.6-.1-.7.2-1.4.7-1.8Z",
    ],
  };
  const svgNamespace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNamespace, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");

  paths[iconName].forEach((pathData) => {
    const path = document.createElementNS(svgNamespace, "path");
    path.setAttribute("d", pathData);
    svg.append(path);
  });
  return svg;
};

const createLeadActionButton = (className, label, iconName) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `btn-icon ${className}`;
  button.setAttribute("aria-label", label);
  button.title = label;
  button.append(createLeadIcon(iconName));
  return button;
};

const mostrarDetalleLead = (lead) => {
  if (!leadModal || !leadModalContent) return;

  leadModalContent.replaceChildren();
  const appendField = (label, value) => {
    const field = document.createElement("div");
    field.className = "modal-lead-field";

    const fieldLabel = document.createElement("strong");
    fieldLabel.textContent = label;
    const fieldValue = document.createElement("span");
    fieldValue.textContent = value;

    field.append(fieldLabel, fieldValue);
    leadModalContent.append(field);
    return fieldValue;
  };

  appendField("Nombre", String(lead.nombre ?? "—"));

  const phone = String(lead.telefono ?? "").trim();
  const phoneValue = appendField("Teléfono", phone || "—");
  const phoneDigits = phone.replace(/\D/g, "");
  if (phoneDigits) {
    const whatsapp = document.createElement("a");
    whatsapp.href = `https://wa.me/${phoneDigits}`;
    whatsapp.target = "_blank";
    whatsapp.rel = "noopener noreferrer";
    whatsapp.textContent = phone;
    phoneValue.replaceWith(whatsapp);
  }

  if (lead.email) appendField("Email", String(lead.email));
  appendField("Servicio", String(lead.servicio ?? "—"));
  appendField("Zona", String(lead.zona ?? "—"));
  appendField("Horario", String(lead.horario ?? "—"));
  appendField("Notas", String(lead.notas ?? "—"));
  appendField(
    "Creado",
    lead.creado_en ? new Date(lead.creado_en).toLocaleString("es-BO") : "—",
  );

  leadModal.showModal();
};

if (leadModal && leadModalCloseButton) {
  leadModalCloseButton.addEventListener("click", () => leadModal.close());
  leadModal.addEventListener("click", (event) => {
    if (event.target === leadModal) leadModal.close();
  });
}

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

const cargarTablaLeads = async (filtroEstado = "") => {
  if (!leadsTableBody) return;

  const showMessage = (message) => {
    leadsTableBody.replaceChildren();
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 7;
    cell.textContent = message;
    row.append(cell);
    leadsTableBody.append(row);
  };

  showMessage("Cargando leads...");
  try {
    let query = supabaseClient
      .from("leads")
      .select("id, creado_en, nombre, telefono, email, servicio, zona, horario, notas, estado")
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

      ["nombre", "telefono"].forEach((field) => {
        const cell = document.createElement("td");
        cell.textContent = lead[field] == null ? "—" : String(lead[field]);
        row.append(cell);
      });

      const serviceCell = document.createElement("td");
      const service = String(lead.servicio ?? "—");
      const normalizedService = service.toLowerCase();
      let serviceLabel = service;
      if (normalizedService.includes("residencial")) {
        serviceLabel = "Residencial";
      } else if (normalizedService.includes("empresarial") || normalizedService.includes("vigilancia")) {
        serviceLabel = "Vigilancia";
      } else if (normalizedService.includes("eventos")) {
        serviceLabel = "Eventos";
      } else if (normalizedService.includes("cobranzas")) {
        serviceLabel = "Cobranzas";
      } else if (normalizedService.includes("monitoreo")) {
        serviceLabel = "Monitoreo";
      } else if (service.length > 20) {
        serviceLabel = `${service.substring(0, 20)}…`;
      }
      serviceCell.textContent = serviceLabel;
      row.append(serviceCell);

      const detailsCell = document.createElement("td");
      const locationSchedule = document.createElement("span");
      locationSchedule.className = "lead-detail-main";
      locationSchedule.textContent = `${lead.zona || "—"} · ${lead.horario || "—"}`;
      detailsCell.append(locationSchedule);

      const notes = String(lead.notas ?? "");
      if (notes.trim()) {
        const notesSummary = document.createElement("small");
        notesSummary.className = "lead-detail-notes";
        notesSummary.textContent = notes.length > 60
          ? `${notes.substring(0, 60)}…`
          : notes;
        detailsCell.append(notesSummary);
      }
      row.append(detailsCell);

      const statusCell = document.createElement("td");
      const status = document.createElement("span");
      const isKnownStatus = Object.prototype.hasOwnProperty.call(statusLabels, lead.estado);
      status.className = `lead-status${isKnownStatus ? ` ${lead.estado}` : ""}`;
      status.textContent = isKnownStatus ? statusLabels[lead.estado] : String(lead.estado ?? "Sin estado");
      statusCell.append(status);
      row.append(statusCell);

      const actionsCell = document.createElement("td");
      actionsCell.className = "admin-table-actions";
      const viewButton = createLeadActionButton("btn-lead-view", "Ver detalles", "eye");
      viewButton.addEventListener("click", () => mostrarDetalleLead(lead));
      actionsCell.append(viewButton);

      if (lead.estado === "nuevo" || lead.estado === "contactado") {
        const isNewLead = lead.estado === "nuevo";
        const button = createLeadActionButton(
          isNewLead ? "btn-lead-contactado" : "btn-lead-cerrado",
          isNewLead ? "Marcar como contactado" : "Marcar como cerrado",
          isNewLead ? "check" : "lock",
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
        whatsapp.title = "Abrir WhatsApp";
        whatsapp.append(createLeadIcon("whatsapp"));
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

const exportarLeadsPDF = async () => {
  if (exportLeadsButton) exportLeadsButton.disabled = true;

  try {
    const jsPDF = window.jspdf?.jsPDF;
    if (!jsPDF) throw new Error("No se pudo cargar jsPDF.");

    const filtroEstado = leadStatusFilter?.value ?? "";
    let query = supabaseClient
      .from("leads")
      .select("creado_en, nombre, telefono, servicio, zona, horario, estado")
      .order("creado_en", { ascending: false });
    if (filtroEstado) query = query.eq("estado", filtroEstado);

    const { data, error } = await query;
    if (error) throw error;
    if (!Array.isArray(data)) throw new Error("La respuesta de leads no es válida.");

    const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const today = new Date();
    const fileDate = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");
    const statusLabels = { nuevo: "Nuevo", contactado: "Contactado", cerrado: "Cerrado" };
    const headers = ["Fecha", "Nombre", "Teléfono", "Servicio", "Zona", "Horario", "Estado"];
    const columnWidths = [24, 42, 33, 50, 37, 37, 50];
    const margin = 12;
    const pageHeight = pdf.internal.pageSize.getHeight();
    let y = 30;

    pdf.setFontSize(16);
    pdf.text(`Leads de BlackBird - ${today.toLocaleDateString("es-BO")}`, margin, 14);
    pdf.setFontSize(10);
    pdf.text(`Filtro: ${filtroEstado || "Todos"}`, margin, 22);

    const drawHeader = () => {
      let x = margin;
      pdf.setFontSize(8);
      pdf.setFont("helvetica", "bold");
      headers.forEach((header, index) => {
        pdf.setFillColor(224, 230, 235);
        pdf.rect(x, y, columnWidths[index], 8, "FD");
        pdf.text(header, x + 2, y + 5.5);
        x += columnWidths[index];
      });
      y += 8;
      pdf.setFont("helvetica", "normal");
    };

    drawHeader();
    const rows = data.length
      ? data.map((lead) => [
        lead.creado_en ? new Date(lead.creado_en).toLocaleString("es-BO") : "—",
        String(lead.nombre ?? "—"),
        String(lead.telefono ?? "—"),
        String(lead.servicio ?? "—"),
        String(lead.zona ?? "—"),
        String(lead.horario ?? "—"),
        statusLabels[lead.estado] ?? String(lead.estado ?? "Sin estado"),
      ])
      : [["Sin leads para este filtro", "", "", "", "", "", ""]];

    rows.forEach((row) => {
      const lines = row.map((value, index) => pdf.splitTextToSize(value, columnWidths[index] - 4));
      const rowHeight = Math.max(8, ...lines.map((cellLines) => cellLines.length * 3.5 + 3));
      if (y + rowHeight > pageHeight - margin) {
        pdf.addPage();
        y = margin;
        drawHeader();
      }

      let x = margin;
      lines.forEach((cellLines, index) => {
        pdf.rect(x, y, columnWidths[index], rowHeight);
        pdf.text(cellLines, x + 2, y + 4);
        x += columnWidths[index];
      });
      y += rowHeight;
    });

    pdf.save(`leads-blackbird-${fileDate}.pdf`);
    mostrarToast("PDF exportado correctamente.", "success");
  } catch (error) {
    console.error("No se pudieron exportar los leads a PDF.", error);
    mostrarToast(`No se pudo exportar el PDF: ${error.message}`, "error");
  } finally {
    if (exportLeadsButton) exportLeadsButton.disabled = false;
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

if (exportLeadsButton) {
  exportLeadsButton.addEventListener("click", exportarLeadsPDF);
}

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
  const cargarDashboard = () => {
    cargarTablaServicios();
    cargarTablaLeads();
  };
  if (document.documentElement.classList.contains("auth-ready")) {
    cargarDashboard();
  } else {
    document.addEventListener("admin-auth-ready", cargarDashboard, { once: true });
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
