import pkg from 'pg'
const { Pool } = pkg;

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'tarefas',
    password: 'leo123sql',
    port: 5432,
});

async function inserirTarefas() {
    try {
        const query = `
        INSERT INTO tarefas (titulo, descricao, status, prioridade, criacao, data_conclusao, ativo)
        VALUES
            ('tarefa1', 'integrar BD', 'pendente', 'alta', NOW(), NULL, ARRAY[true]),
            ('estudar angular', 'aprender o framework', 'pendente', 'média', NOW(), NULL, ARRAY[true]);
        `
        await pool.query(query)
        console.log('tarefas inseridas')
    }
    catch (err) {
        console.log('erro ao inserir tarefas')
    }
    finally {
        await pool.end();
    }
}
inserirTarefas()


