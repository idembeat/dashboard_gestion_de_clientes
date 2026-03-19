const { query } = require('../config/database');

class ValidationError extends Error {
    constructor(message, field) {
        super(message);
        this.name = 'ValidationError';
        this.field = field;
        this.status = 400;
    }
}

function sanitizeString(value) {
    if (value === null || value === undefined) return null;
    return String(value).trim();
}

function validateEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

function validateMessageData(data) {
    const errors = [];
    
    const name = sanitizeString(data.name);
    if (!name || name.length < 2) {
        errors.push({ field: 'name', message: 'El nombre debe tener al menos 2 caracteres' });
    } else if (name.length > 255) {
        errors.push({ field: 'name', message: 'El nombre no puede exceder 255 caracteres' });
    }
    
    const email = sanitizeString(data.email);
    if (!email) {
        errors.push({ field: 'email', message: 'El email es obligatorio' });
    } else if (!validateEmail(email)) {
        errors.push({ field: 'email', message: 'El formato del email no es válido' });
    }
    
    const message = sanitizeString(data.message);
    if (!message) {
        errors.push({ field: 'message', message: 'El mensaje es obligatorio' });
    } else if (message.length < 10) {
        errors.push({ field: 'message', message: 'El mensaje debe tener al menos 10 caracteres' });
    } else if (message.length > 2000) {
        errors.push({ field: 'message', message: 'El mensaje no puede exceder 2000 caracteres' });
    }
    
    if (errors.length > 0) {
        const error = new ValidationError('Error de validación');
        error.details = errors;
        throw error;
    }
    
    return {
        name,
        email: email.toLowerCase(),
        message
    };
}

async function createMessage(data) {
    const validated = validateMessageData(data);
    
    const sql = `
        INSERT INTO contact_messages (name, email, message) 
        VALUES (?, ?, ?)
    `;
    
    const result = await query(sql, [
        validated.name,
        validated.email,
        validated.message
    ]);
    
    return {
        id: result.insertId,
        ...validated,
        created_at: new Date()
    };
}

async function getMessages(filters = {}) {
    let sql = `
        SELECT id, name, email, message, created_at 
        FROM contact_messages 
        WHERE 1=1
    `;
    
    const params = [];
    
    if (filters.email) {
        sql += ' AND email = ?';
        params.push(filters.email);
    }
    
    sql += ' ORDER BY created_at DESC';
    
    if (filters.limit) {
        sql += ' LIMIT ?';
        params.push(parseInt(filters.limit, 10));
    }
    
    return query(sql, params);
}

async function countMessages() {
    const sql = 'SELECT COUNT(*) as total FROM contact_messages';
    const results = await query(sql);
    return results[0].total;
}

module.exports = {
    createMessage,
    getMessages,
    countMessages,
    validateMessageData
};
