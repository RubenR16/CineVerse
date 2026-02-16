const { pool } = require('../config/mysql');

const getUserLists = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const [lists] = await pool.query(
            `SELECT l.id, l.name, l.is_default, l.created_at, COUNT(li.id) as items_count 
            FROM lists l 
            LEFT JOIN list_items li on l.id = li.list_id 
            WHERE l.user_id = ? 
            GROUP BY l.id ORDER BY l.is_default DESC, l.created_at ASC`,
            [userId]
        );

        res.json({
            success: true,
            data: lists
        });

    } catch (error) {
        next(error);
    }
};

const getListItems = async (req, res, next) => {
    try {
        const { listId } = req.params;
        const userId = req.user.id;

        const [lists] = await pool.query(
            'SELECT id from lists WHERE id = ? AND user_id = ?',
            [listId, userId]
        );

        if (lists.length === 0) {
            return res.status(404).json({
                success:false,
                message: 'Lista no encontrada'
            });
        }

        const [items] = await pool.query(
            `SELECT li.id, li. content_id, li.added_at, 
                    c.title, c.type, c.poster_url, c.year, c.rating
            FROM list_items li
            JOIN content c ON li.content_id = c.id 
            WHERE li.list_id = ?
            ORDER BY li.added_at DESC`, [listId]
        );

        res.json({
            success: true,
            data: items
        });

    } catch (error) {
        next(error);
    }
};

const createList = async (req, res, next) => {
    try {
        const { name } = req.body;
        const userId = req.user.id;

        if (!name || name.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'El nombre de la lista es obligatorio'
            });
        }

        const [result] = await pool.query(
            'INSERT INTO lists (user_id, name, is_default) VALUES (?, ?, false)',
            [userId, name.trim()]
        );

        res.status(201).json({
            success: true,
            message: 'Lista creada correctamente',
            data: {
                id: result.insertId,
                name: name.trim(),
                is_default: false
            }
        });

    } catch (error) {
        next(error);
    }
};

const addToList = async (req, res, next) => {
    try {
        const { listId, contentId } = req.body;
        const userId = req.user.id;

        const [lists] = await pool.query(
            'SELECT id FROM lists WHERE id = ? AND user_id = ?',
            [listId, userId]
        );

        if (lists.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Lista no encontrada'
            });
        }

        const [content] = await pool.query(
            'SELECT id FROM content WHERE id = ?',
            [contentId]
        );

        if (content.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Contenido no encontrado'
            });
    }

    try {
        await pool.query(
                'INSERT INTO list_items (list_id, content_id) VALUES (?, ?)',
                [listId, contentId]
            );

        res.status(201).json({
                success: true,
                message: 'Contenido añadido a la lista'
            });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'El contenido ya está en la lista'
            });
        }
        throw err;
    }
    } catch (error) {
        next(error);
    }
};

const removeFromList = async (req, res, next) => {
    try {
        const { listId, contentId } = req.params;
        const userId = req.user.id;

        // 1. Verificar que la lista pertenece al usuario
        const [lists] = await pool.query(
            'SELECT id FROM lists WHERE id = ? AND user_id = ?',
            [listId, userId]
        );

        if (lists.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Lista no encontrada'
            });
        }

        // 2. Eliminar el item
        const [result] = await pool.query(
            'DELETE FROM list_items WHERE list_id = ? AND content_id = ?',
            [listId, contentId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'El contenido no está en esta lista'
            });
        }

        res.json({
            success: true,
            message: 'Contenido eliminado de la lista'
        });

    } catch (error) {
        next(error);
    }
};

const deleteList = async (req, res, next) => {
    try {
        const { listId } = req.params;
        const userId = req.user.id;

        // 1. Verificar que existe y pertenece al usuario
        const [lists] = await pool.query(
            'SELECT id, is_default FROM lists WHERE id = ? AND user_id = ?',
            [listId, userId]
        );

        if (lists.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Lista no encontrada'
            });
        }

        // 2. No permitir eliminar las listas por defecto
        if (lists[0].is_default) {
            return res.status(403).json({
                success: false,
                message: 'No se pueden eliminar las listas por defecto'
            });
        }

        // 3. Eliminar la lista (los items se eliminan automáticamente por CASCADE)
        await pool.query('DELETE FROM lists WHERE id = ?', [listId]);

        res.json({
            success: true,
            message: 'Lista eliminada correctamente'
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getUserLists,
    getListItems,
    createList,
    addToList,
    removeFromList,
    deleteList
};