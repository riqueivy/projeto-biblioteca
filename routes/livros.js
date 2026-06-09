const express = require('express');
const router = express.Router();
const db = require('../data/db');

/**
* @swagger
* /livros:
*   get:
*       summary: Lista todos os livros
*       parameters:
*           - in: query
*           name: genero
*           schema:
*               type: string
*           description: Filtrar livros por gênero
*       responses:
*           200:
*               description: Lista de livros retornada com sucesso
*/
router.get('/', (req, res) => {
    const { genero } = req.query;
    if (genero) {
        const livrosFiltrados = db.livros.filter(l => l.genero.toLowerCase() === genero.toLowerCase());
        return res.json(livrosFiltrados);
    }
    res.json(db.livros);
});

/**
* @swagger
* /livros/{id}:
*   get:
*       summary: Obtém um livro pelo ID
*       parameters:
*           - in: path
*           name: id
*           required: true
*       schema:
*           type: integer
*       responses:
*           200:
*               description: Livro retornado com sucesso
*           404:
*               description: Livro não encontrado
*/
router.get('/:id', (req, res) => {
    const { id } = req.params;
    const livro = db.livros.find(book => book.id === parseInt(id));
    if (!livro) {
        return res.status(404).json({ mensagem: "Livro não encontrado" });
    }
    res.json(livro);
});

/**
* @swagger
* /livros:
*   post:
*       summary: Cadastra um novo livro
*       responses:
*           201:
*               description: Livro cadastrado com sucesso
*           400:
*               description: Campos obrigatórios ausentes
*/
router.post('/', (req, res) => {
    const { titulo, autor, genero } = req.body;
    if (!titulo || !autor || !genero) {
        return res.status(400).json({ mensagem: "Os campos titulo, autor e genero são obrigatórios." });
    }
    const novoLivro = { 
        id: Date.now(), 
        titulo, 
        autor, 
        genero, 
        disponivel: true 
    };
    db.livros.push(novoLivro);
    res.status(201).json(novoLivro);
});

/**
* @swagger
* /livros/{id}:
*   put:
*       summary: Atualiza os dados de um livro
*       parameters:
*           - in: path
*           name: id
*           required: true
*           schema:
*               type: integer
*       responses:
*           200:
*               description: Livro atualizado com sucesso
*           404:
*               description: Livro não encontrado
*/
router.put('/:id', (req, res) => {
    const { id } = req.params;
    const { titulo, autor, genero } = req.body;
    const livro = db.livros.find(book => book.id === parseInt(id));
    if (!livro) {
        return res.status(404).json({ mensagem: "Livro não encontrado" });
    }
    if (!titulo || !autor || !genero) {
        return res.status(400).json({ mensagem: "Os campos titulo, autor e genero são obrigatórios." });
    }
    livro.titulo = titulo;
    livro.autor = autor;
    livro.genero = genero;
    res.json(livro);
});

/**
* @swagger
* /livros/{id}:
*   delete:
*       summary: Remove um livro do acervo
*       parameters:
*           - in: path
*           name: id
*           required: true
*           schema:
*               type: integer
*       responses:
*           200:
*               description: Livro removido com sucesso
*           404:
*               description: Livro não encontrado
*/
router.delete('/:id', (req, res) => {
    const { id } = req.params;
    const livroIndex = db.livros.findIndex(book => book.id === parseInt(id));
    if (livroIndex === -1) {
        return res.status(404).json({ mensagem: "Livro não encontrado" });
    }
    db.livros.splice(livroIndex, 1);
    res.json({ mensagem: "Livro deletado!" });
});

module.exports = router;