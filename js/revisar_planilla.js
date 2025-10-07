// Mostrar/ocultar notificaciones
document.getElementById("btnNotificaciones").onclick = function (e) {
  e.stopPropagation();
  document.getElementById("listaNotificaciones").classList.toggle("active");
};

// Ir a tabla de revisión
function irRevision() {
  document.getElementById("listaNotificaciones").classList.remove("active");
  location.hash = "#tabla_revision";
}

// Cerrar sesión
function cerrarSesion() {
  window.location.href = "../login.html";
}

// Cerrar notificaciones al hacer clic fuera
document.addEventListener("click", function (e) {
  if (!e.target.closest(".notificaciones")) {
    document.getElementById("listaNotificaciones").classList.remove("active");
  }
});

// Manejo de modales
function mostrarModal(id) {
  let modal = document.getElementById(id);
  if (modal) modal.style.display = "flex";
}

function cerrarModal(id) {
  let modal = document.getElementById(id);
  if (modal) {
    modal.style.display = "none";
    document.getElementById("notificacionEnvio").style.display = "none";
    document.getElementById("observacionTexto").value = "";
  }
}

// Observaciones (Rechazo)
function enviarObservacion() {
  document.getElementById("notificacionEnvio").style.display = "block";
  setTimeout(() => {
    cerrarModal("modalObservacion");
    if (window.estadoActualId) {
      const celda = document.getElementById(window.estadoActualId);
      celda.textContent = "Rechazado";
      celda.style.background = "#fee2e2";
      celda.style.color = "#991b1b";
      celda.style.fontWeight = "bold";

      // Desactiva botones
      const idx = window.estadoActualId.split("-").pop();
      document.getElementById("btn-aprobar-" + idx).disabled = true;
      document.getElementById("btn-rechazar-" + idx).disabled = true;
    }
  }, 1500);
}

let pdfOriginalBytes = null;
let pdfFirmadoBytes = null;
let archivoAprobar = null;

function verDocumento(nombreArchivo) {
  const modal = document.getElementById("modalDocumento");
  const visor = document.getElementById("visorDocumento");
  let ruta = "../docs/" + nombreArchivo;

  visor.innerHTML = `<iframe src="${ruta}" style="width:100%; height:100%;" frameborder="0"></iframe>`;
  document.getElementById("notificacionRRHH").style.display = "none";

  document.getElementById("botonesModalDocumento").innerHTML = `
        <button onclick="cerrarModal('modalDocumento')" class="btn-cerrar">Cerrar</button>
    `;
  modal.style.display = "flex";
}

function aprobarPlanilla(nombreArchivo, estadoId) {
  archivoAprobar = nombreArchivo;
  window.estadoActualId = estadoId;

  const pdfUrl = "../docs/" + archivoAprobar;
  fetch(pdfUrl)
    .then((res) => res.arrayBuffer())
    .then((bytes) => {
      pdfOriginalBytes = bytes;
      pdfFirmadoBytes = null;

      const visor = document.getElementById("visorDocumento");
      visor.innerHTML = `<iframe src="${pdfUrl}" style="width:100%; height:100%;" frameborder="0"></iframe>`;
      document.getElementById("notificacionRRHH").style.display = "none";

      document.getElementById("botonesModalDocumento").innerHTML = `
            <button onclick="cerrarModal('modalDocumento')" class="btn-cerrar">Cerrar</button>
            <button onclick="abrirModalFirmaRRHH()" class="btn-firmar">Agregar Firma</button>
            <button onclick="enviarRRHH()" class="btn-enviar">Enviar Planilla</button>
        `;
      document.getElementById("modalDocumento").style.display = "flex";
    });
}

function abrirModalFirmaRRHH() {
  document.getElementById("modalFirmaRRHH").style.display = "flex";
  document.getElementById("firmaUsuarioRRHH").value = "";
  document.getElementById("firmaContraRRHH").value = "";
  document.getElementById("firmaErrorRRHH").style.display = "none";
}

// Validación firma (RRHH / 123)
async function validarFirmaRRHH() {
    const usuario = document.getElementById("firmaUsuarioRRHH").value.trim();
    const contra = document.getElementById("firmaContraRRHH").value;

    if (usuario === "rrhh" && contra === "123") {
    document.getElementById("firmaErrorRRHH").style.display = "none";
    cerrarModal("modalFirmaRRHH");

    const firmaUrl = "../img/firmaRecursos.png";
    const firmaBytes = await fetch(firmaUrl).then((res) => res.arrayBuffer());
    const pdfDoc = await PDFLib.PDFDocument.load(pdfOriginalBytes);
    const firmaImage = await pdfDoc.embedPng(firmaBytes);

    const firstPage = pdfDoc.getPages()[0];
    const { width } = firstPage.getSize();

    firstPage.drawImage(firmaImage, {
        x: width - 220,
        y: 60,
        width: 180,
        height: 60,
    });

    pdfFirmadoBytes = await pdfDoc.save();

    const visor = document.getElementById("visorDocumento");
    visor.innerHTML = `<iframe src="${URL.createObjectURL(new Blob([pdfFirmadoBytes], {type: 'application/pdf'}))}" style="width:100%; height:100%;" frameborder="0"></iframe>`;

    const notif = document.getElementById("notificacionRRHH");
    notif.style.display = "block";
    notif.style.color = "green";
    notif.textContent = "Firma digital agregada correctamente";

    setTimeout(() => (notif.style.display = "none"), 2000);
  } else {
    document.getElementById("firmaErrorRRHH").style.display = "block";
  }
}

function enviarRRHH() {
  const notif = document.getElementById("notificacionRRHH");
  if (!pdfFirmadoBytes) {
    notif.style.display = "block";
    notif.style.color = "red";
    notif.textContent = "Debe agregar la firma digital antes de enviar.";
    setTimeout(() => (notif.style.display = "none"), 2000);
    return;
  }

  const blob = new Blob([pdfFirmadoBytes], { type: "application/pdf" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "PlanillaFirmada.pdf";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  if (window.estadoActualId) {
    const celda = document.getElementById(window.estadoActualId);
    celda.textContent = "Aprobada";
    celda.style.background = "#d1fae5";
    celda.style.color = "#065f46";
    celda.style.fontWeight = "bold";

    const idx = window.estadoActualId.split("-").pop();
    document.getElementById("btn-aprobar-" + idx).disabled = true;
    document.getElementById("btn-rechazar-" + idx).disabled = true;
  }

  notif.style.display = "block";
  notif.style.color = "green";
  notif.textContent = "Planilla enviada correctamente";
  setTimeout(() => (notif.style.display = "none"), 2000);
}

function rechazarPlanilla(estadoId) {
  window.estadoActualId = estadoId;
  mostrarModal("modalObservacion");
}
