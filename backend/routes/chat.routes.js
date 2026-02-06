const express = require('express');
const router = express.Router();

const {
    getMessages,
    createMessage,
    updateMessage,
    deleteMessage
} = require('../controllers/chat.controller');

const { verifyToken } = require('../middleware/auth');

//rutas publicas

router.get('/:contentId', getMessages);

//rutas solo para usuarios logueados

router.post('/',verifyToken, createMessage);
router.put('/:messageId', verifyToken, updateMessage);
router.delete('/:messageId', verifyToken, deleteMessage);

module.exports = router;