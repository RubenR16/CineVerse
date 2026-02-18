# 🎬 CineVerse

**Tu universo cinematográfico personal**

CineVerse es una plataforma web dedicada al cine, series y anime donde los usuarios pueden explorar catálogos, crear listas personalizadas, valorar contenido y participar en un sistema de comentarios. Desarrollado como proyecto final de 2º DAW.

---

## 📋 Tabla de contenidos

- [Características](#-características)
- [Tecnologías](#-tecnologías)
- [Requisitos previos](#-requisitos-previos)
- [Instalación](#-instalación)
- [Configuración](#-configuración)
- [Uso](#-uso)
- [Estructura del proyecto](#-estructura-del-proyecto)
- [API Endpoints](#-api-endpoints)
- [Solución de problemas](#-solución-de-problemas)
- [Autor](#-autor)

---

## ✨ Características

- 🔐 **Sistema de autenticación** con JWT
- 🎥 **Catálogo completo** de películas, series y anime (integrado con TMDB API)
- 🔍 **Búsqueda avanzada** por título y filtros por tipo
- 📝 **Listas personalizadas** (Visto, Pendiente, En proceso)
- ⭐ **Sistema de valoraciones**
- 💬 **Chat de comentarios** en cada obra
- 🎨 **Interfaz moderna** y responsive
- 📊 **Base de datos dual**: MySQL (relacional) + MongoDB (comentarios)

---

## 🛠 Tecnologías

### Backend
- **Node.js** + **Express.js**
- **MySQL** (usuarios, contenido, listas)
- **MongoDB** (sistema de chat)
- **JWT** (autenticación)
- **bcrypt** (cifrado de contraseñas)
- **CORS** (comunicación frontend-backend)

### Frontend
- **HTML5** + **CSS3** + **JavaScript ES6+**
- **Tailwind CSS** (framework de estilos)
- **Font Awesome** (iconos)
- **TMDB API** (datos de películas/series)

### Herramientas
- **XAMPP** (Apache + MySQL)
- **Postman** (testing API)
- **Git** (control de versiones)
- **Compass** (interfaz MongoDB)

---

## 📦 Requisitos previos

Antes de comenzar, asegúrate de tener instalado:

- [Node.js](https://nodejs.org/) (v14 o superior)
- [XAMPP](https://www.apachefriends.org/) o cualquier servidor MySQL
- [MongoDB](https://www.mongodb.com/try/download/community) (v4.4 o superior)
- [Git](https://git-scm.com/)

---

## 🚀 Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/RubenR16/CineVerse
cd cineverse
```

### 2. Instalar dependencias del backend

```bash
cd backend
npm install
```

### 3. Configurar la base de datos MySQL

1. Abre **XAMPP** e inicia **Apache** y **MySQL**
2. Accede a **phpMyAdmin**: `http://localhost/phpmyadmin`
3. Crea una nueva base de datos llamada `cineverse_db`
4. Importa el archivo SQL:
   - Ve a la pestaña **Importar**
   - Selecciona el archivo `backend/database/cineverse_db.sql`
   - Haz clic en **Continuar**

### 4. Configurar MongoDB

1. Inicia el servicio de MongoDB:

```bash
# En Windows (si instalaste como servicio)
net start MongoDB

# En Linux/Mac
sudo systemctl start mongod
```

2. MongoDB se conectará automáticamente a `mongodb://localhost:27017/cineverse`

### 5. Configurar variables de entorno

Crea un archivo `.env` en la carpeta `backend/` con el siguiente contenido:

```env
# Puerto del servidor
PORT=3000

# Base de datos MySQL
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=cineverse_db

# MongoDB
MONGO_URI=mongodb://localhost:27017/cineverse

# JWT Secret (cambia esto por una clave segura)
JWT_SECRET=tu_clave_secreta_super_segura_aqui

# TMDB API (obtén tu clave en https://www.themoviedb.org/settings/api)
TMDB_API_KEY=tu_api_key_de_tmdb
```

### 6. Obtener API Key de TMDB

1. Ve a [The Movie Database](https://www.themoviedb.org/)
2. Crea una cuenta gratuita
3. Ve a **Configuración** → **API**
4. Solicita una API Key (gratuita)
5. Copia la clave y pégala en tu archivo `.env`

### 7. Iniciar el servidor backend

```bash
cd backend
npm start
```

El servidor se ejecutará en `http://localhost:3000`

### 8. Configurar el frontend

### 8. Configurar el frontend

1. Copia el archivo de configuración de ejemplo:
```bash
   cd frontend/js
   cp config.example.js config.js
```

2. Edita `config.js` y añade tu API Key de TMDB:
```javascript
   TMDB_API_KEY: 'tu_api_key_real_aqui'
```

### 9. Iniciar el frontend

Abre el archivo `frontend/index.html` en tu navegador o usa un servidor local:

```bash
# Opción 1: Servidor con Python
cd frontend
python -m http.server 8080

# Opción 2: Live Server (VSCode extension)
# Click derecho en index.html → "Open with Live Server"
```

Accede a: `http://localhost:8080`

---

## ⚙️ Configuración

### Configurar API Key de TMDB en el frontend

Edita `frontend/js/config.js`:

```javascript
const CONFIG = {
    API_BASE_URL: 'http://localhost:3000/api',
    TMDB_API_KEY: 'TU_API_KEY_AQUI',
    TMDB_BASE_URL: 'https://api.themoviedb.org/3',
    TMDB_IMAGE_BASE: 'https://image.tmdb.org/t/p'
};
```

---

## 📖 Uso

### Registrarse

1. Accede a la página principal
2. Haz clic en **Registrarse**
3. Completa el formulario con:
   - Nombre de usuario
   - Email
   - Contraseña (mínimo 6 caracteres)
4. Confirma tu contraseña

### Explorar contenido

- **Películas**: Haz clic en "Películas" en el navbar
- **Series**: Haz clic en "Series" en el navbar
- **Anime**: Haz clic en "Anime" en el navbar
- **Buscar**: Usa la barra de búsqueda en la página principal

### Gestionar listas

1. Inicia sesión
2. Accede a la página de **Perfil**
3. Verás tus listas: Visto, Pendiente, En proceso
4. Añade contenido a tus listas desde la página de detalles
5. Elimina contenido pasando el ratón sobre él y haciendo clic en el botón rojo

### Valorar y comentar

1. Accede a la página de detalles de cualquier película/serie
2. Lee los comentarios existentes (no requiere cuenta)
3. Para comentar: inicia sesión y escribe en el campo de texto

---

## 📁 Estructura del proyecto

```
cineverse/
│
├── backend/
│   ├── config/
│   │   ├── database.js          # Conexión MySQL
│   │   └── mongodb.js           # Conexión MongoDB
│   ├── controllers/
│   │   ├── auth.controller.js   # Lógica autenticación
│   │   ├── content.controller.js
│   │   ├── lists.controller.js
│   │   └── messages.controller.js
│   ├── middleware/
│   │   └── auth.js              # Verificación JWT
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── content.routes.js
│   │   ├── lists.routes.js
│   │   └── messages.routes.js
│   ├── database/
│   │   └── cineverse_db.sql     # Script de la BD
│   ├── .env                     # Variables de entorno
│   ├── server.js                # Punto de entrada
│   └── package.json
│
└── frontend/
    ├── assets/
    │   ├── Logo.svg
    │   └── text5735.svg
    ├── js/
    │   ├── config.js            # Configuración global
    │   ├── auth.js              # Gestión tokens/sesión
    │   ├── api.js               # Comunicación con backend
    │   └── main.js              # Lógica principal
    ├── index.html               # Página principal
    ├── detail.html              # Detalles de obras
    ├── login.html               # Inicio de sesión
    ├── register.html            # Registro
    └── profile.html             # Perfil de usuario
```

---

## 🔗 API Endpoints

### Autenticación

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/auth/register` | Registrar nuevo usuario |
| POST | `/api/auth/login` | Iniciar sesión (devuelve token) |
| GET | `/api/auth/profile` | Obtener perfil (requiere token) |

### Contenido

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/content` | Guardar contenido en BD |
| GET | `/api/content/:id` | Obtener contenido por ID |

### Listas

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/lists` | Obtener listas del usuario |
| POST | `/api/lists/:id/items` | Añadir contenido a lista |
| DELETE | `/api/lists/:listId/items/:contentId` | Eliminar de lista |
| GET | `/api/lists/:id/items` | Obtener items de una lista |

### Comentarios (MongoDB)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/messages/:contentId` | Obtener comentarios |
| POST | `/api/messages/:contentId` | Publicar comentario |

---

## 🐛 Solución de problemas

### El backend no inicia

```bash
# Verifica que MySQL esté corriendo
# En XAMPP: Asegúrate de que Apache y MySQL están activos

# Verifica las credenciales en .env
# Comprueba que el puerto 3000 no esté ocupado
```

### Error al conectar con MongoDB

```bash
# Inicia MongoDB manualmente
mongod

# O como servicio
sudo systemctl start mongod
```

### Las imágenes de TMDB no cargan

- Verifica que tu API Key de TMDB sea válida
- Comprueba la conexión a internet
- Revisa la consola del navegador para ver errores

### Error "Cannot GET /"

- Asegúrate de abrir `index.html` directamente o usar un servidor local
- No accedas a `http://localhost:3000` (eso es el backend)
- El frontend debe estar en `http://localhost:8080` o similar

---

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Haz fork del proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -m 'Añadir nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

---

## 📝 Licencia

Este proyecto fue desarrollado como trabajo de fin de ciclo de Desarrollo de Aplicaciones Web.

---

## 👤 Autor

**Rubén Roig Soucase**

- Ciclo: 2º DAW (Desarrollo de Aplicaciones Web)
- Instituto: IES Juan de Garay
- Curso: 2025/2026
- GitHub: [@RubenR16](https://github.com/RubenR16)
- Email: rubenroigsoucase@gmail.com

---

## 🙏 Agradecimientos

- [The Movie Database (TMDB)](https://www.themoviedb.org/) por su API gratuita
- IES Juan de Garay por la formación
- Comunidad de Node.js y Express.js

---

⭐ Si te ha gustado este proyecto, ¡dale una estrella en GitHub!
