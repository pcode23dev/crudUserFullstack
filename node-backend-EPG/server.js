const {Client} = require('pg');
const express = require('express');
const cors = require('cors');
const multer = require("multer");
const path = require("path");


const conection = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'db_user',
    password: 'root',
    port: 5432,
});

// Configuração de destino e nome único
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/avatars"); // pasta dedicada
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

const app = express();

app.use("/uploads", express.static("uploads")); 
app.use(cors());
app.use(express.json());    



// ----------- Rotas para CRUD de usuários -----------


app.get('/users', (req, res) => {
    const query = 'SELECT * FROM tb_user;';
    conection.query(query)
        .then((result) => {
            if (result.rows.length === 0) {
                res.status(404).json({ error: 'Nenhum usuário encontrado', details: 'A tabela de usuários está vazia' });
            } else {
                console.log('Usuários encontrados:', result.rows);
                res.status(200).json(result.rows);
            }
        })
        .catch((err) => {
            console.error('Erro ao buscar usuários', err.message);
            res.status(500).json({ error: 'Erro ao buscar usuários', details: err.message });
        });
});

app.get('/user/:id', (req, res) => {
    const { id } = req.params;
    const query = 'SELECT * FROM tb_user where id = $1;';
    conection.query(query, [id])
        .then((result) => {
            if (result.rows.length === 0) {
                res.status(404).json({ error: 'Nenhum usuário encontrado' , details: `Nenhum usuário encontrado com id '${id}'` });
            } else {
                console.log('Usuário encontrado:', result.rows[0]);
                res.status(200).json(result.rows[0]);
            }
        })
        .catch((err) => {
            console.error('Erro ao buscar usuário', err.message);
            res.status(500).json({ error: 'Erro ao buscar usuário', details: err.message });
        });
});


app.get('/users/search', (req, res) => {
    const { nome } = req.query;
    const query = 'SELECT * FROM tb_user where nome ILIKE $1;';
    conection.query(query, [`%${nome}%`])
        .then((result) => {
            if (result.rows.length === 0) {
                res.status(404).json({ error: 'Nenhum usuário encontrado', details: `Nenhum usuário encontrado com nome contendo '${nome}'` });
            } else {
                console.log('Usuários encontrados:', result.rows);
                res.status(200).json(result.rows);
            }
        })
        .catch((err) => {
            console.error('Erro ao buscar usuário', err.message);
            res.status(500).json({ error: 'Erro ao buscar usuário', details: err.message });
        });
});


// Rota de criação de usuário com upload
app.post("/user", upload.single("avatar"), async (req, res) => {
  const { nome, email, telefone } = req.body;
  const imagem = req.file ? req.file.filename : "default.png";

  const query =
    "INSERT INTO tb_user (nome, email, telefone, imagem) VALUES ($1, $2, $3, $4) RETURNING *;";
  const values = [nome, email, telefone, imagem];

  try {
    const result = await conection.query(query, values);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Erro ao criar usuário:", err.message);

    if (err.code === "23505") {
      // erro de email duplicado
      return res.status(400).json({
        campo: "email",
        error: "Email duplicado",
        details: "Este email já está cadastrado.",
      });
    }

    res.status(500).json({
      error: "Erro interno ao criar usuário",
      details: err.message,
    });
  }
});


app.put('/user/:id', upload.single('avatar'), (req, res) => {
    const { id } = req.params;
    const { nome, email, telefone } = req.body;
    
    console.log("Body recebido:", req.body);
    console.log("Arquivo recebido:", req.file);
    
    let query = 'UPDATE tb_user SET nome = $1, email = $2, telefone = $3';
    let values = [nome, email, telefone];
    let paramIndex = 4;
    
    // Se tiver novo avatar, atualiza também
    if (req.file) {
        query += `, imagem = $${paramIndex}`;
        values.push(req.file.filename);
        paramIndex++;
    }
    
    query += ` WHERE id = $${paramIndex} RETURNING *;`;
    values.push(id);

    conection.query(query, values)
        .then((result) => {
            if (result.rows.length === 0) {
                res.status(404).json({ error: 'Nenhum usuário encontrado para atualizar' });
            } else {
                console.log('Usuário atualizado:', result.rows[0]);
                res.status(200).json(result.rows[0]);
            }
        })
        .catch((err) => {
            console.error('Erro ao atualizar usuário:', err.message);
            res.status(500).json({ error: 'Erro ao atualizar usuário' });
        });
});

app.delete('/user/:id', (req, res) => {
    const { id } = req.params;
    const query = 'delete from tb_user where id = $1 RETURNING *;';
    conection.query(query, [id]).then((result) => {
        if (result.rows.length === 0) {
            res.status(404).json({ error: 'Nenhum usuário encontrado para deletar' });
        } else {
            console.log('Usuário deletado:', result.rows[0]);
            res.status(200).json(result.rows[0]);       
        }
    }).catch((err) => {
        console.error('Erro ao deletar usuário:', err.message);
        res.status(500).json({ error: 'Erro ao deletar usuário' });
    });
});


// fim rotas CRUD de usuários



conection.connect().then(()=>{
    console.log('Conectado ao banco de dados'); 
}).catch((err)=>{
    console.error('Erro ao conectar ao banco de dados', err.message);
});


const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});