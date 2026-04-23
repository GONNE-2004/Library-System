const { pool } = require('../config/db');

async function findByEmail(email) {
  const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0];
}

async function createUser(name, email, password, role = 'user') {
  const [result] = await pool.execute(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
    [name, email, password, role]
  );

  return result.insertId;
}

async function getAllUsers() {
  const [rows] = await pool.execute(
    'SELECT id, name, email, role FROM users ORDER BY id DESC'
  );
  return rows;
}

module.exports = {
  findByEmail,
  createUser,
  getAllUsers,
};
