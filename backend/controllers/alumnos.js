// backend/controllers/alumnos.js
const xlsx = require('xlsx');
const pool = require('../database');

const columnasRequeridas = ['codigo', 'apellidos', 'nombres', 'ciclo'];
// el excel debe tener al menos estas columnas (minúsculas o mayúsculas)

function normalizeKey(k) {
  return String(k || '').trim().toLowerCase();
}

exports.cargarExcel = async (req, res) => {
  try {
    // 1) Validaciones básicas
    if (!req.file) return res.status(400).json({ error: 'Archivo no enviado' });

    const { id: userId, tipo } = req.user; // set por middleware auth
    const { id_institucion } = req.body;   // enviado por frontend (select)
    if (!id_institucion) return res.status(400).json({ error: 'id_institucion requerido' });

    // 2) Leer buffer xlsx
    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    if (!sheetName) return res.status(400).json({ error: 'Excel vacío' });

    const sheet = workbook.Sheets[sheetName];
    const raw = xlsx.utils.sheet_to_json(sheet, { defval: null, raw: false });

    if (!Array.isArray(raw) || raw.length === 0) {
      return res.status(400).json({ error: 'No hay filas en el Excel' });
    }

    // 3) Normalizar keys y verificar columnas requeridas
    const firstRow = raw[0];
    const keysMap = {}; // map normalized -> originalKey
    Object.keys(firstRow).forEach(k => keysMap[normalizeKey(k)] = k);

    for (const col of columnasRequeridas) {
      if (!keysMap[col]) {
        return res.status(400).json({ error: `Falta columna requerida: ${col}` });
      }
    }

    // 4) Construir fila a fila: validar y preparar valores
    const filas = [];
    const errores = [];
    raw.forEach((row, idx) => {
      const line = idx + 2; // Excel line number approx (header=1)
      const get = key => {
        const orig = keysMap[key];
        return orig ? row[orig] : undefined;
      };

      const codigo = (get('codigo') || '').toString().trim();
      const apellido = (get('apellidos') || '').toString().trim();
      const nombre = (get('nombres') || '').toString().trim();
      const ciclo = (get('ciclo') || '').toString().trim();


      if (!codigo || !nombre || !apellido || !ciclo) {
        errores.push({ line, error: 'Faltan campos obligatorios (codigo, apellidos, nombres, ciclo)' });
        return;
      }


      filas.push({
        codigo,
        apellidos: apellido,
        nombres: nombre,
        ciclo,
      });
    });

    if (filas.length === 0) {
      return res.status(400).json({ error: 'No hay filas válidas', detalles: errores });
    }

    // 5) Insertar en bloque dentro de transacción
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const inserted = [];
      for (const f of filas) {

        const idCampoUsuario = tipo === 'profesores' ? 'id_profesor' : 'id_psicologo';

        // Duplicados (según código e institución)
        const dupCheck = `
              SELECT id_estudiante 
              FROM estudiantes
              WHERE codigo = $1 
                AND id_institucion = $2
                AND ${idCampoUsuario} = $3
            `;
        const dupRes = await client.query(dupCheck, [f.codigo, id_institucion, userId]);
        if (dupRes.rows.length > 0) {
          // skip o actualizar? aquí skip y lo reportamos
          errores.push({ row: f, reason: 'Duplicado' });
          continue;
        }

        // Insert
        const insertSql = `
          INSERT INTO estudiantes (codigo, apellido, nombre, ciclo, id_institucion, ${tipo === 'profesores' ? 'id_profesor' : 'id_psicologo'})
          VALUES ($1,$2,$3,$4,$5,$6)
          RETURNING id_estudiante
        `;
        const params = [
          f.codigo,
          f.apellidos,
          f.nombres,
          f.ciclo,
          id_institucion,
          userId
        ];
        const r = await client.query(insertSql, params);
        inserted.push(r.rows[0].id_estudiante);
      }

      await client.query('COMMIT');

      return res.json({
        success: true,
        inserted_count: inserted.length,
        inserted_ids: inserted,
        errors: errores
      });

    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Error transacción carga alumnos:', err);
      return res.status(500).json({ error: 'Error al insertar alumnos', detail: err.message });
    } finally {
      client.release();
    }

  } catch (err) {
    console.error('Error general cargarExcel:', err);
    return res.status(500).json({ error: 'Error procesando archivo', detail: err.message });
  }
};


exports.listarEstudiantes = async (req, res) => {
  try {
    const { id: userId, tipo } = req.user;  // profesor o psicólogo logueado
    const { id_institucion, ciclo } = req.query;

    if (!id_institucion)
      return res.status(400).json({ error: "id_institucion requerido" });

    const campoUsuario = tipo === "profesores" ? "id_profesor" : "id_psicologo";

    let sql = `
      SELECT id_estudiante, codigo, nombre, apellido, ciclo
      FROM estudiantes
      WHERE id_institucion = $1 AND ${campoUsuario} = $2
    `;

    const params = [id_institucion, userId];

    if (ciclo && ciclo.trim() !== "") {
      sql += ` AND ciclo = $3`;
      params.push(ciclo);
    }

    sql += ` ORDER BY apellido ASC, nombre ASC`;

    const result = await pool.query(sql, params);

    res.json({
      success: true,
      total: result.rows.length,
      estudiantes: result.rows
    });

  } catch (err) {
    console.error("Error listarEstudiantes:", err);
    res.status(500).json({ error: "Error al obtener estudiantes" });
  }
};


