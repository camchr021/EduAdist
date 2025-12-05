async function cargarInstsParaUpload() {
      try {
        const res = await fetch('http://localhost:5000/api/autenticacion/obtenerInstituciones');
        const data = await res.json();
        const sel = document.getElementById('institucionUpload');
        data.forEach(i => {
          const o = document.createElement('option');
          o.value = i.id_institucion;
          o.textContent = i.nombre_institucion;
          sel.appendChild(o);
        });
      } catch (err) {
        console.error('No se pudieron cargar instituciones', err);
      }
    }
    cargarInstsParaUpload();

    document.getElementById('uploadBtn').addEventListener('click', async () => {
      const file = document.getElementById('fileInput').files[0];
      const inst = document.getElementById('institucionUpload').value;
      if (!file) return alert('Selecciona un archivo');
      if (!inst) return alert('Selecciona una institución');

      const fd = new FormData();
      fd.append('file', file);
      fd.append('id_institucion', inst);

      // token guardado en localStorage desde login
      const token = localStorage.getItem('token');
      if (!token) return alert('No estás autenticado');

      const resDiv = document.getElementById('uploadResult');
      resDiv.textContent = 'Subiendo...';

      try {
        const res = await fetch('http://localhost:5000/api/alumnos/cargar-excel', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer ' + token
          },
          body: fd
        });

        const data = await res.json();
        if (!res.ok) {
          resDiv.textContent = 'Error: ' + (data.error || JSON.stringify(data));
        } else {
          resDiv.innerHTML = 'Insertados: ' + data.inserted_count + '<br>' +
            'Errores: ' + (data.errors && data.errors.length ? JSON.stringify(data.errors) : '0');
        }
      } catch (err) {
        console.error(err);
        resDiv.textContent = 'Error de conexión';
      }
    });



    const institucionSelect = document.getElementById("institucionUpload");
    const fileInput = document.getElementById("fileInput");
    const uploadBtn = document.getElementById("uploadBtn");

    function verificarMostrarBoton() {
      const instOK = institucionSelect.value.trim() !== "";
      const fileOK = fileInput.files.length > 0;

      if (instOK && fileOK) {
        uploadBtn.classList.remove("opacity-0", "pointer-events-none");
      } else {
        uploadBtn.classList.add("opacity-0", "pointer-events-none");
      }
    }

    institucionSelect.addEventListener("change", verificarMostrarBoton);
    fileInput.addEventListener("change", verificarMostrarBoton);

    export { cargarInstsParaUpload };