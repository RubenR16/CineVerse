const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { testConnection } = require('./config/mysql');
const connectMongo = require('./config/mongo');



// Importar las rutas
const authRoutes = require('./routes/auth.routes');
const listsRoutes = require('./routes/lists.routes');
const contentRoutes = require('./routes/content.routes');
const chatRoutes = require('./routes/chat.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors()); // Permitir peticiones desde el frontend
app.use(express.json()); // Leer JSON del body

// Rutas
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'API CineVerse funcionando correctamente',
        version: '1.0.0'
    });
});

// Rutas de autenticación
app.use('/api/auth', authRoutes);
app.use('/api/lists', listsRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/chat', chatRoutes);


// Ruta 404 (error)
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Ruta no encontrada'
    });
});

// iniciar server
const startServer = async () => {
    try {
        await testConnection();
        await connectMongo();

        app.listen(PORT, () => {
            console.log(`Servidor corriendo en http://localhost:${PORT}`);
            console.log(`Rutas disponibles:`);
            console.log(` `);
            console.log(`AUTH:`)
            console.log(` `);
            console.log(`POST /api/auth/register`);
            console.log(`POST /api/auth/login`);
            console.log(`GET  /api/auth/profile`);
            console.log(` `);
            console.log(`LISTS:`);
            console.log(` `);
            console.log(`GET    /api/lists`);
            console.log(`POST   /api/lists`);
            console.log(`GET    /api/lists/:id/items`);
            console.log(`POST   /api/lists/items`);
            console.log(`DELETE /api/lists/:listId/items/:contentId`);
            console.log(` `);
            console.log(`CONTENT:`);
            console.log(` `);
            console.log(`GET  /api/content/search`);
            console.log(`GET  /api/content/:id`);
            console.log(`POST /api/content`);
            console.log(` `);
            console.log(`CHAT:`);
            console.log(` `);
            console.log(`GET    /api/chat/:contentId`);
            console.log(`POST   /api/chat`);
            console.log(`PUT    /api/chat/:messageId`);
            console.log(`DELETE /api/chat/:messageId`);
            console.log(` `);
            console.log(`Presiona CTRL+C para detener\n`);
        });
    } catch (error) {
        console.error('Error al iniciar el servidor:', error);
        process.exit(1);
    }
};

startServer();