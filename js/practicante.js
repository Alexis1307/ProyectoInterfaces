document.getElementById('btnNotificaciones').onclick = function(e) {
    e.stopPropagation();
    document.getElementById('listaNotificaciones').classList.toggle('active');
};

function cerrarSesion() {
    window.location.href = "../login.html";
}

document.addEventListener('click', function(e) {
    if (!e.target.closest('.notificaciones')) {
        document.getElementById('listaNotificaciones').classList.remove('active');
    }
});

function mostrarModal(id) {
    let modal = document.getElementById(id);
    if (modal) {
        modal.style.display = 'flex'; // Solo esta versión
    }
}

function cerrarModal(id) {
    let modal = document.getElementById(id);
    if (modal) {
        modal.style.display = 'none';
    }
}

function verDocumento(nombreArchivo) {
    const modal = document.getElementById('modalDocumento');
    const visor = document.getElementById('visorDocumento');
    let ruta = "../docs/" + nombreArchivo; 

    if (nombreArchivo.endsWith('.pdf')) {
        visor.innerHTML = `<iframe src="${ruta}" style="width:100%; height:100%;" frameborder="0"></iframe>`;
    } else if (nombreArchivo.endsWith('.docx')) {
        visor.innerHTML = `
            <p>La visualización de archivos Word depende del navegador. <br>
            <a href="${ruta}" download>Descargar documento</a></p>
        `;
    } else {
        visor.innerHTML = `<p>No se puede visualizar este tipo de archivo.</p>`;
    }
    modal.style.display = 'flex';
}

