async function cargarInstitucionesAsesorias() {
      const token = localStorage.getItem("token");

      const res = await fetch(
        "http://localhost:5000/api/autenticacion/obtenerInstituciones",
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const data = await res.json();

      const instSel = document.getElementById("instEvidAse");
      instSel.innerHTML = "";

      data.forEach(i => {
        const o = document.createElement("option");
        o.value = i.id_institucion;
        o.textContent = i.nombre_institucion;
        instSel.appendChild(o);
      });


    }
    cargarInstitucionesAsesorias();

    async function guardarEvidenciaAsesorias() {
      const institucion = document.getElementById("instEvidAse").value;
      const ciclo = document.getElementById("cicloEvidAse").value;
      const fecha = document.getElementById("fechaEvidAse").value;
      const hora = document.getElementById("horaEvidAse").value;
      const descripcion = document.getElementById("descEvidAse").value;

      const archivoListado = document.getElementById("fotoEvidAse").files[0];
      const archivoFoto = document.getElementById("fotoEvidAseFoto").files[0];

      const id_institucion = document.getElementById("instEvidAse").value;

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

      const res = await fetch("http://localhost:5000/api/evidencias/guardar-evidencia-asesorias", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token
        },
        body: formData
      });

      const data = await res.json();

      if (data.success) {
     
        mostrarToast("Evidencia registrada correctamente");
      } else {
        mostrarToast("Error: " + data.error, true);
      }
    }

    window.guardarEvidenciaAsesorias = guardarEvidenciaAsesorias;