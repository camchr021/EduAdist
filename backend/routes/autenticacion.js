const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const authController = require('../controllers/autenticacion');




router.post('/registerProf', authController.registerProf);
router.post('/registerPsico', authController.registerPsico);
router.post('/login', authController.login);

router.get('/me', auth, authController.obtenerUsuario);

router.get('/obtenerInstituciones', authController.obtenerInstituciones);



module.exports = router;
