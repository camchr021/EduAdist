// incicio asistencia 

    const institucionAsistencia = document.getElementById("institucionAsistencia"); async function cargarInstitucionesAsistencia() {
      const token = localStorage.getItem("token");

      const res = await fetch(
        "http://localhost:5000/api/autenticacion/obtenerInstituciones",
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const data = await res.json();

      const instSel = document.getElementById("institucionAsistencia");
      instSel.innerHTML = "";

      data.forEach(i => {
        const o = document.createElement("option");
        o.value = i.id_institucion;
        o.textContent = i.nombre_institucion;
        instSel.appendChild(o);
      });

      if (data.length > 0) {
        instSel.value = data[0].id_institucion;
        renderAttendance();   
      }
    }

    cargarInstitucionesAsistencia();





    /* ---------- RENDERIZAR LISTA DE ESTUDIANTES PARA ASISTENCIA ---------- */
    async function renderAttendance() {
      const inst = document.getElementById("institucionAsistencia").value;
      const ciclo = document.getElementById("cicloAsistencia").value;
      const tbody = document.getElementById("attendanceBody");
      tbody.innerHTML = "";

      if (!inst || !ciclo) return;

      const token = localStorage.getItem("token");
      if (!token) return alert("No autenticado");

      try {
        const res = await fetch(
          `http://localhost:5000/api/alumnos/listar-por-institucion?id_institucion=${inst}&ciclo=${ciclo}`,
          {
            headers: { "Authorization": "Bearer " + token }
          }
        );

        const data = await res.json();
        if (!data.success) return alert("Error cargando estudiantes");

        data.estudiantes.forEach(est => {
          const tr = document.createElement("tr");
          tr.innerHTML = `
        <td class="border p-1">${est.codigo}</td>
        <td class="border p-1">${est.apellido}</td>
        <td class="border p-1">${est.nombre}</td>
        <td class="border p-1 text-center">
          <select class="estadoAsistencia border p-1 rounded"
                  data-id="${est.id_estudiante}">
            <option value="Presente">Presente</option>
            <option value="Ausente">Ausente</option>
            <option value="Justificado">Justificado</option>
          </select>
        </td>
      `;
          tbody.appendChild(tr);
        });

      } catch (err) {
        console.error("Error renderAttendance:", err);
      }
    }
    document.getElementById("cicloAsistencia").addEventListener("change", renderAttendance);
    document.getElementById("institucionAsistencia").addEventListener("change", renderAttendance);


    document.getElementById("institucionAsistencia")
      .addEventListener("change", renderAttendance);


    function mostrarToast(mensaje, tipo = "success") {
      const contenedor = document.getElementById("toastContainer");

      const colores = {
        success: "bg-green-600 text-white",
        error: "bg-red-600 text-white",
        warning: "bg-yellow-600 text-white"
      };

      const toast = document.createElement("div");
      toast.className = `px-4 py-3 rounded-lg shadow-lg animate-fade-in ${colores[tipo]}`;
      toast.innerText = mensaje;

      contenedor.appendChild(toast);

      setTimeout(() => {
        toast.classList.add("animate-fade-out");

        setTimeout(() => {
          toast.remove();
        }, 500);
      }, 5000);
    }

    /* ---------- GUARDAR ASISTENCIA ---------- */
    async function guardarAsistencia() {
      const inst = document.getElementById("institucionAsistencia").value;
      const fecha = document.getElementById("fechaAsistencia").value;
      const ciclo = document.getElementById("cicloAsistencia").value;

      if (!inst) return alert("Seleccione una institución");
      if (!fecha) return alert("Seleccione una fecha");
      if (!ciclo) return alert("Seleccione un ciclo");

      const token = localStorage.getItem("token");

      if (!token) return alert("No autenticado");

      const asistenciaNodes = document.querySelectorAll(".estadoAsistencia");
      const asistencia = [...asistenciaNodes].map(sel => ({
        id_estudiante: sel.dataset.id,
        estado: sel.value
      }));

      try {
        const res = await fetch("http://localhost:5000/api/alumnos/registrar", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
          },
          body: JSON.stringify({
            id_institucion: inst,
            fecha,
            ciclo,
            asistencia
          })
        });

        const data = await res.json();

        if (!data.success) {
          if (data.code === "DUPLICADO_CICLO_FECHA") {
            mostrarToast("Ya registraste asistencia en este ciclo para este día.", "error");
            return;
          }
          mostrarToast("Error: " + data.error, "error");
          return;
        }


        mostrarToast(`Asistencia registrada para ${data.registrados} estudiantes`, "success");


      } catch (err) {
        console.error("Error guardarAsistencia:", err);
        alert("Error en el servidor");
      }
    }


    window.renderAttendance = renderAttendance;
    window.guardarAsistencia = guardarAsistencia;