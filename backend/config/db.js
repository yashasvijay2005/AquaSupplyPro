// AquaSupply Pro - MySQL Database Connection Pool
const mysql = require('mysql2/promise');
const config = require('./config');

// Create connection pool for better performance
const pool = mysql.createPool({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    database: config.db.database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
});

// Test connection on startup
async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('✅ MySQL Database connected successfully');
        connection.release();
    } catch (error) {
        console.error('❌ MySQL Database connection failed:', error.message);
        process.exit(1);
    }
}

module.exports = { pool, testConnection };
