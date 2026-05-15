const express = require('express');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
const app = express();

app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, '../Frontend')));

const SEGREDO = 'minha_chave_super_secreta_123';
const usuarioCadastrado = { 
    id: 1, 
    username: 'Atividade-JWT',
    password: '081' };

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    if (username === usuarioCadastrado.username && password === usuarioCadastrado.password) {
        const token = jwt.sign({ userId: usuarioCadastrado.id, username }, SEGREDO, { expiresIn: '1h' });
        return res.json({ auth: true, token });
    }
    return res.status(401).json({ auth: false, message: 'Usuário ou senha incorretos' });
});

function verificarToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Token ausente' });
    }

    jwt.verify(token, SEGREDO, (err, decoded) => {
        if (err) {
            return res.status(403).json({ message: 'Token inválido' });
        }
        req.user = decoded;
        next();
    });
}

app.get('/validar', verificarToken, (req, res) => {
    res.json({ valid: true, user: req.user });
});

app.listen(3000, () => console.log('Servidor rodando em http://localhost:3000 🚀'));