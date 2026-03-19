const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config();

const CONFIG = {
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'dashboard_clientes'
};

const SEED_PATH = path.join(__dirname, 'seeds', 'sample_clients.sql');

async function runSeed() {
    console.log('[SEED] Insertando datos de prueba...\n');
    
    if (!fs.existsSync(SEED_PATH)) {
        console.error('[SEED] Error: sample_clients.sql no encontrado');
        process.exit(1);
    }
    
    let connection;
    
    try {
        console.log('[SEED] Conectando a MySQL...');
        connection = await mysql.createConnection(CONFIG);
        console.log('[SEED] Conexión establecida\n');
        
        const seed = fs.readFileSync(SEED_PATH, 'utf8');
        const statements = seed
            .split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0 && !s.startsWith('--'));
        
        for (const statement of statements) {
            try {
                await connection.query(statement);
            } catch (error) {
                if (error.code !== 'ER_DUP_ENTRY') {
                    console.error(`[SEED] ✗ Error: ${error.message}`);
                }
            }
        }
        
        const [rows] = await connection.query('SELECT COUNT(*) as count FROM clients');
        console.log(`[SEED] ✓ Total de clientes: ${rows[0].count}`);
        
    } catch (error) {
        console.error('[SEED] ✗ Error:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

runSeed();
