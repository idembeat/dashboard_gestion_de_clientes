const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config();

const CONFIG = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
};

const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

async function runMigrations() {
    console.log('[MIGRATION] Iniciando migraciones...\n');
    
    if (!fs.existsSync(SCHEMA_PATH)) {
        console.error('[MIGRATION] Error: schema.sql no encontrado');
        process.exit(1);
    }
    
    let connection;
    
    try {
        console.log('[MIGRATION] Conectando a MySQL...');
        connection = await mysql.createConnection(CONFIG);
        console.log('[MIGRATION] Conexión establecida\n');
        
        const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
        
        const statements = schema
            .split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0 && !s.startsWith('--'));
        
        console.log(`[MIGRATION] Ejecutando ${statements.length} statements...\n`);
        
        for (let i = 0; i < statements.length; i++) {
            const statement = statements[i];
            const preview = statement.substring(0, 60).replace(/\s+/g, ' ');
            
            try {
                await connection.query(statement);
                console.log(`  [${i + 1}/${statements.length}] ✓ ${preview}...`);
            } catch (error) {
                if (error.code === 'ER_TABLE_EXISTS_ERROR' || error.code === 'ER_DB_CREATE_EXISTS') {
                    console.log(`  [${i + 1}/${statements.length}] ⊘ Ya existe, omitiendo`);
                } else {
                    console.error(`  [${i + 1}/${statements.length}] ✗ Error: ${error.message}`);
                    throw error;
                }
            }
        }
        
        console.log('\n[MIGRATION] ✓ Migraciones completadas exitosamente');
        
    } catch (error) {
        console.error('\n[MIGRATION] ✗ Error en migración:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
            console.log('[MIGRATION] Conexión cerrada');
        }
    }
}

async function rollbackDatabase() {
    console.log('[ROLLBACK] Eliminando base de datos...\n');
    
    let connection;
    
    try {
        connection = await mysql.createConnection(CONFIG);
        
        await connection.query('DROP DATABASE IF EXISTS dashboard_clientes');
        console.log('[ROLLBACK] ✓ Base de datos eliminada');
        
    } catch (error) {
        console.error('[ROLLBACK] ✗ Error:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

const command = process.argv[2];

if (command === 'rollback') {
    rollbackDatabase();
} else {
    runMigrations();
}
