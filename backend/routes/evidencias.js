const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const { guardarEvidenciaCoense,guardarEvidenciaRefuerzo, guardarEvidenciaTalleres, guardarEvidenciaAsesorias, listarEvidencias} = require("../controllers/evidencias");
const auth = require("../middleware/auth");

const dirCoense = path.join(__dirname, "..", "uploads/evidencias");

if (!fs.existsSync(dirCoense)) {
  fs.mkdirSync(dirCoense, { recursive: true });
}

// configuración multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/evidencias/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "" + file.originalname.replace(/\s+/g, ""))
});

const upload = multer({ storage });

router.post(
  "/guardar-evidencia-coense",
  auth,
  upload.fields([
    { name: "listado", maxCount: 1 },
    { name: "foto", maxCount: 1 }
  ]),
  guardarEvidenciaCoense
);


const dirRefuerzo = path.join(__dirname, "..", "uploads/refuerzo");

if (!fs.existsSync(dirRefuerzo)) {
  fs.mkdirSync(dirRefuerzo, { recursive: true });
}

const storageRefuerzo = multer.diskStorage({
  destination: (req, file, cb) =>
    cb(null, "uploads/refuerzo/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "_" + file.originalname.replace(/\s+/g, ""))
});

const uploadRefuerzo = multer({ storage: storageRefuerzo });

router.post(
  "/guardar-evidencia-refuerzo",
  auth,
  uploadRefuerzo.fields([
    { name: "listado", maxCount: 1 },
    { name: "foto", maxCount: 1 }
  ]),
  guardarEvidenciaRefuerzo
);





const dirTalleres = path.join(__dirname, "..", "uploads/talleres");

if (!fs.existsSync(dirTalleres)) {
  fs.mkdirSync(dirTalleres, { recursive: true });
}

const storagetalleres = multer.diskStorage({
  destination: (req, file, cb) =>
    cb(null, "uploads/talleres/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "_" + file.originalname.replace(/\s+/g, ""))
});

const uploadTalleres = multer({ storage: storagetalleres });

router.post(
  "/guardar-evidencia-talleres",
  auth,
  uploadTalleres.fields([
    { name: "listado", maxCount: 1 },
    { name: "foto", maxCount: 1 }
  ]),
  guardarEvidenciaTalleres
);




const dirAsesorias = path.join(__dirname, "..", "uploads/asesorias");

if (!fs.existsSync(dirAsesorias)) {
  fs.mkdirSync(dirAsesorias, { recursive: true });
}

const storageasesorias = multer.diskStorage({
  destination: (req, file, cb) =>
    cb(null, "uploads/asesorias/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "_" + file.originalname.replace(/\s+/g, ""))
});

const uploadAsesorias = multer({ storage: storageasesorias });

router.post(
  "/guardar-evidencia-asesorias",
  auth,
  uploadAsesorias.fields([
    { name: "listado", maxCount: 1 },
    { name: "foto", maxCount: 1 }
  ]),
  guardarEvidenciaAsesorias
);


router.get("/listar", auth, listarEvidencias);





module.exports = router;