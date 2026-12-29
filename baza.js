const mysql = require('mysql');

const baza = mysql.createPool({
    host: '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: 'wt_lv9',
    charset: 'utf8mb4'
});

module.exports = baza;
