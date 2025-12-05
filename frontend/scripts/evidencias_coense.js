async function cargarInstitucionesCoense() {
      const token = localStorage.getItem("token");

      const res = await fetch(
        "http://localhost:5000/api/autenticacion/obtenerInstituciones",
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const data = await res.json();

      const instSel = document.getElementById("instEvidCoense");
      instSel.innerHTML = "";

      data.forEach(i => {
        const o = document.createElement("option");
        o.value = i.id_institucion;
        o.textContent = i.nombre_institucion;
        instSel.appendChild(o);
      });


    }

    cargarInstitucionesCoense();


    async function guardarEvidenciaCoense() {
      const institucion = document.getElementById("instEvidCoense").value;
      const ciclo = document.getElementById("cicloEvidCoense").value;
      const fecha = document.getElementById("fechaEvidCoense").value;
      const hora = document.getElementById("horaEvidCoense").value;
      const descripcion = document.getElementById("descEvidCoense").value;

      const archivoListado = document.getElementById("fotoEvidCoense").files[0];
      const archivoFoto = document.getElementById("fotoEvidCoenseFoto").files[0];

      const id_institucion = document.getElementById("instEvidCoense").value;

      const formData = new FormData();
      formData.append("institucion", institucion);
      formData.append("ciclo", ciclo);
      formData.append("fecha", fecha);
      formData.append("hora", hora);
      formData.append("descripcion", descripcion);
      formData.append("id_institucion", id_institucion);

      if (archivoListado) formData.append("listado", archivoListado);
      if (archivoFoto) formData.append("foto", archivoFoto);

      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:5000/api/evidencias/guardar-evidencia-coense", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token
        },
        body: formData
      });

      const data = await res.json();

      if (data.success) {
        console.log("Toast debería mostrarse ✔");
        mostrarToast("Evidencia registrada correctamente");
      } else {
        mostrarToast("Error: " + data.error, true);
      }
    }

    window.guardarEvidenciaCoense = guardarEvidenciaCoense;
