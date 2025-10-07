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

document.addEventListener("click", function (e) {
    if (!e.target.closest(".notificaciones")) {
    document
        .getElementById("listaNotificaciones")
        .classList.remove("active");
    }
});

function toggleAll(source) {
  document.querySelectorAll('input.informe-check')
    .forEach(c => c.checked = source.checked);
}

function getSeleccionados() {
  const checks = document.querySelectorAll('input.informe-check:checked');
  return Array.from(checks).map(c => c.value);
}

function verInformes() {
  const ids = getSeleccionados();
  if (!ids.length) {
    mostrarMensaje('Selecciona al menos un informe para ver.');
    return;
  }
  const url = '/docs/Planilla.pdf';
  document.getElementById('docFrame').src = url;
  abrirModal('modalVer');
}

function confirmarRemision() {
  const ids = getSeleccionados();
  if (!ids.length) {
    mostrarMensaje('Selecciona al menos un informe para remitir.');
    return;
  }
  abrirModal('modalConfirmacion');
}

function remitirInformes() {
  cerrarModal('modalConfirmacion');
  mostrarMensaje('Informes remitidos correctamente.');

  setTimeout(() => {
    const link = document.createElement('a');
    link.href = '/docs/Planilla.pdf';
    link.download = 'Planilla.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, 1000);
}

function abrirModal(id) {
  const overlay = document.getElementById('overlay');
  if (overlay) overlay.style.display = 'block';

  const modal = document.getElementById(id);
  if (modal) {
    modal.style.display = 'flex';       
    modal.setAttribute('aria-hidden', 'false');
  }

  document.body.style.overflow = 'hidden';
}

function cerrarModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');

    // opcional: limpiar src de iframes dentro del modal para liberar memoria
    const iframe = modal.querySelector('iframe');
    if (iframe) {
      // si quieres que al cerrar deje vacío: iframe.src = '';
      // dejo comentado porque a veces querés mantener la vista abierta
      // iframe.src = '';
    }
  }

  const overlay = document.getElementById('overlay');
  if (overlay) overlay.style.display = 'none';

  document.body.style.overflow = '';
}

function abrirModalFila(docUrl) {
  document.getElementById('docFila').src = docUrl;
  abrirModal('modalFila');
}

function abrirModalRechazo(informeId) {
  document.getElementById('rechazoId').value = informeId;
  abrirModal('modalRechazo');
}

function enviarRechazo() {
  const id = document.getElementById('rechazoId').value;

  // Buscar el botón "Rechazar" y desactivarlo
  const btn = document.querySelector(`button[data-id='${id}']`);
  if (btn) {
    btn.disabled = true;
    btn.innerText = "Rechazado";
  }

  // Buscar el checkbox de esa fila y desactivarlo
  const chk = document.querySelector(`input[type="checkbox"][data-id='${id}']`);
  if (chk) {
    chk.disabled = true;
    chk.checked = false; // aseguramos que no quede marcado
  }

  cerrarModal('modalRechazo');
  mostrarMensaje('Observaciones enviadas correctamente.');
}

function mostrarMensaje(texto) {
  const m = document.getElementById('mensaje');
  m.innerText = texto;
  m.style.display = 'block';
  setTimeout(() => m.style.display = 'none', 4000);
}
