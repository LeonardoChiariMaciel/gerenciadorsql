const botao = document.querySelector('#submeter')
botao.addEventListener('click', async () => {
    const titulo = document.getElementById('titulo-tarefa').value
    const desc = document.getElementById('descricao-tarefa').value
    const status = document.getElementById('status-tarefa').value
    const prioridade = document.getElementById('prioridade-tarefa').value
    //const criacao = document.getElementById('criacao-tarefa').value
    //const conclusao = document.getElementById('conclusao-tarefa').value
    const ativo = document.getElementById('ativo-tarefa').checked

    //obj da requisição
    const novaTarefa = {
        titulo: titulo,
        desc: desc,
        status: status,
        prioridade: prioridade,
        ativo: [ativo]
    };

    try {
        //método post
        const res = await fetch('http://localhost:3000/tarefas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(novaTarefa)
        })
    }
    catch (erro) {
        console.error('erro na req')
    }

    setTimeout(location.reload(), 1000);

})

function primeiros10(value) {
    if (typeof value === 'string') return value.slice(0, 10);
}

async function carregarTarefas() {
    try {
        const resposta = await fetch('http://localhost:3000/tarefas');
        const tarefas = await resposta.json();

        console.log('Tarefas do banco:', tarefas);

        const tabela = document.querySelector('.tabela-main');
        tabela.innerHTML = `
      <tr>
        <th>Título</th>
        <th>Descrição</th>
        <th>Status</th>
        <th>Prioridade</th>
        <th>Criação</th>
        <th>Conclusão</th>
        <th>Ativo<th>
      </tr>
    `;

        tarefas.forEach(t => {
            // let active = '';
            // if (t.ativo === true) {
            //     active = 'Sim'
            // }
            // if (t.ativo === false) {
            //     active = 'Não'
            // }
            tabela.innerHTML += `
        <tr>
          <td>${t.titulo}</td>
          <td>${t.descricao}</td>
          <td>${t.status}</td>
          <td>${t.prioridade}</td>
          <td>${primeiros10(t.criacao)}</td>
          <td>${t.data_conclusao}</td>
          <td>${t.ativo}</td>
        </tr>
      `;
        });
    } catch (erro) {
        console.error('Erro ao carregar tarefas:', erro);
    }
}

async function carregarTarefaPesquisada(titulo) {
    try {
        const resposta = await fetch(`http://localhost:3000/tarefas/${titulo}`);
        const tarefas = await resposta.json();

        console.log('Tarefas do banco:', tarefas);

        const tabela = document.querySelector('.tabela-pesquisa');
        tabela.innerHTML = `
      <tr>
        <th>Título</th>
        <th>Descrição</th>
        <th>Status</th>
        <th>Prioridade</th>
        <th>Criação</th>
        <th>Conclusão</th>
        <th>Ativo<th>
      </tr>
    `;

        tarefas.forEach(t => {
            // let active = '';
            // if (t.ativo === true) {
            //     active = 'Sim'
            // }
            // if (t.ativo === false) {
            //     active = 'Não'
            // }
            tabela.innerHTML += `
        <tr>
          <td>${t.titulo}</td>
          <td>${t.descricao}</td>
          <td>${t.status}</td>
          <td>${t.prioridade}</td>
          <td>${primeiros10(t.criacao)}</td>
          <td>${t.data_conclusao}</td>
          <td>${t.ativo}</td>
        </tr>
      `;
        });
    } catch (erro) {
        console.error('Erro ao carregar tarefas:', erro);
    }
}

// carregar automaticamente ao abrir a página
carregarTarefas();

const botaoPesquisar = document.getElementById('pesquisar');
botaoPesquisar.addEventListener('click', async () => {
    const textoPesquisa = document.getElementById('pesquisar-titulo-tarefa').value;
    if (!textoPesquisa) {
        alert('Essa tarefa não existe')
        return;
    }
    else {
        try {
            const resposta = await fetch(`http://localhost:3000/tarefas/${encodeURIComponent(textoPesquisa)}`);
            if (resposta.ok) {
                const resultado = await resposta.json()
                await carregarTarefaPesquisada(textoPesquisa)
                //setTimeout(() => location.reload(), 1000);
            }
        }
        catch (err) {
            console.log(err)
        }
    }

})

const botaoDeletar = document.getElementById('deletar');
botaoDeletar.addEventListener('click', async () => {
    console.log('incio do delete')
    const tituloTarefa = document.getElementById('deletar-titulo-tarefa').value
    console.log('titulo para deletar: ', tituloTarefa)
    if (!tituloTarefa) {
        alert('Por favor, digite um título para deletar');
        return;
    }
    try {
        const resposta = await fetch(`http://localhost:3000/tarefas/${encodeURIComponent(tituloTarefa)}`, {
            method: 'DELETE'
        });
        if (resposta.ok) {
            const resultado = await resposta.json();
            console.log('Tarefa deletada com sucesso')
            setTimeout(() => location.reload(), 1000);
        }
        else {
            const erro = await resposta.json();
            console.log('Erro do servidor:', erro);
        }
    }
    catch (err) {
        console.log('erra ao deletar', err);
    }
})

const botaoAtualizar = document.getElementById('alterar')
botaoAtualizar.addEventListener('click', async () => {
    const tituloOriginal = document.getElementById('original-titulo-tarefa').value;
    if (!tituloOriginal) {
        alert('Digite o nome da tarefa que deseja alterar!')
        return;
    }
    const novoTitulo = document.getElementById('novo-titulo-tarefa').value;
    const desc = document.getElementById('novo-descricao-tarefa').value;
    const status = document.getElementById('novo-status-tarefa').value;
    const prioridade = document.getElementById('novo-prioridade-tarefa').value;
    const conclusao = document.getElementById('novo-conclusao-tarefa').value;
    const ativo = document.getElementById('novo-ativo-tarefa').checked;
    const dadosAtualizacao = {};
    if (novoTitulo) dadosAtualizacao.novoTitulo = novoTitulo;
    if (desc) dadosAtualizacao.desc = desc;
    if (status) dadosAtualizacao.status = status;
    if (prioridade) dadosAtualizacao.prioridade = prioridade;
    if (conclusao) dadosAtualizacao.data_conclusao = conclusao;
    if (ativo) dadosAtualizacao.ativo = [ativo];

    try {
        const resposta = await fetch(`http://localhost:3000/tarefas/${tituloOriginal}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dadosAtualizacao)
        })
        if (resposta.ok) {
            const resultado = await resposta.json();
            console.log("tarefa atualizada");
            setTimeout(() => location.reload(), 1000);
        }
        else {
            const erro = await resposta.json();
            alert('Erro ao atualizar')
        }
    }
    catch (err) {
        console.error(err);
    }
})