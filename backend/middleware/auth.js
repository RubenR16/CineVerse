const jwt = require('jsonwebtoken');

// Middleware para verificar que el usuario está logueado
const verifyToken = (req, res, next) => {
    // 1. Obtener el token del header
    const token = req.headers['authorization'];

    // 2. Si no hay token, error
    if (!token) {
        return res.status(403).json({ 
            success: false, 
            message: 'No estás autenticado. Inicia sesión primero.' 
        });
    }

    try {
        // 3. El token viene como "Bearer TOKEN", extraemos solo el TOKEN
        const bearerToken = token.split(' ')[1];
        
        // 4. Verificar que el token es válido
        const decoded = jwt.verify(bearerToken, process.env.JWT_SECRET);
        
        // 5. Guardar la info del usuario en req.user para usarla después
        req.user = decoded;
        
        // 6. Continuar a la siguiente función
        next();
        
    } catch (error) {
        return res.status(401).json({ 
            success: false, 
            message: 'Token inválido o expirado' 
        });
    }
};

module.exports = { verifyToken };
