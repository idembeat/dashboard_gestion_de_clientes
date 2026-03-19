const ContactMessage = require('../models/ContactMessage');

async function send(req, res, next) {
    try {
        const { name, email, message } = req.body;
        
        const messageData = { name, email, message };
        const result = await ContactMessage.createMessage(messageData);
        
        res.status(201).json({
            success: true,
            message: 'Mensaje enviado correctamente',
            data: {
                id: result.id,
                created_at: result.created_at
            }
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                error: true,
                message: error.message,
                details: error.details
            });
        }
        
        next(error);
    }
}

async function list(req, res, next) {
    try {
        const { email, limit } = req.query;
        
        const filters = {
            email: email || null,
            limit: limit ? parseInt(limit, 10) : 50
        };
        
        const [messages, total] = await Promise.all([
            ContactMessage.getMessages(filters),
            ContactMessage.countMessages()
        ]);
        
        res.json({ messages, total });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    send,
    list
};
