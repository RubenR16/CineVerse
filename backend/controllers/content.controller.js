const { pool } = require('../config/mysql');

// guarda contenido de TMDB en la base de datos
const saveContent = async (req, res, next) => {
    try {
        const {
            tmdb_id,           // ← CORREGIDO (era tmbd_id)
            type,
            title,             // ← AÑADIDO (faltaba)
            original_title,
            synopsis,
            year,
            duration,
            poster_url,
            backdrop_url,
            genres,
            director,
            cast
        } = req.body;

        // Validaciones básicas
        if (!tmdb_id || !type || !title) {
            return res.status(400).json({
                success: false,
                message: 'Faltan datos obligatorios (tmdb_id, type, title)'
            });
        }

        // Verificar si ya existe en BD
        const [existing] = await pool.query(
            'SELECT id FROM content WHERE tmdb_id = ? AND type = ?',
            [tmdb_id, type]    // ← CORREGIDO (era tmbd_id)
        );

        if (existing.length > 0) {
            return res.json({
                success: true,
                message: 'El contenido ya existe',
                data: { id: existing[0].id }
            });
        }

        // Insertar contenido nuevo
        const [result] = await pool.query(
            `INSERT INTO content
            (tmdb_id, type, title, original_title, synopsis, year, duration, poster_url, backdrop_url, genres, director, cast) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            // ↑ CORREGIDO: original_title y synopsis
            [
                tmdb_id,        // ← CORREGIDO (era tmbd_id)
                type,
                title,
                original_title,
                synopsis,
                year,
                duration,
                poster_url,
                backdrop_url,
                genres,
                director,
                JSON.stringify(cast)
            ]
        );

        res.status(201).json({
            success: true,
            message: 'Contenido guardado correctamente',
            data: {
                id: result.insertId,
                tmdb_id,        // ← CORREGIDO (era tmbd_id)
                type,
                title
            }
        });

    } catch (error) {
        next(error);
    }
};

// Obtener contenido por ID
const getContentById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const [content] = await pool.query(
            'SELECT * FROM content WHERE id = ?', 
            [id]
        );

        if (content.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Contenido no encontrado'
            });
        }

        const item = content[0];
        if (item.cast) {
            try {
                item.cast = JSON.parse(item.cast);
            } catch (e) {
                item.cast = [];
            }
        }

        res.json({
            success: true,
            data: item
        });
    } catch (error) {
        next(error);
    }
};

// Obtener o crear por TMDB ID
const getOrCreateByTmdbId = async (req, res, next) => {
    // ↑ CORREGIDO: TmdbId (era TmbId)
    try {
        const { tmdbId, type } = req.params;
        // ↑ CORREGIDO: tmdbId (era tmbdId)

        const [existing] = await pool.query(
            'SELECT * FROM content WHERE tmdb_id = ? AND type = ?', 
            [tmdbId, type]
        );

        if (existing.length > 0) {
            const item = existing[0];
            if (item.cast) {
                try {
                    item.cast = JSON.parse(item.cast);
                } catch (e) {
                    item.cast = [];
                }
            }

            return res.json({
                success: true,
                data: item
            });
        }

        res.json({
            success: true,
            data: null
        });
    } catch (error) {
        next(error);
    }
};

// Actualizar rating promedio
const updateRating = async (req, res, next) => {
    try {
        const { contentId } = req.params;

        const [result] = await pool.query(
            'SELECT AVG(rating) as avg_rating FROM ratings WHERE content_id = ?',
            [contentId]
        );

        const avgRating = result[0].avg_rating || 0;

        // Actualizar en content
        await pool.query(
            'UPDATE content SET rating = ? WHERE id = ?', 
            [avgRating, contentId]
        );

        res.json({
            success: true,
            data: { rating: avgRating }
        });
    } catch (error) {
        next(error);
    }
};

// Buscar contenido en la base de datos
const searchContent = async (req, res, next) => {
    try {
        const { query, type } = req.query;

        let sql = 'SELECT * FROM content WHERE 1=1';
        const params = [];

        if (query) {
            sql += ' AND (title LIKE ? OR original_title LIKE ?)';
            // ↑ AÑADIDO espacio antes de AND
            params.push(`%${query}%`, `%${query}%`);
            // ↑ CORREGIDO: faltaban %% al final
        }

        if (type && ['movie', 'series', 'anime'].includes(type)) {
            sql += ' AND type = ?';
            // ↑ AÑADIDO espacio antes de AND
            params.push(type);
        }

        sql += ' ORDER BY rating DESC, year DESC LIMIT 20';
        // ↑ AÑADIDO espacio antes de ORDER

        const [results] = await pool.query(sql, params);

        res.json({
            success: true,
            data: results
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    saveContent,
    getContentById,
    getOrCreateByTmdbId,
    updateRating,
    searchContent
};