function mostrarModal(id) {
    let modal= document.getElementById(id);
    if(modal){
        modal.style.display = 'block';
    }
}

function cerrarModal(id) {
let modal= document.getElementById(id);
    if(modal){
        modal.style.display = 'none';
    }
}

document.getElementById('btnElaborar').onclick = function() {
    document.getElementById('formularioInforme').style.display = 'block';
};

document.getElementById('informeForm').onsubmit = function(e) {
    e.preventDefault();

    const exito = document.getElementById('exito');
    exito.style.backgroundColor = 'green';   
    exito.style.color = 'black';             
    exito.textContent = 'Informe guardado y enviado correctamente.';
    exito.style.display = 'block';

    document.getElementById('formularioInforme').style.display = 'none';
    this.reset();

    setTimeout(function() {
        // Crear un enlace temporal
        const link = document.createElement('a');
        link.href = "../docs/MEMORANDUM.pdf"; // Ruta de tu archivo
        link.download = "MEMORANDUM.pdf"; // Nombre con el que se descargará
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, 2500);
};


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