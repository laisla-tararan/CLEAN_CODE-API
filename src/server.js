const app = require('./app');
const pool = require('./config/database');

const PORT = 3000;

pool.getConnection((err, connection) => {
    if (err) {
        console.error('Erro ao conectar com o banco de dados:', err)
        process.exit(1) //encerra o programa caso a conexão falhe.
    }
    connection.release(); //libera para o pool após testar a conexão.

});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`)
});
