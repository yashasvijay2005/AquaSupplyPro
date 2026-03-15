// AquaSupply Pro - User Model
const { pool } = require('../config/db');

const User = {
    /** Find user by username */
    async findByUsername(username) {
        const [rows] = await pool.execute(
            'SELECT * FROM users WHERE username = ?',
            [username]
        );
        return rows[0] || null;
    },

    /** Find user by ID */
    async findById(id) {
        const [rows] = await pool.execute(
            'SELECT id, username, role, created_at FROM users WHERE id = ?',
            [id]
        );
        return rows[0] || null;
    },

    /** Create a new user */
    async create({ username, password_hash, role = 'admin' }) {
        const [result] = await pool.execute(
            'INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)',
            [username, password_hash, role]
        );
        return { id: result.insertId, username, role };
    },
};

module.exports = User;
