// Mostrar/ocultar notificaciones
document.getElementById("btnNotificaciones").onclick = function (e) {
    e.stopPropagation();
    document
    .getElementById("listaNotificaciones")
    .classList.toggle("active");
};
// Cerrar sesión
function cerrarSesion() {
    window.location.href = "../login.html";
}

function mostrarModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.style.display = "flex"; // centrado con flex
}

// Cerrar notificaciones al hacer clic fuera
document.addEventListener("click", function (e) {
    if (!e.target.closest(".notificaciones")) {
    document
        .getElementById("listaNotificaciones")
        .classList.remove("active");
    }
});
// Modal documento
function verDocumento(nombreArchivo) {
    const modal = document.getElementById("modalDocumento");
    const visor = document.getElementById("visorDocumento");
    let ruta = "../docs/" + nombreArchivo;
    visor.innerHTML = `<iframe src="${ruta}" style="width:100%; height:60vh;" frameborder="0"></iframe>`;
    modal.style.display = "flex";
}
function cerrarModal(id) {
    document.getElementById(id).style.display = "none";
}
// Aprobar informe
function aceptarInforme(btn, estadoId) {
    cerrarModal('modalConfirmacion');

    const notif = document.getElementById("notificacionRRHH");
    notif.style.display = "block";
    notif.textContent = "Informe aprobado y enviado a Remuneraciones";

    // Cambia el estado en la tabla
    if (estadoId) {
        const celda = document.getElementById(estadoId);
        celda.textContent = "Aprobado";
        celda.style.background = "#d1fae5"; // verde suave
        celda.style.color = "#065f46";      // verde oscuro
        celda.style.fontWeight = "bold";
    }

    setTimeout(() => {
        notif.style.display = "none";
    }, 1500);

    // Deshabilitar botones del modal
    btn.disabled = true;
    btn.nextElementSibling.disabled = true;
}

// Rechazar informe
function rechazarInforme(btn, estadoId) {
    filaActual = btn.closest("tr");
    window.estadoActualId = estadoId;

    document.getElementById("modalObservacion").style.display = "flex";
    document.getElementById("observacionTexto").value = "";
}

function enviarObservacion() {
    document.getElementById("notificacionObservacion").style.display = "block";
    document.getElementById("notificacionObservacion").textContent = "Observaciones enviadas";

    setTimeout(() => {
        document.getElementById("notificacionObservacion").style.display = "none";
        cerrarModal("modalObservacion");

        if (window.estadoActualId) {
            const celda = document.getElementById(window.estadoActualId);
            celda.textContent = "Rechazado";
            celda.style.background = "#fee2e2"; // rojo suave
            celda.style.color = "#991b1b";      // rojo oscuro
            celda.style.fontWeight = "bold";
        }
    }, 2000);

    // Desactivar botones de la fila actual
    if (filaActual) {
        const btns = filaActual.querySelectorAll("button");
        btns.forEach(btn => btn.disabled = true);
        filaActual = null;
    }
}