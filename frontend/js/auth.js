// Manejo de autenticación en el frontend

class Auth {
    static TOKEN_KEY = 'cineverse_token';
    static USER_KEY = 'cineverse_user';

    // Guardar token y datos de usuario en localStorage
    static setAuth(token, user) {
        localStorage.setItem(this.TOKEN_KEY, token);
        localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    }

    // Obtener token
    static getToken() {
        return localStorage.getItem(this.TOKEN_KEY);
    }

    // Obtener usuario
    static getUser() {
        const user = localStorage.getItem(this.USER_KEY);
        return user ? JSON.parse(user) : null;
    }

    // Verificar si está autenticado
    static isAuthenticated() {
        return !!this.getToken();
    }

    // Cerrar sesión
    static logout() {
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);
        window.location.href = 'index.html';
    }

    // Obtener headers con autorización para fetch
    static getAuthHeaders() {
        const token = this.getToken();
        return {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
        };
    }

    // Redirigir a login si no está autenticado
    static requireAuth() {
        if (!this.isAuthenticated()) {
            alert(MESSAGES.LOGIN_REQUIRED);
            window.location.href = 'login.html';
            return false;
        }
        return true;
    }
}