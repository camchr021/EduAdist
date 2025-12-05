//inicio evidencias mostrar

document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("modalImagen");
    const imgGrande = document.getElementById("imagenGrande");

    document.addEventListener("click", e => {
        if (e.target.classList.contains("evidencia-img")) {
            imgGrande.src = e.target.dataset.full;
            modal.classList.remove("hidden");
        }

        if (e.target === modal) {
            modal.classList.add("hidden");
            imgGrande.src = "";
        }
    });

    const tipoEvidSel = document.getElementById("tipoEvidencia");
    const fechaEvidSel = document.getElementById("fechaEvidencia");
    const listaEvidencias = document.getElementById("listaEvidencias");
    const btnBuscar = document.getElementById("buscarEvidencias");

    btnBuscar.addEventListener("click", cargarEvidencias);

    async function cargarEvidencias() {

        listaEvidencias.innerHTML = "";

        const tipo = tipoEvidSel.value;
        const fecha = fechaEvidSel.value;

        const token = localStorage.getItem("token");

        if (!tipo || !fecha) {
            listaEvidencias.innerHTML = `<p class="text-red-500">Seleccione tipo y fecha.</p>`;
            return;
        }

        const url = `http://localhost:5000/api/evidencias/listar?tipo_evidencia=${tipo}&fecha=${fecha}`;

        try {
            const res = await fetch(url, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const data = await res.json();

            if (!data.success) {
                listaEvidencias.innerHTML = `<p class="text-red-500">${data.error}</p>`;
                return;
            }

            if (data.total === 0) {
                listaEvidencias.innerHTML = `<p class="text-gray-500">No hay evidencias.</p>`;
                return;
            }

            listaEvidencias.innerHTML = "";



            data.evidencias.forEach(ev => {

                const tipoSeleccionado = tipoEvidSel.options[tipoEvidSel.selectedIndex].text;

                const asistenciaUrl = ev.listado_url || null;

                const div = document.createElement("div");

                div.innerHTML = `
             <div class="bg-white rounded-xl shadow p-6 hover:shadow-lg transition w-full flex flex-col gap-4">

                <div>
                  <div class="flex justify-between items-center mb-3">
                    <h3 class="text-lg font-semibold text-blue-600">
                      Evidencia – ${tipoSeleccionado}
                    </h3>

                    <span class="text-sm bg-blue-100 text-blue-600 px-3 py-1 rounded-full">
                      ${ev.ciclo}
                    </span>
                  </div>

                  <div class="grid grid-cols-2 gap-y-1 text-gray-700">
                    <p><strong>Fecha:</strong> ${ev.fecha.split("T")[0]}</p>
                    <p><strong>Hora:</strong> ${ev.hora}</p>
                    <p class="col-span-2"><strong>Descripción:</strong> ${ev.descripcion || "(sin descripción)"}</p>
                  </div>
                </div>

                <div class="flex gap-4 mt-4 justify-baseline flex-wrap">

                  ${ev.foto_url ? `
                    <img 
                      src="${ev.foto_url}" 
                      data-full="${ev.foto_url}"
                      class="rounded-lg w-[350px] h-[200px] object-cover cursor-pointer evidencia-img shadow"
                    >
                  ` : ""}

                  ${ev.listado_url ? `
                    <img 
                      src="${ev.listado_url}" 
                      data-full="${ev.listado_url}"
                      class="rounded-lg w-[350px] h-[200px] object-cover cursor-pointer evidencia-img shadow"
                    >
                ` : ""}

                </div>

              </div>
            `;


                listaEvidencias.appendChild(div);
            });

        } catch (err) {
            listaEvidencias.innerHTML = `<p class="text-red-500">Error al cargar evidencias.</p>`;
        }
    }
});