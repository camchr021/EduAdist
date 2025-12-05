const instAsisSel = document.getElementById("institucionAsistencias");
const fechaInicioSel = document.getElementById("fechaInicioAsistencias");
const rangoSel = document.getElementById("rangoAsistencias");
const cicloAsisSel = document.getElementById("cicloAsistencias");
 const estadoAsisSel = document.getElementById("estadoAsistencias"); 

const tablaAsis = document.getElementById("tablaAsistencias");
const tbodyAsis = tablaAsis.querySelector("tbody");
const resultAsisDiv = document.getElementById("resultadoAsistencias");


// ==========================================
// Obtener rango según selección (día / semana / mes / todo)
// ==========================================
function obtenerRangoFechas(tipo, fechaInicio) {
  const inicio = new Date(fechaInicio);
  const fin = new Date(fechaInicio);

  if (tipo === "semana") {
    fin.setDate(fin.getDate() + 7);
  } else if (tipo === "mes") {
    fin.setMonth(fin.getMonth() + 1);
  } else if (tipo === "todo") {
    return { inicio: "2000-01-01", fin: "2100-01-01" };
  }

  return {
    inicio: inicio.toISOString().split("T")[0],
    fin: fin.toISOString().split("T")[0]
  };
}


// ==========================================
// Cargar instituciones
// ==========================================
async function cargarInstsAsistencias() {
  try {
    const token = localStorage.getItem("token");

    const res = await fetch("http://localhost:5000/api/autenticacion/obtenerInstituciones", {
      headers: { Authorization: `Bearer ${token}` }
    });

    const data = await res.json();

    data.forEach(i => {
      const o = document.createElement("option");
      o.value = i.id_institucion;
      o.textContent = i.nombre_institucion;
      instAsisSel.appendChild(o);
    });

  } catch (err) {
    resultAsisDiv.innerHTML = `<p class="text-red-500">Error cargando instituciones.</p>`;
  }
}

cargarInstsAsistencias();


// ==========================================
// Cargar asistencias
// ==========================================
async function cargarAsistencias() {
  const inst = instAsisSel.value;
  const fechaIni = fechaInicioSel.value;
  const rango = rangoSel.value;
  const ciclo = cicloAsisSel.value;
  const estado = estadoAsisSel.value;

  if (!inst || !fechaIni) {
    resultAsisDiv.innerHTML = `<p class="text-red-500">Debe seleccionar institución y fecha.</p>`;
    return;
  }

  const { inicio, fin } = obtenerRangoFechas(rango, fechaIni);
  const token = localStorage.getItem("token");

  resultAsisDiv.innerHTML = `<p class="text-green-600">Cargando asistencias...</p>`;

  const url = `http://localhost:5000/api/alumnos/listar-asistencias?id_institucion=${inst}&fecha_inicio=${inicio}&fecha_fin=${fin}&ciclo=${ciclo}&estado=${estado}`;

  try {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();

    if (!data.success) {
      resultAsisDiv.innerHTML = `<p class="text-red-500">${data.error}</p>`;
      return;
    }

    // Si no hay registros
    if (data.total === 0) {
      tbodyAsis.innerHTML = "";
      tablaAsis.classList.remove("hidden");
      resultAsisDiv.innerHTML = `<p class="text-gray-600">No hay asistencias registradas para este rango.</p>`;
      return;
    }

  

    // =======================
    // Construir tabla
    // =======================
    tbodyAsis.innerHTML = "";
    tablaAsis.classList.remove("hidden");

    data.asistencias.forEach(a => {
      const tr = document.createElement("tr");
      const fechaFormateada = new Date(a.fecha_asistencia).toLocaleDateString("es-CO");

      tr.innerHTML = `
        <td class="border p-2">${fechaFormateada}</td>
        <td class="border p-2">${a.codigo}</td>
        <td class="border p-2">${a.apellido}</td>
        <td class="border p-2">${a.nombre}</td>
        <td class="border p-2">${a.estado}</td>
        <td class="border p-2">${a.ciclo || ""}</td>
      `;

      tbodyAsis.appendChild(tr);
    });

     resultAsisDiv.innerHTML = "";

  } catch (err) {
    console.error(err);
    resultAsisDiv.innerHTML = `<p class="text-red-500">Error cargando asistencias.</p>`;
  }
}


// ==========================================
// Ejecutar consulta automáticamente
// ==========================================
instAsisSel.addEventListener("change", cargarAsistencias);
cicloAsisSel.addEventListener("change", cargarAsistencias);
fechaInicioSel.addEventListener("change", cargarAsistencias);
rangoSel.addEventListener("change", cargarAsistencias);
estadoAsisSel.addEventListener("change", cargarAsistencias);