const mysql = require('mysql2') //criando uma conexão com o banco de dados.

require('dotenv').config() //criando uma conexão com as infos do arquivo .env. 

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
})

module.exports = pool;