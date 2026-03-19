const { query } = require('../config/database');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s\-()]{7,20}$/;

const VALIDATION_RULES = {
    name: { min: 2, max: 255, required: true },
    email: { min: 5, max: 255, required: true },
    phone: { min: 0, max: 50, required: false },
    company: { min: 0, max: 255, required: false },
    notes: { min: 0, max: 5000, required: false }
};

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
    return String(value).trim().replace(/\s+/g, ' ');
}

function validateEmail(email) {
    return EMAIL_REGEX.test(email);
}

function validatePhone(phone) {
    if (!phone) return true;
    return PHONE_REGEX.test(phone);
}

function validateField(value, rules, fieldName) {
    const sanitized = sanitizeString(value);
    
    if (rules.required && (!sanitized || sanitized.length === 0)) {
        throw new ValidationError(
            `El campo ${fieldName} es obligatorio`,
            fieldName
        );
    }
    
    if (sanitized) {
        if (sanitized.length < rules.min) {
            throw new ValidationError(
                `El campo ${fieldName} debe tener al menos ${rules.min} caracteres`,
                fieldName
            );
        }
        
        if (sanitized.length > rules.max) {
            throw new ValidationError(
                `El campo ${fieldName} no puede exceder ${rules.max} caracteres`,
                fieldName
            );
        }
    }
    
    return sanitized;
}

function validateClientData(data, isUpdate = false) {
    const errors = [];
    
    for (const [field, rules] of Object.entries(VALIDATION_RULES)) {
        try {
            data[field] = validateField(data[field], rules, field);
        } catch (error) {
            if (!isUpdate || rules.required) {
                errors.push({ field, message: error.message });
            }
        }
    }
    
    if (data.email && !validateEmail(data.email)) {
        errors.push({ field: 'email', message: 'El formato del email no es válido' });
    }
    
    if (data.phone && !validatePhone(data.phone)) {
        errors.push({ field: 'phone', message: 'El formato del teléfono no es válido' });
    }
    
    if (errors.length > 0) {
        const error = new ValidationError('Error de validación');
        error.details = errors;
        throw error;
    }
    
    return {
        name: data.name,
        email: data.email.toLowerCase(),
        phone: data.phone || null,
        company: data.company || null,
        notes: data.notes || null
    };
}

async function getAllClients(filters = {}) {
    let sql = `
        SELECT id, name, email, phone, company, notes, created_at, updated_at 
        FROM clients 
        WHERE 1=1
    `;
    
    const params = [];
    
    if (filters.search) {
        sql += ` AND (
            name LIKE ? OR 
            email LIKE ? OR 
            company LIKE ?
        )`;
        const searchTerm = `%${filters.search}%`;
        params.push(searchTerm, searchTerm, searchTerm);
    }
    
    sql += ' ORDER BY created_at DESC';
    
    if (filters.limit) {
        sql += ' LIMIT ?';
        params.push(parseInt(filters.limit, 10));
    }
    
    if (filters.offset) {
        sql += ' OFFSET ?';
        params.push(parseInt(filters.offset, 10));
    }
    
    return query(sql, params);
}

async function getClientById(id) {
    const sql = `
        SELECT id, name, email, phone, company, notes, created_at, updated_at 
        FROM clients 
        WHERE id = ?
    `;
    
    const results = await query(sql, [parseInt(id, 10)]);
    return results[0] || null;
}

async function getClientByEmail(email) {
    const sql = `
        SELECT id, name, email, phone, company, notes, created_at, updated_at 
        FROM clients 
        WHERE email = ?
    `;
    
    const results = await query(sql, [email.toLowerCase()]);
    return results[0] || null;
}

async function countClients(filters = {}) {
    let sql = 'SELECT COUNT(*) as total FROM clients WHERE 1=1';
    const params = [];
    
    if (filters.search) {
        sql += ` AND (
            name LIKE ? OR 
            email LIKE ? OR 
            company LIKE ?
        )`;
        const searchTerm = `%${filters.search}%`;
        params.push(searchTerm, searchTerm, searchTerm);
    }
    
    const results = await query(sql, params);
    return results[0].total;
}

async function createClient(data) {
    const validated = validateClientData(data);
    
    const existing = await getClientByEmail(validated.email);
    if (existing) {
        const error = new ValidationError('Ya existe un cliente con ese email');
        error.code = 'DUPLICATE_EMAIL';
        throw error;
    }
    
    const sql = `
        INSERT INTO clients (name, email, phone, company, notes) 
        VALUES (?, ?, ?, ?, ?)
    `;
    
    const result = await query(sql, [
        validated.name,
        validated.email,
        validated.phone,
        validated.company,
        validated.notes
    ]);
    
    return getClientById(result.insertId);
}

async function updateClient(id, data) {
    const validated = validateClientData(data, true);
    
    const existing = await getClientById(id);
    if (!existing) {
        const error = new Error('Cliente no encontrado');
        error.status = 404;
        throw error;
    }
    
    if (validated.email !== existing.email) {
        const emailExists = await getClientByEmail(validated.email);
        if (emailExists && emailExists.id !== id) {
            const error = new ValidationError('Ya existe un cliente con ese email');
            error.code = 'DUPLICATE_EMAIL';
            throw error;
        }
    }
    
    const sql = `
        UPDATE clients 
        SET name = ?, email = ?, phone = ?, company = ?, notes = ? 
        WHERE id = ?
    `;
    
    await query(sql, [
        validated.name,
        validated.email,
        validated.phone,
        validated.company,
        validated.notes,
        parseInt(id, 10)
    ]);
    
    return getClientById(id);
}

async function deleteClient(id) {
    const sql = 'DELETE FROM clients WHERE id = ?';
    const result = await query(sql, [parseInt(id, 10)]);
    return result.affectedRows > 0;
}

module.exports = {
    getAllClients,
    getClientById,
    getClientByEmail,
    countClients,
    createClient,
    updateClient,
    deleteClient,
    validateClientData,
    ValidationError
};
