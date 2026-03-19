const mysql = require('mysql2/promise');

const REQUIRED_ENV_VARS = ['DB_HOST', 'DB_PORT', 'DB_USER', 'DB_NAME'];

function validateEnvironment() {
    const missing = REQUIRED_ENV_VARS.filter(varName => !process.env[varName]);
    
    if (missing.length > 0) {
        throw new Error(
            `Variables de entorno requeridas faltantes: ${missing.join(', ')}\n` +
            'Por favor, verifica tu archivo .env'
        );
    }
}

function createPoolConfig() {
    const isProduction = process.env.NODE_ENV === 'production';
    
    return {
        host: process.env.DB_HOST,
        port: parseInt(process.env.DB_PORT, 10),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME,
        
        waitForConnections: true,
        connectionLimit: isProduction ? 20 : 5,
        queueLimit: 0,
        
        enableKeepAlive: true,
        keepAliveInitialDelay: 0,
        
        timezone: '+00:00',
        dateStrings: false,
        
        charset: 'utf8mb4_unicode_ci'
    };
}

let pool = null;

function getPool() {
    if (!pool) {
        validateEnvironment();
        pool = mysql.createPool(createPoolConfig());
    }
    return pool;
}

async function testConnection() {
    try {
        const connection = await getPool().getConnection();
        await connection.ping();
        connection.release();
        console.log('[DB] Conexión a MySQL establecida correctamente');
        return true;
    } catch (error) {
        console.error('[DB] Error conectando a MySQL:', error.message);
        return false;
    }
}

async function query(sql, params = []) {
    const poolInstance = getPool();
    
    if (!Array.isArray(params)) {
        params = [params];
    }
    
    try {
        const [results] = await poolInstance.execute(sql, params);
        return results;
    } catch (error) {
        console.error('[DB] Error en consulta:', {
            sql: sql.substring(0, 100),
            error: error.message
        });
        throw error;
    }
}

async function transaction(callback) {
    const connection = await getPool().getConnection();
    
    try {
        await connection.beginTransaction();
        const result = await callback(connection);
        await connection.commit();
        return result;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

async function closePool() {
    if (pool) {
        await pool.end();
        pool = null;
        console.log('[DB] Pool de conexiones cerrado');
    }
}

process.on('SIGINT', async () => {
    await closePool();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    await closePool();
    process.exit(0);
});

module.exports = {
    getPool,
    query,
    transaction,
    testConnection,
    closePool
};
