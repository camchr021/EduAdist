
const pool = require("../database");
const path = require("path");
const fs = require("fs");

exports.guardarEvidenciaCoense = async (req, res) => {
  try {
    const { id: userId, tipo } = req.user;

    const {
      institucion,
      ciclo,
      fecha,
      hora,
      descripcion,
      id_institucion
    } = req.body;

    if (!institucion || !ciclo || !fecha || !hora || !id_institucion) {
      return res.status(400).json({ error: "Faltan datos obligatorios" });
    }

    // archivos enviados desde form-data
    const archivoListado = req.files?.listado?.[0] || null;
    const archivoFoto = req.files?.foto?.[0] || null;

    const rutaListado = archivoListado ? archivoListado.filename : null;
    const rutaFoto = archivoFoto ? archivoFoto.filename : null;

    const sql = `
      INSERT INTO evidencias_coense (
        id_usuario, tipo_usuario, institucion, ciclo, fecha, hora, descripcion,
        listado_asistencia, foto, id_institucion
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      RETURNING id_evidencia
    `;

    const params = [
      userId,
      tipo,
      institucion,
      ciclo,
      fecha,
      hora,
      descripcion || null,
      rutaListado,
      rutaFoto,
      id_institucion
    ];

    const result = await pool.query(sql, params);

    return res.json({
      success: true,
      id: result.rows[0].id_evidencia
    });

  } catch (err) {
    console.error("Error guardarEvidenciaCoense:", err);
    return res.status(500).json({ error: "Error en el servidor" });
  }
};





exports.guardarEvidenciaRefuerzo = async (req, res) => {
  try {
    const { id: userId, tipo } = req.user;

    const {
      institucion,
      ciclo,
      fecha,
      hora,
      descripcion,
      id_institucion
    } = req.body;

    if (!institucion || !ciclo || !fecha || !hora || !id_institucion) {
      return res.status(400).json({ error: "Faltan datos obligatorios" });
    }

    const archivoListado = req.files?.listado?.[0] || null;
    const archivoFoto = req.files?.foto?.[0] || null;

    const rutaListado = archivoListado ? archivoListado.filename : null;
    const rutaFoto = archivoFoto ? archivoFoto.filename : null;

    const sql = `
      INSERT INTO evidencias_refuerzo (
        id_usuario, tipo_usuario, institucion, ciclo, fecha, hora, descripcion,
        listado_asistencia, foto, id_institucion
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      RETURNING id_evidencia
    `;

    const params = [
      userId,
      tipo,
      institucion,
      ciclo,
      fecha,
      hora,
      descripcion || null,
      rutaListado,
      rutaFoto,
      id_institucion
    ];

    const result = await pool.query(sql, params);

    return res.json({
      success: true,
      id: result.rows[0].id_evidencia
    });

  } catch (err) {
    console.error("Error guardarEvidenciaRefuerzo:", err);
    return res.status(500).json({ error: "Error en el servidor" });
  }
};


exports.guardarEvidenciaTalleres = async (req, res) => {
  try {
    const { id: userId, tipo } = req.user;

    const {
      institucion,
      ciclo,
      fecha,
      hora,
      descripcion,
      id_institucion
    } = req.body;

    if (!institucion || !ciclo || !fecha || !hora || !id_institucion) {
      return res.status(400).json({ error: "Faltan datos obligatorios" });
    }

    // archivos enviados desde form-data
    const archivoListado = req.files?.listado?.[0] || null;
    const archivoFoto = req.files?.foto?.[0] || null;

    const rutaListado = archivoListado ? archivoListado.filename : null;
    const rutaFoto = archivoFoto ? archivoFoto.filename : null;

    const sql = `
      INSERT INTO evidencias_talleres (
        id_usuario, tipo_usuario, institucion, ciclo, fecha, hora, descripcion,
        listado_asistencia, foto, id_institucion
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      RETURNING id_evidencia
    `;

    const params = [
      userId,
      tipo,
      institucion,
      ciclo,
      fecha,
      hora,
      descripcion || null,
      rutaListado,
      rutaFoto,
      id_institucion
    ];

    const result = await pool.query(sql, params);

    return res.json({
      success: true,
      id: result.rows[0].id_evidencia
    });

  } catch (err) {
    console.error("Error guardarEvidenciaTalleres:", err);
    return res.status(500).json({ error: "Error en el servidor" });
  }
};


exports.guardarEvidenciaAsesorias = async (req, res) => {
  try {
    const { id: userId, tipo } = req.user;

    const {
      institucion,
      ciclo,
      fecha,
      hora,
      descripcion,
      id_institucion
    } = req.body;

    if (!institucion || !ciclo || !fecha || !hora || !id_institucion) {
      return res.status(400).json({ error: "Faltan datos obligatorios" });
    }

    // archivos enviados desde form-data
    const archivoListado = req.files?.listado?.[0] || null;
    const archivoFoto = req.files?.foto?.[0] || null;

    const rutaListado = archivoListado ? archivoListado.filename : null;
    const rutaFoto = archivoFoto ? archivoFoto.filename : null;

    const sql = `
      INSERT INTO evidencias_asesorias (
        id_usuario, tipo_usuario, institucion, ciclo, fecha, hora, descripcion,
        listado_asistencia, foto, id_institucion
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      RETURNING id_evidencia
    `;

    const params = [
      userId,
      tipo,
      institucion,
      ciclo,
      fecha,
      hora,
      descripcion || null,
      rutaListado,
      rutaFoto,
      id_institucion
    ];

    const result = await pool.query(sql, params);

    return res.json({
      success: true,
      id: result.rows[0].id_evidencia
    });

  } catch (err) {
    console.error("Error guardarEvidenciaAsesorias:", err);
    return res.status(500).json({ error: "Error en el servidor" });
  }
};


exports.listarEvidencias = async (req, res) => {
  try {
    const { tipo_evidencia, fecha } = req.query;
    const { id: userId } = req.user;

    if (!tipo_evidencia || !fecha) {
      return res.status(400).json({ error: "tipo y fecha son requeridos" });
    }

    const tipo = tipo_evidencia;

    // Detectar tabla según el tipo
    let tabla = "";
    let carpeta = "";

    switch (tipo) {
      case "coenseñanza":
        tabla = "evidencias_coense";
        carpeta = "evidencias";
        break;

      case "refuerzo":
        tabla = "evidencias_refuerzo";
        carpeta = "refuerzo";
        break;

      case "talleres":
        tabla = "evidencias_talleres";
        carpeta = "talleres";
        break;

      case "asesorias":
        tabla = "evidencias_asesorias";
        carpeta = "asesorias";
        break;

      default:
        return res.status(400).json({ error: "Tipo no válido" });
    }

    const sql = `
      SELECT *
      FROM ${tabla}
      WHERE id_usuario = $1
      AND fecha = $2
      ORDER BY hora ASC
    `;

    const evidencias = await pool.query(sql, [userId, fecha]);

    // Construir URL de imagen
    const baseUrl = "http://localhost:5000/uploads";

    const data = evidencias.rows.map(ev => ({
      ...ev,
      foto_url: ev.foto
        ? `${baseUrl}/${carpeta}/${ev.foto}`
        : null,

    listado_url: ev.listado_asistencia
        ? `${baseUrl}/${carpeta}/${ev.listado_asistencia}`
        : null

    }));

    res.json({
      success: true,
      total: data.length,
      evidencias: data
    });

  } catch (err) {
    console.error("Error listarEvidencias:", err);
    res.status(500).json({ error: "Error al obtener evidencias" });
  }
};


