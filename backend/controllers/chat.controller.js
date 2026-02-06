const Message = require('../models/Message');
const { pool } = require('../config/mysql');

// 📨 OBTENER MENSAJES DE UN CONTENIDO
const getMessages = async (req, res, next) => {
    try {
        const { contentId } = req.params;
        const { limit = 50, skip = 0 } = req.query;

        // Buscar mensajes en MongoDB
        const messages = await Message.find({ 
            content_id: parseInt(contentId) 
        })
            .sort({ createdAt: -1 })  // Más recientes primero
            .limit(parseInt(limit))
            .skip(parseInt(skip));

        res.json({
            success: true,
            data: messages.reverse()  // Invertir para mostrar cronológicamente
        });

    } catch (error) {
        next(error);
    }
};

// ✍️ CREAR NUEVO MENSAJE
const createMessage = async (req, res, next) => {
    try {
        const { contentId, message } = req.body;
        const userId = req.user.id;  // Del token JWT

        // Validaciones
        if (!message || message.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'El mensaje no puede estar vacío'
            });
        }

        if (message.length > 1000) {
            return res.status(400).json({
                success: false,
                message: 'El mensaje no puede exceder 1000 caracteres'
            });
        }

        // Obtener datos del usuario de MySQL
        const [users] = await pool.query(
            'SELECT username, avatar FROM users WHERE id = ?',
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        const user = users[0];

        // Crear mensaje en MongoDB
        const newMessage = new Message({
            content_id: parseInt(contentId),
            user_id: userId,
            username: user.username,
            avatar: user.avatar,
            message: message.trim()
        });

        await newMessage.save();

        res.status(201).json({
            success: true,
            message: 'Mensaje enviado',
            data: newMessage
        });

    } catch (error) {
        next(error);
    }
};

// ✏️ EDITAR MENSAJE PROPIO
const updateMessage = async (req, res, next) => {
    try {
        const { messageId } = req.params;
        const { message } = req.body;
        const userId = req.user.id;

        if (!message || message.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'El mensaje no puede estar vacío'
            });
        }

        // Buscar el mensaje en MongoDB
        const existingMessage = await Message.findById(messageId);

        if (!existingMessage) {
            return res.status(404).json({
                success: false,
                message: 'Mensaje no encontrado'
            });
        }

        // Verificar que el mensaje pertenece al usuario
        if (existingMessage.user_id !== userId) {
            return res.status(403).json({
                success: false,
                message: 'No tienes permisos para editar este mensaje'
            });
        }

        // Actualizar mensaje
        existingMessage.message = message.trim();
        existingMessage.edited = true;
        existingMessage.edited_at = new Date();

        await existingMessage.save();

        res.json({
            success: true,
            message: 'Mensaje actualizado',
            data: existingMessage
        });

    } catch (error) {
        next(error);
    }
};

// 🗑️ ELIMINAR MENSAJE PROPIO
const deleteMessage = async (req, res, next) => {
    try {
        const { messageId } = req.params;
        const userId = req.user.id;

        const message = await Message.findById(messageId);

        if (!message) {
            return res.status(404).json({
                success: false,
                message: 'Mensaje no encontrado'
            });
        }

        // Verificar que el mensaje pertenece al usuario
        if (message.user_id !== userId) {
            return res.status(403).json({
                success: false,
                message: 'No tienes permisos para eliminar este mensaje'
            });
        }

        await Message.findByIdAndDelete(messageId);

        res.json({
            success: true,
            message: 'Mensaje eliminado'
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getMessages,
    createMessage,
    updateMessage,
    deleteMessage
};