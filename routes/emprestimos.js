const express = require('express');
const router = express.Router();
const db = require('../data/db');

/**
* @swagger
* /emprestimos:
*   post:
*       summary: Registra um novo empréstimo
*   responses:
*       201:
*           description: Empréstimo registrado com sucesso
*       400:
*           description: Livro indisponível ou dados inválidos
*       404:
*           description: Livro não encontrado
*/
router.post('/', (req, res) => {
    const { livroId, nomeAluno } = req.body;
    if (!livroId || !nomeAluno) {
        return res.status(400).json({ mensagem: "Os campos livroId e nomeAluno são obrigatórios." });
    }
    const livro = db.livros.find(book => book.id === parseInt(livroId));
    if (!livro) {
        return res.status(404).json({ mensagem: "Livro não encontrado." });
    }
    if (!livro.disponivel) {
        return res.status(400).json({ mensagem: "Este livro já está emprestado." });
    }
    const novoEmprestimo = {
        id: Date.now(),
        livroId: livro.id,
        nomeAluno,
        dataEmprestimo: new Date(),
        devolvido: false
    };
    livro.disponivel = false;
    db.emprestimos.push(novoEmprestimo);
    res.status(201).json(novoEmprestimo);
});

/**
* @swagger
* /emprestimos:
*   get:
*       summary: Lista todos os empréstimos ativos
*       responses:
*           200:
*               description: Lista de empréstimos ativos retornada com sucesso
*/

router.get('/', (req, res) => {
    const ativos = db.emprestimos.filter(e => e.devolvido === false);
    res.json(ativos);
});

/**
* @swagger
* /emprestimos/{id}/devolver:
*   patch:
*       summary: Marca um empréstimo como devolvido
*       parameters:
*           - in: path
*           name: id
*           required: true
*           schema:
*               type: integer
*       responses:
*           200:
*               description: Livro devolvido com sucesso
*           404:
*               description: Empréstimo não encontrado
*/
router.patch('/:id/devolver', (req, res) => {
    const emprestimo = db.emprestimos.find(explore => explore.id === parseInt(req.params.id));
    if (!emprestimo) {
        return res.status(404).json({ mensagem: "Empréstimo não encontrado." });
    }
    if (emprestimo.devolvido) {
        return res.status(400).json({ mensagem: "Este empréstimo já foi devolvido." });
    }
    emprestimo.devolvido = true;
    const livro = db.livros.find(book => book.id === emprestimo.livroId);
    if (livro) {
        livro.disponivel = true;
    }
    res.json({ mensagem: "Livro devolvido com sucesso!", emprestimo });
});

module.exports = router;