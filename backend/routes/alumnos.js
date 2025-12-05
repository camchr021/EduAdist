// backend/routes/alumnos.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const alumnosCtrl = require('../controllers/alumnos');
const auth = require('../middleware/auth');

// multer in-memory
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post('/cargar-excel', auth, upload.single('file'), alumnosCtrl.cargarExcel);
router.get("/listar", auth, alumnosCtrl.listarEstudiantes);


router.get("/listar-asistencias", auth, alumnosCtrl.listarAsistencias);


router.post('/registrar', auth, alumnosCtrl.registrarAsistencia);
router.get('/listar-por-institucion', auth, alumnosCtrl.listarParaAsistencia);


module.exports = router;
