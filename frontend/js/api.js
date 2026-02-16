// Funciones helper para hacer peticiones a la API

class API {
    // Función genérica para hacer fetch
    static async request(endpoint, options = {}) {
        try {
            const url = `${CONFIG.API_URL}${endpoint}`;
            const response = await fetch(url, {
                headers: Auth.getAuthHeaders(),
                ...options
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Error en la petición');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // === AUTENTICACIÓN ===
    static async register(username, email, password) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ username, email, password })
        });
    }

    static async login(email, password) {
        return this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
    }

    static async getProfile() {
        return this.request('/auth/profile');
    }

    // === LISTAS ===
    static async getLists() {
        return this.request('/lists');
    }

    static async createList(name) {
        return this.request('/lists', {
            method: 'POST',
            body: JSON.stringify({ name })
        });
    }

    static async addToList(listId, contentId) {
        return this.request('/lists/items', {
            method: 'POST',
            body: JSON.stringify({ listId, contentId })
        });
    }

    // === CONTENIDO ===
    static async saveContent(contentData) {
        return this.request('/content', {
            method: 'POST',
            body: JSON.stringify(contentData)
        });
    }
    
    static async getListItems(listId) {
    return this.request(`/lists/${listId}/items`)
    }

    static async removeFromList(listId, contentId) {
        return this.request(`/lists/${listId}/items/${contentId}`, {
            method: 'DELETE'
        })
    }


    // === CHAT ===
    static async getMessages(contentId) {
        return this.request(`/chat/${contentId}`);
    }

    static async sendMessage(contentId, message) {
        return this.request('/chat', {
            method: 'POST',
            body: JSON.stringify({ contentId, message })
        });
    }

}

// Clase para manejar TMDB API
class TMDB {
    static async request(endpoint, params = {}) {
        try {
            const url = new URL(`${CONFIG.TMDB_BASE_URL}${endpoint}`);
            url.searchParams.append('api_key', CONFIG.TMDB_API_KEY);
            url.searchParams.append('language', 'es-ES');
            
            Object.entries(params).forEach(([key, value]) => {
                url.searchParams.append(key, value);
            });

            const response = await fetch(url);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.status_message || 'Error en TMDB');
            }

            return data;
        } catch (error) {
            console.error('TMDB Error:', error);
            throw error;
        }
    }

    // Buscar películas
    static async searchMovies(query, page = 1) {
        return this.request('/search/movie', { query, page });
    }

    // Películas populares
    static async getPopularMovies(page = 1) {
        return this.request('/movie/popular', { page });
    }

    // Detalles de película
    static async getMovieDetails(movieId) {
        return this.request(`/movie/${movieId}`, { append_to_response: 'credits' });
    }

    static async getSeriesDetails(seriesId) {
    return this.request(`/tv/${seriesId}`, { append_to_response: 'credits' })
    }

    // Construir URL de imagen
    static getImageUrl(path, size = 'w500') {
        if (!path) return 'https://via.placeholder.com/500x750?text=Sin+Imagen';
        return `${CONFIG.TMDB_IMAGE_BASE_URL}/${size}${path}`;
    }

    // Series populares
    static async getPopularSeries(page = 1) {
        return this.request('/tv/popular', { page })
    }

    // Anime (series con género 16 = animación, origen japonés)
    static async getPopularAnime(page = 1) {
        return this.request('/discover/tv', { 
            page,
            with_genres: 16,
            with_origin_country: 'JP'
        })
    }

}

// Función de utilidad para mostrar alertas
function showAlert(message, type = 'info') {
    alert(message); // Por ahora simple, luego puedes mejorarlo con Tailwind
}