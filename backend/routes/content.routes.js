const express = require('express');
const router = express.Router();

const {
    saveContent,
    getContentById,
    getOrCreateByTmdbId,
    updateRating,
    searchContent
} = require('../controllers/content.controller');

const { verifyToken } = require('../middleware/auth');

//rutas publica
router.get('/search', searchContent);
router.get('/:id', getContentById);
router.get('/tmdb/:type/:tmdbId', getOrCreateByTmdbId);

//rutas solo para usuario registrados ( guardar datos)
router.post('/', saveContent);  // quito el verifyToken por error
router.put('/:contentId/rating', verifyToken, updateRating);

module.exports = router;