const pool = require("../database");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Registro de Profesor
exports.registerProf = async (req, res) => {
  const { nombre, apellido, nombre_usuario, correo, telefono, cedula, genero, contrasena, area, instituciones } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(contrasena, 10);

    const sql = `
      INSERT INTO profesores 
      (nombre, apellido, nombre_usuario, correo, telefono, cedula, genero, contrasena, area)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING id_profesor
    `;

    const result = await pool.query(sql, [
      nombre, apellido, nombre_usuario, correo, telefono, cedula, genero, hashedPassword, area
    ]);

    const id_profesor = result.rows[0].id_profesor;

    // Asociar instituciones
    if (Array.isArray(instituciones) && instituciones.length > 0) {
      const values = instituciones
        .map((id, index) => `($1, $${index + 2})`)
        .join(",");

      const params = [id_profesor, ...instituciones];

      const sqlRel = `
        INSERT INTO profesor_instituciones (id_profesor, id_institucion)
        VALUES ${values}
      `;

      await pool.query(sqlRel, params);
    }

    res.status(201).json({ mensaje: "Profesor registrado con éxito" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al registrar profesor' });
  }
};


// Registro de Psicólogo
exports.registerPsico = async (req, res) => {
  const { nombre, apellido, nombre_usuario, correo, telefono, cedula, genero, contrasena, instituciones } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(contrasena, 10);

    const sql = `
      INSERT INTO psicologos 
      (nombre, apellido, nombre_usuario, correo, telefono, cedula, genero, contrasena)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING id_psicologo
    `;

    const result = await pool.query(sql, [
      nombre, apellido, nombre_usuario, correo, telefono, cedula, genero, hashedPassword
    ]);

    const id_psicologo = result.rows[0].id_psicologo;

    // Asociar instituciones
    if (Array.isArray(instituciones) && instituciones.length > 0) {
      const values = instituciones
        .map((id, index) => `($1, $${index + 2})`)
        .join(",");

      const params = [id_psicologo, ...instituciones];

      const sqlRel = `
        INSERT INTO psicologo_instituciones (id_psicologo, id_institucion)
        VALUES ${values}
      `;

      await pool.query(sqlRel, params);
    }

    res.status(201).json({ mensaje: "Psicologo registrado con éxito" });

  } catch (err) {
    console.error("ERROR COMPLETO registerPsico:", err.message);
    res.status(500).json({ error: 'Error al registrar psicologo' });
  }
};



// Inicio de sesión
exports.login = async (req, res) => {
  const { correo, contraseña } = req.body;

  const tablas = [
    { tabla: "psicologos", id: "id_psicologo" },
    { tabla: "profesores", id: "id_profesor" }
  ];

  for (let t of tablas) {
    const sql = `SELECT * FROM ${t.tabla} WHERE correo = $1 OR nombre_usuario = $1 LIMIT 1`;
    const result = await pool.query(sql, [correo]);

    if (result.rows.length === 0) continue;

    const usuario = result.rows[0];
    const valid = await bcrypt.compare(contraseña, usuario.contrasena);
    if (!valid) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });

    const token = jwt.sign({ id: usuario[t.id], tabla: t.tabla }, process.env.JWT_TOKEN, { expiresIn: "1d" });

    if (t.tabla === "profesores") {
      const inst = await pool.query(`
        SELECT pi.id_institucion, i.nombre_institucion
        FROM profesor_instituciones pi
        JOIN instituciones i ON pi.id_institucion = i.id_institucion
        WHERE pi.id_profesor = $1
      `, [usuario[t.id]]);

      return res.json({
        mensaje: "Inicio de sesión exitoso",
        token,
        nombres: usuario.nombre,
        tipo: t.tabla,
        instituciones: inst.rows
      });
    }

    return res.json({
      mensaje: "Inicio de sesión exitoso",
      token,
      nombres: usuario.nombre,
      tipo: t.tabla
    });
  }

  res.status(401).json({ error: "Usuario o contraseña incorrectos" });
};


exports.obtenerUsuario = async (req, res) => {
  try {
    const { id, tipo } = req.user; 

    const idCampo = tipo === "psicologos" ? "id_psicologo" : "id_profesor";

    const sql = `SELECT nombre, nombre_usuario, correo FROM ${tipo} WHERE ${idCampo} = $1`;

    const result = await pool.query(sql, [id]);

    if (result.rows.length === 0)
      return res.status(404).json({ error: "Usuario no encontrado" });

    res.json({
      ...result.rows[0],
      tipo 
    });

  } catch (err) {
    console.error(err);
    return res.status(401).json({ error: "Token inválido" });
  }
};


// Gestión de Alumnos


exports.obtenerInstituciones = async (req, res) => {
  try {
    const result = await pool.query("SELECT id_institucion, nombre_institucion FROM instituciones");
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: "Error al obtener instituciones" });
  }
};



