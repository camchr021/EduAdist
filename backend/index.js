require('dotenv').config();  // Cargar variables de entorno primero

const express = require('express'); 
const cors = require('cors');
const path = require('path');

// Conexión a la BD PostgreSQL
require('./database');

const autenticacionRoutes = require("./routes/autenticacion");
const alumnosRoutes = require('./routes/alumnos');
const evidenciasRoutes = require("./routes/evidencias");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Rutas
app.use("/api/autenticacion", autenticacionRoutes);
app.use('/api/alumnos', alumnosRoutes);
app.use("/api/evidencias", evidenciasRoutes);

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


const PORT = 5000;
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});
