const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/mysql');

// 📝 REGISTRAR USUARIO
const register = async (req, res, next) => {
    try {
        // 1. Obtener datos del body
        const { username, email, password } = req.body;

        // 2. Validaciones básicas
        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Todos los campos son obligatorios'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'La contraseña debe tener al menos 6 caracteres'
            });
        }

        // 3. Verificar si el email ya existe
        const [existingUsers] = await pool.query(
            'SELECT id FROM users WHERE email = ? OR username = ?',
            [email, username]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'El email o nombre de usuario ya está registrado'
            });
        }

        // 4. Encriptar la contraseña con bcrypt
        const hashedPassword = await bcrypt.hash(password, 10);
        // password: "123456" → hashedPassword: "$2a$10$xGz..."

        // 5. Insertar usuario en la base de datos
        const [result] = await pool.query(
            'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
            [username, email, hashedPassword]
        );

        const userId = result.insertId; // ID del nuevo usuario

        // 6. Crear listas por defecto para el usuario
        const defaultLists = [
            [userId, 'Visto', true],
            [userId, 'Para ver', true],
            [userId, 'En proceso', true]
        ];

        await pool.query(
            'INSERT INTO lists (user_id, name, is_default) VALUES ?',
            [defaultLists]
        );

        // 7. Crear un TOKEN JWT (como una "llave de sesión")
        const token = jwt.sign(
            { id: userId, username, email }, // Datos que guardamos en el token
            process.env.JWT_SECRET,          // Clave secreta
            { expiresIn: '7d' }              // Expira en 7 días
        );

        // 8. Responder con éxito
        res.status(201).json({
            success: true,
            message: 'Usuario registrado correctamente',
            data: {
                token,
                user: {
                    id: userId,
                    username,
                    email
                }
            }
        });

    } catch (error) {
        next(error); // Pasa el error al middleware de errores
    }
};

// 🔑 LOGIN
const login = async (req, res, next) => {
    try {
        // 1. Obtener email y password
        const { email, password } = req.body;

        // 2. Validar que existan
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email y contraseña son obligatorios'
            });
        }

        // 3. Buscar usuario por email
        const [users] = await pool.query(
            'SELECT id, username, email, password, avatar FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales incorrectas'
            });
        }

        const user = users[0];

        // 4. Verificar la contraseña
        const isValidPassword = await bcrypt.compare(password, user.password);
        // bcrypt.compare("123456", "$2a$10$xGz...") → true o false

        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales incorrectas'
            });
        }

        // 5. Crear TOKEN JWT
        const token = jwt.sign(
            { id: user.id, username: user.username, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        // 6. Responder con éxito
        res.json({
            success: true,
            message: 'Login exitoso',
            data: {
                token,
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    avatar: user.avatar
                }
            }
        });

    } catch (error) {
        next(error);
    }
};

// 👤 OBTENER PERFIL (requiere estar logueado)
const getProfile = async (req, res, next) => {
    try {
        // req.user viene del middleware verifyToken
        const userId = req.user.id;

        const [users] = await pool.query(
            'SELECT id, username, email, avatar, created_at FROM users WHERE id = ?',
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        res.json({
            success: true,
            data: users[0]
        });

    } catch (error) {
        next(error);
    }
};

// Exportar las funciones
module.exports = { register, login, getProfile };