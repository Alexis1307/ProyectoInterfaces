// Mostrar/ocultar notificaciones
document.getElementById("btnNotificaciones").onclick = function (e){
    e.stopPropagation();
    document
    .getElementById("listaNotificaciones")
    .classList.toggle("active");
};
// Redirigir a la tabla de revisión
function irRevision() {
    document
    .getElementById("listaNotificaciones")
    .classList.remove("active");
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

function mostrarModal(id) {
    let modal = document.getElementById(id);
    if (modal) {
        modal.style.display = 'flex';
    }
}

function cerrarModal(id) {
    let modal = document.getElementById(id);
    if (modal) {
        modal.style.display = 'none';
        document.getElementById('notificacionEnvio').style.display = 'none';
        document.getElementById('observacionTexto').value = '';
    }
}

function enviarObservacion() {
    document.getElementById('notificacionEnvio').style.display = 'block';
    setTimeout(() => {
        cerrarModal('modalObservacion');
        if (window.estadoActualId) {
            const celda = document.getElementById(window.estadoActualId);
            celda.textContent = 'Rechazado';
            celda.style.background = '#fee2e2';
            celda.style.color = '#991b1b';
            celda.style.fontWeight = 'bold';

            // Desactiva los botones
            const idx = window.estadoActualId.split('-').pop();
            document.getElementById('btn-aprobar-' + idx).disabled = true;
            document.getElementById('btn-rechazar-' + idx).disabled = true;
        }
    }, 1500);
}

let pdfOriginalBytes = null; // PDF original
let pdfFirmadoBytes = null;  // PDF con firma
let archivoAprobar = null;

function verDocumento(nombreArchivo) {
    const modal = document.getElementById('modalDocumento');
    const visor = document.getElementById('visorDocumento');
    let ruta = "../docs/" + nombreArchivo;

    visor.innerHTML = `<iframe src="${ruta}" style="width:100%; height:100%;" frameborder="0"></iframe>`;
    document.getElementById('notificacionRRHH').style.display = 'none';

    document.getElementById('botonesModalDocumento').innerHTML = `
        <button
            onclick="cerrarModal('modalDocumento')"
            style="padding:8px 16px; background:#ef4444; color:#fff; border:none; border-radius:4px; cursor:pointer;">
            Cerrar
        </button>
    `;
    modal.style.display = 'flex';
}

function aprobarInforme(nombreArchivo, estadoId) {
    archivoAprobar = nombreArchivo;
    window.estadoActualId = estadoId; // Guarda el id para usarlo en enviarRRHH
    const pdfUrl = "../docs/" + archivoAprobar;
    fetch(pdfUrl)
        .then(res => res.arrayBuffer())
        .then(bytes => {
            pdfOriginalBytes = bytes;
            pdfFirmadoBytes = null;

            const modal = document.getElementById('modalDocumento');
            const visor = document.getElementById('visorDocumento');
            visor.innerHTML = `<iframe src="${pdfUrl}" style="width:100%; height:100%;" frameborder="0"></iframe>`;
            document.getElementById('notificacionRRHH').style.display = 'none';

            document.getElementById('botonesModalDocumento').innerHTML = `
                <button
                    onclick="cerrarModal('modalDocumento')"
                    style="padding:8px 16px; background:#ef4444; color:#fff; border:none; border-radius:4px; cursor:pointer;">
                    Cerrar
                </button>
                <button
                    onclick="abrirModalFirmaRRHH()"
                    style="padding:8px 16px; background:#1976d2; color:#fff; border:none; border-radius:4px; cursor:pointer; margin-left:10px;">
                    Agregar Firma
                </button>
                <button
                    onclick="enviarRRHH()"
                    style="padding:8px 16px; background:#22c55e; color:#fff; border:none; border-radius:4px; cursor:pointer; margin-left:10px;">
                    Enviar a RRHH
                </button>
            `;
            modal.style.display = 'flex';
        });
}

function abrirModalFirmaRRHH() {
    document.getElementById('modalFirmaRRHH').style.display = 'flex';
    document.getElementById('firmaUsuarioRRHH').value = '';
    document.getElementById('firmaContraRRHH').value = '';
    document.getElementById('firmaErrorRRHH').style.display = 'none';
}

// agrega la firma y actualiza el visor
async function validarFirmaRRHH() {
    const usuario = document.getElementById('firmaUsuarioRRHH').value.trim();
    const contra = document.getElementById('firmaContraRRHH').value;
    if (usuario === 'jefeUnidad' && contra === '123') {
        document.getElementById('firmaErrorRRHH').style.display = 'none';
        cerrarModal('modalFirmaRRHH');

        // Agrega la firma al PDF y actualiza el visor
        const firmaUrl = "/img/firma.png";
        const firmaBytes = await fetch(firmaUrl).then(res => res.arrayBuffer());
        const pdfDoc = await PDFLib.PDFDocument.load(pdfOriginalBytes);
        const firmaImage = await pdfDoc.embedPng(firmaBytes);

        const pages = pdfDoc.getPages();
        const firstPage = pages[0];
        const { width, height } = firstPage.getSize();

        firstPage.drawImage(firmaImage, {
            x: width - 220,
            y: 60,
            width: 180,
            height: 60,
        });

        pdfFirmadoBytes = await pdfDoc.save();

        // Visualiza el PDF firmado en el visor
        const visor = document.getElementById('visorDocumento');
        visor.innerHTML = `<iframe src="${URL.createObjectURL(new Blob([pdfFirmadoBytes], {type: 'application/pdf'}))}" style="width:100%; height:100%;" frameborder="0"></iframe>`;

        // Opcional: notificación de éxito de firma
        document.getElementById('notificacionRRHH').style.display = 'block';
        document.getElementById('notificacionRRHH').style.color = 'green';
        document.getElementById('notificacionRRHH').textContent = 'Firma digital agregada correctamente';
        setTimeout(() => {
            document.getElementById('notificacionRRHH').style.display = 'none';
        }, 2000);

    } else {
        document.getElementById('firmaErrorRRHH').style.display = 'block';
    }
}

// Solo descarga si hay firma, si no muestra notificación en rojo
function enviarRRHH() {
    const notificacion = document.getElementById('notificacionRRHH');
    if (!pdfFirmadoBytes) {
        notificacion.style.display = 'block';
        notificacion.style.color = 'red';
        notificacion.textContent = 'Debe agregar la firma digital antes de enviar.';
        setTimeout(() => {
            notificacion.style.display = 'none';
        }, 2000);
        return;
    }
    // Descarga el PDF firmado
    const blob = new Blob([pdfFirmadoBytes], { type: 'application/pdf' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'InformeFirmado.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Actualiza el estado a "Aprobado" with fondo verde bajito
    if (window.estadoActualId) {
        const celda = document.getElementById(window.estadoActualId);
        celda.textContent = 'Aprobado';
        celda.style.background = '#d1fae5';
        celda.style.color = '#065f46';
        celda.style.fontWeight = 'bold';

        // Desactiva los botones
        const idx = window.estadoActualId.split('-').pop();
        document.getElementById('btn-aprobar-' + idx).disabled = true;
        document.getElementById('btn-rechazar-' + idx).disabled = true;
    }

    // Notificación visual (no alert)
    notificacion.style.display = 'block';
    notificacion.style.color = 'green';
    notificacion.textContent = 'Informe enviado a RRHH';
    setTimeout(() => {
        notificacion.style.display = 'none';
    }, 2000);
}

function rechazarInforme(estadoId) {
    window.estadoActualId = estadoId;
    mostrarModal('modalObservacion');
}