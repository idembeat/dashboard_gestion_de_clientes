const DEBUG = true;

function log(...args) {
    if (DEBUG) console.log('[Dashboard]', ...args);
}

function logError(...args) {
    console.error('[Dashboard Error]', ...args);
}

let clients = [];
let clientToDelete = null;

async function loadClients() {
    const tbody = document.getElementById('clients-tbody');
    const noClients = document.getElementById('no-clients');
    
    log('Iniciando carga de clientes...');
    
    if (!tbody) {
        logError('No se encontró el tbody de clientes');
        return;
    }
    
    tbody.innerHTML = `
        <tr class="loading-row">
            <td colspan="6">Cargando clientes...</td>
        </tr>
    `;
    
    try {
        log('Haciendo fetch a', API_BASE + '/clients');
        const data = await getClients();
        log('Datos recibidos:', data.clients?.length, 'clientes');
        
        clients = data.clients || [];
        log('Clientes guardados en memoria:', clients.length);

        if (clients.length === 0) {
            tbody.innerHTML = '';
            if (noClients) noClients.hidden = false;
            log('No hay clientes para mostrar');
            return;
        }

        if (noClients) noClients.hidden = true;
        renderClients(clients);
        log('Clientes renderizados');
        
    } catch (error) {
        logError('Error cargando clientes:', error);
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; color: var(--danger-color);">
                    Error al cargar clientes: ${error.message}
                </td>
            </tr>
        `;
    }
}

function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

function escapeHtml(text) {
    if (text === null || text === undefined) return '';
    const div = document.createElement('div');
    div.textContent = String(text);
    return div.innerHTML;
}

function renderClients(clientsToRender) {
    const tbody = document.getElementById('clients-tbody');
    if (!tbody) {
        logError('No se encontró tbody para renderizar');
        return;
    }
    
    if (clientsToRender.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; color: var(--text-secondary);">
                    No se encontraron clientes
                </td>
            </tr>
        `;
        return;
    }
    
    const rows = clientsToRender.map(client => `
        <tr data-id="${client.id}">
            <td>${escapeHtml(client.name)}</td>
            <td>${escapeHtml(client.email)}</td>
            <td>${escapeHtml(client.phone) || '-'}</td>
            <td>${escapeHtml(client.company) || '-'}</td>
            <td>${formatDate(client.created_at)}</td>
            <td class="actions">
                <a href="/dashboard/add-client.html?id=${client.id}" class="btn btn-secondary btn-icon">Editar</a>
                <button type="button" class="btn btn-danger btn-icon btn-delete" data-id="${client.id}">Eliminar</button>
            </td>
        </tr>
    `).join('');
    
    tbody.innerHTML = rows;
    attachDeleteHandlers();
    log('Renderizados', clientsToRender.length, 'clientes');
}

function attachDeleteHandlers() {
    const deleteButtons = document.querySelectorAll('.btn-delete');
    log('Adjuntando handlers a', deleteButtons.length, 'botones de eliminar');
    
    deleteButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const clientId = parseInt(this.dataset.id, 10);
            log('Click en eliminar, ID:', clientId);
            showDeleteModal(clientId);
        });
    });
}

function showDeleteModal(clientId) {
    log('Mostrando modal para eliminar cliente ID:', clientId);
    clientToDelete = clientId;
    const modal = document.getElementById('delete-modal');
    if (modal) {
        modal.hidden = false;
        log('Modal mostrado');
    } else {
        logError('Modal no encontrado');
    }
}

function hideDeleteModal() {
    clientToDelete = null;
    const modal = document.getElementById('delete-modal');
    if (modal) {
        modal.hidden = true;
    }
}

async function deleteClient() {
    log('Iniciando eliminación, cliente ID:', clientToDelete);
    
    if (!clientToDelete) {
        logError('No hay cliente seleccionado para eliminar');
        return;
    }

    const confirmBtn = document.getElementById('confirm-delete');
    if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.textContent = 'Eliminando...';
    }

    try {
        await deleteClientAPI(clientToDelete);
        log('Cliente eliminado exitosamente');
        hideDeleteModal();
        loadClients();

    } catch (error) {
        logError('Error eliminando:', error);
        alert('Error al eliminar el cliente: ' + error.message);
    } finally {
        if (confirmBtn) {
            confirmBtn.disabled = false;
            confirmBtn.textContent = 'Eliminar';
        }
    }
}

async function deleteClientAPI(id) {
    return apiRequest(`/clients/${id}`, { method: 'DELETE' });
}

function filterClients(searchTerm) {
    if (!searchTerm) {
        renderClients(clients);
        return;
    }
    
    const term = searchTerm.toLowerCase();
    const filtered = clients.filter(client => 
        client.name.toLowerCase().includes(term) ||
        client.email.toLowerCase().includes(term) ||
        (client.company && client.company.toLowerCase().includes(term)) ||
        (client.phone && client.phone.includes(term))
    );
    renderClients(filtered);
}

function initClientsPage() {
    log('Inicializando página de clientes');
    
    if (!document.getElementById('clients-table')) {
        log('No es la página de clientes, saliendo');
        return;
    }

    loadClients();

    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => filterClients(e.target.value));
        log('Handler de búsqueda adjunto');
    }

    const cancelBtn = document.getElementById('cancel-delete');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', hideDeleteModal);
        log('Handler de cancelar eliminado');
    }

    const confirmBtn = document.getElementById('confirm-delete');
    if (confirmBtn) {
        confirmBtn.addEventListener('click', deleteClient);
        log('Handler de confirmar eliminado');
    }

    const modal = document.getElementById('delete-modal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                hideDeleteModal();
            }
        });
    }
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && !modal.hidden) {
            hideDeleteModal();
        }
    });
    
    log('Página de clientes inicializada');
}

log('Script clients.js cargado');
document.addEventListener('DOMContentLoaded', initClientsPage);
