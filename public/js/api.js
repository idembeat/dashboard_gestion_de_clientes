const API_BASE = '/api';

async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    
    const config = {
        method: options.method || 'GET',
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        }
    };

    if (options.body) {
        config.body = JSON.stringify(options.body);
    }

    const response = await fetch(url, config);

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Error desconocido' }));
        throw new Error(errorData.message || `HTTP ${response.status}`);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

async function getClients() {
    return apiRequest('/clients');
}

async function getClient(id) {
    return apiRequest(`/clients/${id}`);
}

async function createClient(data) {
    return apiRequest('/clients', { method: 'POST', body: data });
}

async function updateClient(id, data) {
    return apiRequest(`/clients/${id}`, { method: 'PUT', body: data });
}

async function deleteClient(id) {
    return apiRequest(`/clients/${id}`, { method: 'DELETE' });
}

async function sendContact(data) {
    return apiRequest('/contact', { method: 'POST', body: data });
}
