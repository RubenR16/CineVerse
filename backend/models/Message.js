const moongose = require('mongoose');

//definir estructura de los mensajes
const messageSchema = new moongose.Schema({
    content_id: {
        type: Number,
        required: true,
        index: true
    },
    user_id: {
        type: Number,
        required: true
    },
    username: {
        type: String,
        required: true
    },
    avatar: {
        type: String,
        default: null
    },
    message: {
        type: String,
        required: true,
        maxlength: 1000
    },
    edited: {
        type: Boolean,
        default: false
    },
    edited_at: {
        type: Date,
        default: null
    }
}, {
    timestamps: true    
});

messageSchema.index({ content_id:1, createAt: -1 });

module.exports = moongose.model('Message', messageSchema);