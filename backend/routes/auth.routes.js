const express = require('express');
const router = express.Router();

// Importar el controller
const { register, login, getProfile } = require('../controllers/auth.controller');

// Importar el middleware
const { verifyToken } = require('../middleware/auth');

// ====== RUTAS PÚBLICAS (no necesitan login) ======
router.post('/register', register);
router.post('/login', login);

// ====== RUTAS PROTEGIDAS (necesitan token) ======
router.get('/profile', verifyToken, getProfile);
//                     ↑
//                  Middleware que verifica el token

module.exports = router;