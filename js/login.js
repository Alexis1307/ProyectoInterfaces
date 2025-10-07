const users = [
    "practicante",
    "JefeUnidad",
    "JefeRrhh",
    "especialista",
];

document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const msg = document.getElementById('msg');
    if (users.includes(username) && password === "123") {
        let destino = "";
        switch (username) {
            case "practicante":
                destino = "practicante.html";
                break;
            case "JefeUnidad":
                destino = "jefeUnidad.html";
                break;
            case "JefeRrhh":
                destino = "jefeRrhh.html";
                break;
            case "especialista":
                destino = "jefeEspecialista.html";
                break;
        }

        setTimeout(() => {
            window.location.href = "views/" + destino;
        }, 1000);
    } else {
        msg.style.color = "red";
        msg.textContent = "Usuario o contraseña incorrectos.";
    }
});