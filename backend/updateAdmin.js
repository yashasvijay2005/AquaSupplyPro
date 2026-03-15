const bcrypt = require('bcryptjs');
const { pool } = require('./config/db');

async function updatePassword() {
    try {
        const hash = bcrypt.hashSync('admin123', 10);
        await pool.query('UPDATE users SET username = "admin", password_hash = ? WHERE role = "admin"', [hash]);
        console.log('Password updated successfully! Hash:', hash);
        process.exit(0);
    } catch (err) {
        console.error('Error updating password:', err);
        process.exit(1);
    }
}
updatePassword();
