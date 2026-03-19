const DEBUG = true;

function log(...args) {
    if (DEBUG) console.log('[Dashboard]', ...args);
}

function logError(...args) {
    console.error('[Dashboard Error]', ...args);
}

async function loadStats() {
    log('Cargando estadísticas...');
    
    try {
        const data = await getClients();
        const clients = data.clients || [];
        
        log('Clientes recibidos:', clients.length);
        
        const statClients = document.getElementById('stat-clients');
        const statRecent = document.getElementById('stat-recent');

        if (statClients) {
            statClients.textContent = clients.length;
            log('Stats total actualizado:', clients.length);
        }

        if (statRecent) {
            const thisMonth = new Date().getMonth();
            const thisYear = new Date().getFullYear();
            const recentClients = clients.filter(client => {
                const created = new Date(client.created_at);
                return created.getMonth() === thisMonth && created.getFullYear() === thisYear;
            });
            statRecent.textContent = recentClients.length;
            log('Stats mes actual:', recentClients.length);
        }
    } catch (error) {
        logError('Error cargando stats:', error);
        
        const statClients = document.getElementById('stat-clients');
        const statRecent = document.getElementById('stat-recent');
        
        if (statClients) statClients.textContent = '?';
        if (statRecent) statRecent.textContent = '?';
    }
}

function initDashboard() {
    log('Inicializando dashboard');
    
    if (document.getElementById('stat-clients')) {
        log('Es la página del dashboard');
        loadStats();
    } else {
        log('No es la página del dashboard');
    }
}

log('Script app.js cargado');
document.addEventListener('DOMContentLoaded', initDashboard);
