const pool = require('./config/database');
const express = require('express');

const app = express() //cria a aplicação web.
app.use(express.json()) //permite que o servidor interprete as requisições JSON.

const queryAsync = (sql, values = []) => {
    return new Promise((resolve, reject) => {
        pool.query(sql, values, (err, results) => {
            if (err) reject(err)
            else resolve(results)
        })
    })
};

app.get('/', (req, res) => {
    res.send('API CINEMA')
})

function ValidarId(id, res) {
    if(!id || isNaN(id)){
        res.status(404).json({
            sucesso: false,
            messege: 'ID inválido.'
        })
        return false;
    } return true;
}

function EncontrarFilme(filme, res){
    if(filme.length ===  0) {
        res.status(404).json({
            sucesso: false,
            message: 'Filme não foi encontrado.'
        }) 
        return false;
    } return true;
}

function ErroAoListarFilme(erro, res){
    console.error('Erro ao listar filme:', erro)
    res.status(500).json
    ({
        sucesso: false,
        mensagem: 'Erro ao listar filme',
        erro: erro.message
        })
}

function ValidarAtributos(body, res) {
    const {titulo, genero, duracao} = body
    if(!titulo|| !genero || !duracao){
        res.status(404).json({
            sucesso: false,
            message: 'Os atributos são obrigatórios.'
        })  
    }
    if(typeof duracao !== 'number' || duracao <= 0){
        res.status(404).json({
            sucesso: false,
            message: 'Duração deve ser um número e positivo.'
        })
    } return null
}

function ValidarDadosAtualizados(dados, res){
    if(Object.keys(dados).length === 0){
        res.status(404).json({
            sucesso: false,
            message: 'Nenhum dado foi fornecido.'
        })  
        return false
    }
    return true
}

app.get('/filmes', async (req, res) => {
    try {
        const listaFilmes = await queryAsync('SELECT * FROM filme')
        res.status(200).json({
            sucesso: true,
            dados: listaFilmes,
            total: listaFilmes.length
        })

    } catch (erro) {
        console.error('Erro ao listar filmes:', erro)
        res.status(500).json({
            sucesso: false,
            message: 'Erro ao listar filmes',
            erro: erro.message
        })
    }
})

app.get('/filmes/:id', async (req, res) => {
    try {
        const {id} = req.params

        if(!ValidarId(id, res)) return

        const filme = await queryAsync('SELECT * FROM filme WHERE id  = ?', [req.params.id])

        if(!EncontrarFilme(filme, res)) return

        res.status(200).json({
            sucesso: true,
            dados: filme[0],
        })
    } catch (erro) {
        ErroAoListarFilme(erro, res)
    }
})

app.post('/filmes', async (req, res) => {
    try {
        const erro = ValidarAtributos(req.body)
        if (erro) {
            return res.status(400).json({
                sucesso: false,
                mensagem: erro
            })
        }

        await queryAsync('INSERT INTO filme SET ?', [req.body])

        res.status(201).json({
            sucesso: true,
            message: 'Filme cadastrado.'
        })
    } catch (erro) {
        console.error('Erro ao cadastrar filme', erro)
        res.status(500).json({
            sucesso: false,
            message: 'Erro ao cadastrar filme.'
        })
    }
})

app.put('/filmes/:id', async (req, res) => {
    try {
        const {id} = req.params
        const dados = req.body

        if(!ValidarId(id, res)) return

        const filme = await queryAsync('SELECT * FROM filme WHERE id = ?', [id])
        if(!EncontrarFilme(filme, res)) return

        if(!ValidarDadosAtualizados(dados, res)) return

        await queryAsync('UPDATE filme SET ? WHERE id = ?', [dados, id])

        res.status(200).json({
            sucesso: true,
            message: "Filme atualizado."
        })
    } catch (erro) {
        console.error('Erro ao atualizar filme', erro)
        res.status(500).json({
            sucesso: false,
            message: 'Erro ao atualizar filme.'
        })
    }
})

app.delete('/filmes/:id', async (req, res) => {
    try {
        const {id} = req.params
        if(!ValidarId(id, res)) return

        const filme = await queryAsync('SELECT * FROM filme WHERE id = ?', [id])
        if(!EncontrarFilme(filme, res)) return

        await queryAsync('DELETE FROM filme WHERE id = ?', [id])

        res.status(200).json({
            sucesso: true, 
            message: 'Filme deletado.'
        })
    } catch (erro) {
        console.error('Erro ao deletar filme', erro)
        res.status(500).json({
            sucesso: false,
            message: 'Erro ao deletar filme.'
        })
    }
})
module.exports = app