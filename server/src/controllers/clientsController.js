const Client = require('../models/Client');

async function getAll(req, res, next) {
    try {
        const { search, limit, offset } = req.query;
        
        const filters = {
            search: search || null,
            limit: limit ? parseInt(limit, 10) : null,
            offset: offset ? parseInt(offset, 10) : null
        };
        
        const [clients, total] = await Promise.all([
            Client.getAllClients(filters),
            Client.countClients({ search: filters.search })
        ]);
        
        res.json({ 
            clients,
            total,
            limit: filters.limit,
            offset: filters.offset
        });
    } catch (error) {
        next(error);
    }
}

async function getById(req, res, next) {
    try {
        const { id } = req.params;
        const client = await Client.getClientById(id);
        
        if (!client) {
            return res.status(404).json({
                error: true,
                message: 'Cliente no encontrado'
            });
        }
        
        res.json({ client });
    } catch (error) {
        next(error);
    }
}

async function create(req, res, next) {
    try {
        const { name, email, phone, company, notes } = req.body;
        
        const clientData = { name, email, phone, company, notes };
        const client = await Client.createClient(clientData);
        
        res.status(201).json({ client });
    } catch (error) {
        if (error.code === 'DUPLICATE_EMAIL') {
            return res.status(409).json({
                error: true,
                message: error.message,
                field: 'email'
            });
        }
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                error: true,
                message: error.message,
                details: error.details || [{ field: error.field, message: error.message }]
            });
        }
        
        next(error);
    }
}

async function update(req, res, next) {
    try {
        const { id } = req.params;
        const { name, email, phone, company, notes } = req.body;
        
        const clientData = { name, email, phone, company, notes };
        const client = await Client.updateClient(id, clientData);
        
        res.json({ client });
    } catch (error) {
        if (error.code === 'DUPLICATE_EMAIL') {
            return res.status(409).json({
                error: true,
                message: error.message,
                field: 'email'
            });
        }
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                error: true,
                message: error.message,
                details: error.details || [{ field: error.field, message: error.message }]
            });
        }
        
        if (error.status === 404) {
            return res.status(404).json({
                error: true,
                message: error.message
            });
        }
        
        next(error);
    }
}

async function remove(req, res, next) {
    try {
        const { id } = req.params;
        
        const deleted = await Client.deleteClient(id);
        
        if (!deleted) {
            return res.status(404).json({
                error: true,
                message: 'Cliente no encontrado'
            });
        }
        
        res.status(204).send();
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    delete: remove
};
