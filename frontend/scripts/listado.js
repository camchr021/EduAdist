 // Inicio Listado estudiantes

    const instSel = document.getElementById("institucionListado");
    const cicloSel = document.getElementById("cicloListado");
    const tablaEst = document.getElementById("tablaEstudiantes");
    const tbody = tablaEst.querySelector("tbody");
    const resultDiv = document.getElementById("resultadoEstudiantes");


    // ===============================
    // 1. Cargar instituciones del usuario
    // ===============================
    async function cargarInstsParaListado() {
      try {
        const token = localStorage.getItem("token");

        const res = await fetch(
          "http://localhost:5000/api/autenticacion/obtenerInstituciones",
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const data = await res.json();

        data.forEach(i => {
          const o = document.createElement("option");
          o.value = i.id_institucion;
          o.textContent = i.nombre_institucion;
          instSel.appendChild(o);
        });

        // ✔ Seleccionar automáticamente la primera institución
        if (data.length > 0) {
          instSel.value = data[0].id_institucion;
          await cargarEstudiantes();  // ✔ ahora sí, espera la consulta
        }

      } catch (err) {
        console.error("Error al cargar instituciones:", err);
        resultDiv.innerHTML = `<p class="text-red-500">Error cargando instituciones.</p>`;
      }
    }

    cargarInstsParaListado();


    // ===============================
    // 2. Función que carga la tabla
    // ===============================
    async function cargarEstudiantes() {
      const inst = instSel.value;
      const ciclo = cicloSel.value;
      const token = localStorage.getItem("token");

  

      if (!inst) {
        resultDiv.innerHTML = `<p class="text-red-500">Debe seleccionar institución.</p>`;
        return;
      }

      resultDiv.innerHTML = `<p class="text-blue-600">Cargando estudiantes...</p>`;

      const url = `http://localhost:5000/api/alumnos/listar?id_institucion=${inst}&ciclo=${ciclo}`;

      try {
        const res = await fetch(url, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const data = await res.json();


        if (!data.success) {
          resultDiv.innerHTML = `<p class="text-red-500">${data.error}</p>`;
          return;
        }

        if (data.total === 0) {
          tbody.innerHTML = "";
          tablaEst.classList.remove("hidden");
          resultDiv.innerHTML = `<p class="text-gray-600">No hay estudiantes para mostrar.</p>`;
          return;
        }

        // Construir tabla
        tbody.innerHTML = "";
        tablaEst.classList.remove("hidden");

        data.estudiantes.forEach(e => {
          const tr = document.createElement("tr");
          tr.innerHTML = `
          <td class="border p-2">${e.codigo || ""}</td>
          <td class="border p-2">${e.apellido}</td>
          <td class="border p-2">${e.nombre}</td>
          <td class="border p-2">${e.ciclo}</td>
        `;
          tbody.appendChild(tr);
        });

        resultDiv.innerHTML = ""; // limpiar mensaje

      } catch (err) {
        console.error("Error ejecutando listar estudiantes:", err);
        resultDiv.innerHTML = `<p class="text-red-500">Error al cargar estudiantes.</p>`;
      }
    }

    instSel.addEventListener("change", cargarEstudiantes);
    cicloSel.addEventListener("change", cargarEstudiantes);




