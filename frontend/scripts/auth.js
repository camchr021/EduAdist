document.addEventListener("DOMContentLoaded", async () => {
    const token = localStorage.getItem("token");

    if (!token) return;

    const res = await fetch("http://localhost:5000/api/autenticacion/me", {
        headers: {
            "Authorization": "Bearer " + token
        }
    });

    const data = await res.json();

    document.getElementById("nombreUsuario").textContent = `Bienvendido(a) ${data.nombre}`;
});

function mostrarSeccion(seccion) {
    document.querySelectorAll("main section").forEach(sec => sec.classList.add("hidden"));
    document.getElementById(seccion).classList.remove("hidden");
}

function cerrarSesion() {
    alert("Sesión cerrada correctamente");
    window.location.href = "inicio.html";
}

window.mostrarSeccion = mostrarSeccion;
window.cerrarSesion = cerrarSesion;
