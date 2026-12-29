const Sequelize = require('sequelize');

const sequelize = new Sequelize('wt_lv10', process.env.DB_USER || 'root', process.env.DB_PASSWORD || '', {
    host: '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    dialect: 'mysql',
    pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
    }
});

module.exports = sequelize;
