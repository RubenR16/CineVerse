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

    // Marcar link activo
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'))
    const navLink = document.getElementById(`nav-${tipo}`)
    if (navLink) navLink.classList.add('active')

    switch (tipo) {
        case 'movies':
            data = await TMDB.getPopularMovies()
            tipoTMDB = 'movie'
            document.getElementById('results-title').textContent = 'Películas Populares'
            break
        case 'series':
            data = await TMDB.getPopularSeries()
            tipoTMDB = 'tv'
            document.getElementById('results-title').textContent = 'Series Populares'
            break
        case 'anime':
            data = await TMDB.getPopularAnime()
            tipoTMDB = 'tv'
            document.getElementById('results-title').textContent = 'Anime Popular'
            break
    }

    displayMovies(data.results, tipoTMDB)
}

// Actualizar navbar según estado de autenticación
function updateNavbar() {
    const user = Auth.getUser()
    const authButtons = document.getElementById('auth-buttons')
    const userMenu = document.getElementById('user-menu')

    if (!authButtons || !userMenu) return

    if (user) {
        authButtons.style.display = 'none'
        userMenu.style.display    = 'flex'
        document.getElementById('username-display').textContent = user.username

        document.getElementById('logout-btn').addEventListener('click', () => {
            if (confirm('¿Seguro que quieres cerrar sesión?')) {
                Auth.logout()
            }
        })
    } else {
        authButtons.style.display = 'flex'
        userMenu.style.display    = 'none'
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

    if (!movies || movies.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-film"></i>
                <p>No se encontraron resultados</p>
            </div>
        `
        return
    }

    // Actualizar contador
    const count = document.getElementById('results-count')
    if (count) count.textContent = `${movies.length} resultados`

    container.innerHTML = movies.map((movie, index) => {
        const posterUrl = TMDB.getImageUrl(movie.poster_path)
        const rating    = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'
        const titulo    = movie.title || movie.name
        const fecha     = movie.release_date || movie.first_air_date
        const year      = fecha ? new Date(fecha).getFullYear() : 'N/A'

        return `
            <div class="movie-card" style="animation-delay: ${index * 0.04}s"
                 onclick="goToDetail(${movie.id}, '${tipo}')">
                <div class="card-poster">
                    <img src="${posterUrl}" alt="${titulo}" loading="lazy">
                    <div class="card-rating">
                        <i class="fas fa-star"></i> ${rating}
                    </div>
                    <div class="card-overlay">
                        <button class="overlay-btn">
                            <i class="fas fa-play"></i> Ver detalles
                        </button>
                    </div>
                </div>
                <div class="card-info">
                    <p class="card-title">${titulo}</p>
                    <p class="card-year">${year}</p>
                </div>
            </div>
        `
    }).join('')
}

// Ir a página de detalles
function goToDetail(tmdbId, type) {
    window.location.href = `detail.html?id=${tmdbId}&type=${type}`;
}