exports.listarParaAsistencia = async (req, res) => {
  try {
    const { id: userId, tipo } = req.user;
    const { id_institucion, ciclo } = req.query;

    if (!id_institucion || !ciclo)
      return res.status(400).json({ error: "id_institucion y ciclo requeridos" });

    const campoUsuario = tipo === "profesores" ? "id_profesor" : "id_psicologo";

    const sql = `
      SELECT id_estudiante, codigo, nombre, apellido
      FROM estudiantes
      WHERE id_institucion = $1 AND ${campoUsuario} = $2 AND ciclo = $3
      ORDER BY apellido ASC, nombre ASC
    `;

    const result = await pool.query(sql, [id_institucion, userId, ciclo]);


    res.json({
      success: true,
      total: result.rows.length,
      estudiantes: result.rows
    });

  } catch (err) {
    console.error("Error listarParaAsistencia:", err);
    res.status(500).json({ error: "Error al obtener estudiantes" });
  }
};

exports.registrarAsistencia = async (req, res) => {
  try {
    const { id: userId, tipo } = req.user;
    const { id_institucion, fecha, ciclo, asistencia } = req.body;

    if (!id_institucion || !fecha || !Array.isArray(asistencia))
      return res.status(400).json({ error: "Datos incompletos" });

    const campoUsuario = tipo === "profesores" ? "id_profesor" : "id_psicologo";


    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      for (const item of asistencia) {
        const { id_estudiante, estado } = item;
        await client.query(
          `
          INSERT INTO asistencias (id_estudiante, id_institucion, fecha_asistencia, estado, ciclo, ${campoUsuario})
          VALUES ($1, $2, $3, $4, $5, $6)
          `,
          [id_estudiante, id_institucion, fecha, estado, ciclo, userId]
        );
      }

      await client.query("COMMIT");

      return res.json({
        success: true,
        registrados: asistencia.length
      });

    } catch (err) {
      await client.query("ROLLBACK");
      //console.error("Error registrarAsistencia:", err);

      if (err.code === "23505") {
        return res.status(400).json({
          success: false,
          code: "DUPLICADO_CICLO_FECHA",
          error: "No puedes registrar asistencia dos veces para el mismo estudiante, ciclo y fecha."
        });
      }

      return res.status(500).json({ error: "Error registrando asistencia" });
    } finally {
      client.release();
    }

  } catch (err) {
    console.error("Error general registrarAsistencia:", err);
    return res.status(500).json({ error: "Error interno" });
  }
};



exports.listarAsistencias = async (req, res) => {
  try {
    const { id: userId, tipo } = req.user;
    const { id_institucion, fecha_inicio, fecha_fin, ciclo, estado } = req.query;

    if (!id_institucion || !fecha_inicio || !fecha_fin)
      return res.status(400).json({ error: "Fechas y institución requeridas" });

    const campoUsuario = tipo === "profesores" ? "id_profesor" : "id_psicologo";

    let sql = `
      SELECT 
        a.id_asistencia,
        e.codigo,
        e.nombre,
        e.apellido,
        a.estado,
        a.observaciones,
        a.fecha_asistencia,
        a.ciclo
      FROM asistencias a
      INNER JOIN estudiantes e ON e.id_estudiante = a.id_estudiante
      WHERE 
        a.id_institucion = $1
        AND a.${campoUsuario} = $2
        AND a.fecha_asistencia BETWEEN $3 AND $4
    `;

    const params = [id_institucion, userId, fecha_inicio, fecha_fin];

    if (ciclo && ciclo.trim() !== "") {
      sql += ` AND a.ciclo = $5`;
      params.push(ciclo);
    }

    if (estado && estado.trim() !== "") {
      sql += ` AND a.estado = $${params.length + 1}`;
      params.push(estado);
    }

    sql += ` ORDER BY a.fecha_asistencia ASC, e.apellido ASC`;

    const result = await pool.query(sql, params);

    // CONTADORES
  const asistieron = result.rows.filter(r => r.estado === "Presente").length;
  const noAsistieron = result.rows.filter(r => r.estado === "Ausente").length;
  const justificaron = result.rows.filter(r => r.estado === "Justificado").length;

    res.json({
      success: true,
      total: result.rows.length,
      asistencias: result.rows,
      totales: {
        asistieron,
        noAsistieron,
        justificaron
      }
    });

  } catch (err) {
    console.error("Error listarAsistencias:", err);
    res.status(500).json({ error: "Error al obtener asistencias" });
  }
};
