const express = require('express');
const router = express.Router();

// importar controller list
const {
    getUserLists,
    getListItems,
    createList,
    addToList,
    removeFromList,
    deleteList
} = require('../controllers/lists.controller');

// importar middleware de auth
const { verifyToken } = require('../middleware/auth');

// todas las rutas requieren de autenticación 
// ya que las listas lo tiene los usuario registrados
router.use(verifyToken);

//obtener todas las listas del usuario
router.get('/', getUserLists);

// obtener intems de una lista específica
router.get('/:listId/items', getListItems);

//crear una lista nueva
router.post('/', createList);

//añadir contenido a la lista
router.post('/items', addToList);

//eliminar contenido de la lista
router.delete('/:listId/items/:contentId', removeFromList);

//eliminar lista entera
router.delete('/:listId', deleteList);

module.exports = router;