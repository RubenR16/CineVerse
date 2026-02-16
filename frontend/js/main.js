// Código de la página principal

async function buscarPeliculas() {
    const query = document.getElementById('search-input').value
    
    // Si el input está vacío, mostrar películas populares
    if (!query || query.trim() === '') {
        // Cambia el titulo  a 'Películas Populares' cuando el buscador esta vacío y presionas enter
        document.getElementById('results-title').textContent = 'Películas Populares'
        loadPopularMovies()
        return
    }
    
    // Buscar en TMDB
    const container = document.getElementById('results-container')
    container.innerHTML = '<p>Buscando...</p>'
    
    try {
        const data = await TMDB.searchMovies(query)
        displayMovies(data.results)
        
        // Cambiar el título
        document.getElementById('results-title').textContent = `Resultados para "${query}"`
    } catch (error) {
        container.innerHTML = '<p>Error al buscar</p>'
    }
}

// Verificar si el usuario está logueado al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    updateNavbar();

    const resultsContainer = document.getElementById('results-container')
    const searchInput = document.getElementById('search-input')


    if (resultsContainer) loadPopularMovies()

    // keypress se dispara ANTES de añadir la tecla
    // por eso usar keydown que se dispara cuando presiono
    if (searchInput) {
        searchInput.addEventListener('keydown', function(event) {
            if (event.key === 'Enter') {
                console.log(event.key)
                buscarPeliculas()
            }
        })
    }
    

});

async function mostrarCategoria(tipo) {
    let data
    let tipoTMDB = 'movie'

    switch (tipo) {
        case 'movies' :
            data = await TMDB.getPopularMovies()
            tipoTMDB = 'movie'
            break
        case 'series' :
            data = await TMDB.getPopularSeries()
            tipoTMDB = 'tv'
            break
        case 'anime' :
            data = await TMDB.getPopularAnime()
            tipoTMDB = 'tv'
            break 
    }
    displayMovies(data.results, tipoTMDB)
    document.getElementById('results-title').textContent = tipo
}

// Actualizar navbar según estado de autenticación
function updateNavbar() {
    const user = Auth.getUser();
    const authButtons = document.getElementById('auth-buttons');
    const userMenu = document.getElementById('user-menu');

    if (!authButtons || !userMenu) return

    if (user) {
        // Usuario logueado
        authButtons.classList.add('hidden');
        userMenu.classList.remove('hidden');
        document.getElementById('username-display').textContent = user.username;
        
        // Event listener para logout
        document.getElementById('logout-btn').addEventListener('click', () => {
            if (confirm('¿Seguro que quieres cerrar sesión?')) {
                Auth.logout();
            }
        });
    } else {
        // Usuario no logueado
        authButtons.classList.remove('hidden');
        userMenu.classList.add('hidden');
    }
}

// Cargar películas populares
async function loadPopularMovies() {
    const container = document.getElementById('results-container');
    container.innerHTML = '<p class="col-span-full text-center">Cargando...</p>';

    try {
        const data = await TMDB.getPopularMovies();
        displayMovies(data.results);
    } catch (error) {
        container.innerHTML = '<p class="col-span-full text-center text-red-400">Error al cargar películas</p>';
    }
}

// Mostrar películas en el DOM
function displayMovies(movies, tipo = 'movie') {
    const container = document.getElementById('results-container');
    
    container.innerHTML = movies.map(movie => {
        const posterUrl = TMDB.getImageUrl(movie.poster_path);
        const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
        const titulo = movie.title || movie.name
        const fecha = movie.release_date || movie.first_air_date
        
        return `
            <div class="bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer"
                 onclick="goToDetail(${movie.id}, '${tipo}')">
                <div class="relative">
                    <img src="${posterUrl}" alt="${titulo}" class="w-full h-96 object-cover">
                    <div class="absolute top-2 right-2 bg-yellow-500 text-black px-2 py-1 rounded-lg font-bold">
                        <i class="fas fa-star"></i> ${rating}
                    </div>
                </div>
                <div class="p-4">
                    <h3 class="font-bold text-lg mb-2 truncate">${titulo}</h3>
                    <p class="text-gray-400 text-sm">${new Date(fecha).getFullYear() || 'N/A'}</p>
                </div>
            </div>
        `;
    }).join('');
}

// Ir a página de detalles
function goToDetail(tmdbId, type) {
    window.location.href = `detail.html?id=${tmdbId}&type=${type}`;
}