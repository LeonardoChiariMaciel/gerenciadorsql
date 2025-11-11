import express from 'express'
import cors from 'cors'
import pkg from 'pg'
const { Pool } = pkg;

const app = express();
const port = 3000;

app.use(express.json());
app.use(express.static('public'));
app.use(cors());

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'tarefas',
    password: 'leo123sql',
    port: 5432,
});

// async function inserirTarefas() {
//     try {
//         const query = `
//         INSERT INTO tarefas (titulo, descricao, status, prioridade, criacao, data_conclusao, ativo)
//         VALUES
//             ('tarefa1', 'integrar BD', 'pendente', 'alta', NOW(), NULL, ARRAY[true]),
//             ('estudar angular', 'aprender o framework', 'pendente', 'média', NOW(), NULL, ARRAY[true]);
//         `
//         await pool.query(query)
//         console.log('tarefas inseridas')
//     }
//     catch (err) {
//         console.log('erro ao inserir tarefas')
//     }
//     finally {
//         await pool.end();
//     }
// }
//inserirTarefas()

app.get('/tarefas', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM tarefas ORDER BY criacao DESC');
        res.json(result.rows);
    }
    catch (err) {
        console.error('Erro ao buscar tarefas:', err);
        res.status(500).send('Erro ao buscar tarefas');
    }
});

app.get('/tarefas/:titulo', async (req, res) => {
    const { titulo } = req.params;
    try {
        const result = await pool.query(
            `SELECT * FROM tarefas WHERE titulo = $1`,
            [titulo]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Erro ao buscar' });
    }
});

app.post('/tarefas', async (req, res) => {
    // don't call SQL functions from JS (e.g. NOW()). Use SQL NOW() in the query.
    const { titulo, desc, status, prioridade, ativo } = req.body;
    try {
        await pool.query(
            `
            INSERT INTO tarefas (titulo, descricao, status, prioridade, criacao, data_conclusao, ativo)
            VALUES ($1, $2, $3, $4, NOW(), NULL, $5)
            `,
            [titulo, desc, status, prioridade, ativo]
        );
        // respond so the client doesn't hang
        res.status(201).json({ message: 'Tarefa inserida' });
    }
    catch (err) {
        console.error('Erro ao inserir tarefa:', err);
        res.status(500).json({ error: 'Erro ao inserir tarefa' });
    }
})

app.delete('/tarefas/:titulo', async (req, res) => {
    const { titulo } = req.params;
    try {
        const result = await pool.query(`DELETE FROM tarefas WHERE titulo = $1`, [titulo])
        if (result.rowCount === 0) {
            console.log('A tarefa não deletada corretamente');
            return res.status(404).json({ error: 'tarefa n encontrada' })
        }
        console.log('Tarefa deletada corretamente')
        res.json({ message: 'Tarefa deletada com sucesso', deleted: result.rows[0] });
    }
    catch (err) {
        console.log('erro ao deletar')
        res.status(500).json({ error: 'Erro ao deletar tarefa' });
    }
})

app.put('/tarefas/:titulo', async (req, res) => {
    const { titulo } = req.params;
    const { novoTitulo, desc, status, prioridade, data_conclusao, ativo } = req.body;
    try {
        const result = await pool.query(`
            UPDATE tarefas
            SET 
                titulo = COALESCE($1, titulo),
                descricao = COALESCE($2, descricao),
                status = COALESCE($3, status),
                prioridade = COALESCE($4, prioridade),
                data_conclusao = COALESCE($5, data_conclusao),
                ativo = COALESCE($6, ativo)
            WHERE titulo = $7
            RETURNING *
            `, [novoTitulo, desc, status, prioridade, data_conclusao, ativo, titulo])
        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Tarefa não encontrada' });
        }
        return res.json({ message: 'Tarefa atualizaada', updated: result.rows[0] })
    }
    catch (err) {
        console.error('Erro ao atualizar:', err);
        res.status(500).json({ error: 'Erro ao atualizar' });
    }
});

app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});


