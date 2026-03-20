// Aguarda todo o HTML da página carregar antes de rodar o código. 
// Isso evita que o JavaScript tente buscar um elemento que ainda não existe na tela.
document.addEventListener('DOMContentLoaded', () => {
    
    // Define a chave que será usada para salvar as notas no navegador do usuário (LocalStorage)
    const STORAGE_KEY = 'minhas_notas_gonzaguinha';
    
    // Tenta buscar notas já salvas no navegador. 
    // Se existir, transforma de texto (JSON) para um array do JavaScript. Se não existir, cria um array vazio [].
    let notasSalvas = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

    // =========================================
    // 0. FUNÇÃO PARA VERIFICAR E ATUALIZAR O TEMA (O "Easter Egg")
    // =========================================
    function verificarTema() {
        // Percorre todas as notas para ver se ALGUMA delas atende a uma condição (método .some)
        const temSegredo = notasSalvas.some(nota => {
            // Transforma o texto da nota toda em minúsculo para facilitar a busca
            const textoMinusculo = nota.texto.toLowerCase();
            // Verifica se as palavras "pureza" E "bonita" estão na mesma nota
            return textoMinusculo.includes("pureza") && textoMinusculo.includes("bonita");
        });

        // Se o usuário digitou a "senha" (pureza + bonita) nas notas:
        if (temSegredo) {
            // Adiciona um atributo no HTML (<html data-theme="paixao">) para mudar as cores via CSS
            document.documentElement.setAttribute('data-theme', 'paixao');
            // Salva no navegador que o tema secreto está ativo
            localStorage.setItem('tema_gonzaguinha', 'paixao');
        } else {
            // Se as palavras não estiverem lá (ou a nota for apagada), remove o tema secreto
            document.documentElement.removeAttribute('data-theme');
            localStorage.removeItem('tema_gonzaguinha');
        }
    }

    // Roda a verificação de tema assim que a página carrega
    verificarTema();

    // =========================================
    // 1. LÓGICA DO BOTÃO REVELAR (COM O SVG MUSICAL)
    // =========================================
    // Busca o botão e a área de texto pelo ID que está no HTML
    const botaoRevelar = document.getElementById('btn-revelar');
    const textoInterativo = document.getElementById('texto-interativo');
    
    // Variável para controlar se a resposta está aparecendo ou não
    let revelado = false;

    // Fica "escutando" os cliques no botão
    botaoRevelar.addEventListener('click', () => {
        if (!revelado) {
            // Se NÃO estava revelado, troca o HTML do texto para mostrar a resposta e o ícone de música (SVG)
            textoInterativo.innerHTML = `<strong>É a vida, é bonita e é bonita!</strong> 
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi bi-music-note-list ms-2 mb-1" viewBox="0 0 16 16">
              <path d="M12 13c0 1.105-1.12 2-2.5 2S7 14.105 7 13s1.12-2 2.5-2 2.5.895 2.5 2"/>
              <path fill-rule="evenodd" d="M12 3v10h-1V3z"/>
              <path d="M11 2.82a1 1 0 0 1 .804-.98l3-.6A1 1 0 0 1 16 2.22V4l-5 1z"/>
              <path fill-rule="evenodd" d="M0 11.5a.5.5 0 0 1 .5-.5H4a.5.5 0 0 1 0 1H.5a.5.5 0 0 1-.5-.5m0-4A.5.5 0 0 1 .5 7H8a.5.5 0 0 1 0 1H.5a.5.5 0 0 1-.5-.5m0-4A.5.5 0 0 1 .5 3H8a.5.5 0 0 1 0 1H.5a.5.5 0 0 1-.5-.5"/>
            </svg>`;
            
            // Adiciona classes CSS (provavelmente do Bootstrap) para deixar o texto vermelho, em negrito e centralizado
            textoInterativo.classList.add('text-danger', 'fw-bold', 'fs-4', 'd-flex', 'align-items-center', 'justify-content-center');
            // Muda o texto do botão
            botaoRevelar.innerText = "Ocultar resposta";
            // Atualiza o status
            revelado = true;
        } else {
            // Se JÁ estava revelado, volta para o texto original
            textoInterativo.innerHTML = "E a pergunta roda, e a cabeça agita...";
            // Remove as classes de estilização (tira o negrito, o vermelho, etc)
            textoInterativo.classList.remove('text-danger', 'fw-bold', 'fs-4', 'd-flex', 'align-items-center', 'justify-content-center');
            // Volta o texto original do botão
            botaoRevelar.innerText = "Qual a resposta?";
            // Atualiza o status
            revelado = false;
        }
    });

    // =========================================
    // 2. LÓGICA DO BLOCO DE NOTAS & EASTER EGG
    // =========================================
    // Busca os elementos do mini-aplicativo de notas no HTML
    const btnSalvarNota = document.getElementById('btn-salvar-nota');
    const inputNota = document.getElementById('note-input');
    const areaNotas = document.getElementById('area-notas-salvas');

    // Função responsável por desenhar (renderizar) uma única nota na tela
    function renderizarNota(notaObj) {
        // Cria uma nova div ("caixinha") para a nota
        const novaNota = document.createElement('div');
        novaNota.classList.add('saved-note'); // Adiciona a classe CSS para o estilo
        
        // Pega o texto da nota e garante que é seguro (evita ataques XSS se o usuário digitar tags HTML maliciosas)
        const textoSeguro = document.createTextNode(notaObj.texto).textContent;

        // Preenche o HTML de dentro da caixinha da nota (o texto + botão de excluir)
        novaNota.innerHTML = `
            <span class="fw-bold text-truncate" style="font-size: 0.85rem; max-width: 70%; color: var(--texto-principal);" title="${textoSeguro}">${textoSeguro}</span>
            <button class="btn-delete">Excluir</button>
        `;

        // Lógica para EXCLUIR a nota
        // Procura o botão de excluir que acabamos de criar dentro desta nota específica
        const btnExcluir = novaNota.querySelector('.btn-delete');
        btnExcluir.addEventListener('click', () => {
            // Remove a nota visualmente da tela
            novaNota.remove();
            // Filtra o array de notas, mantendo apenas aquelas cujo ID seja diferente da nota excluída
            notasSalvas = notasSalvas.filter(nota => nota.id !== notaObj.id);
            // Salva a nova lista atualizada (sem a nota excluída) no navegador
            localStorage.setItem(STORAGE_KEY, JSON.stringify(notasSalvas));
            // Verifica o tema novamente (caso a nota excluída fosse a que continha o "segredo")
            verificarTema();
        });

        // Pega a nota recém-criada e a adiciona na área de notas no HTML da página
        areaNotas.appendChild(novaNota);
    }

    // Ao carregar a página, pega todas as notas salvas no navegador e desenha uma por uma na tela
    notasSalvas.forEach(nota => renderizarNota(nota));

    // Lógica para SALVAR uma nova nota
    btnSalvarNota.addEventListener('click', () => {
        // Pega o que o usuário digitou e tira os espaços vazios do começo e do fim (.trim())
        const textoDaNota = inputNota.value.trim();

        // Se o texto não estiver vazio
        if (textoDaNota !== "") {
            // Cria um objeto para a nota. O ID usa a data/hora atual (Date.now()) para ser sempre único
            const novaNotaObj = {
                id: Date.now(), 
                texto: textoDaNota
            };

            // Adiciona a nota nova no array
            notasSalvas.push(novaNotaObj);
            // Salva o array atualizado no navegador (convertendo para formato de texto JSON)
            localStorage.setItem(STORAGE_KEY, JSON.stringify(notasSalvas));
            // Desenha a nota nova na tela
            renderizarNota(novaNotaObj);
            // Limpa o campo de digitação para o usuário poder digitar outra coisa
            inputNota.value = "";
            // Verifica o tema, caso o usuário tenha acabado de digitar o "segredo" ("pureza e bonita")
            verificarTema();
        }
    });

    // =========================================
    // 3. LÓGICA DO MENU LATERAL (SCROLL SPY)
    // =========================================
    // Pega todos os links do menu e todas as seções principais da página
    const menuLinks = document.querySelectorAll('.menu-link');
    const sections = document.querySelectorAll('section[id]');

    // Configurações do "Observador". Ele diz em qual momento da rolagem a seção é considerada "visível"
    const observerOptions = {
        root: null, // Observa a janela inteira do navegador
        rootMargin: '-20% 0px -60% 0px', // Define uma margem imaginária para disparar a ativação (foco no meio da tela)
        threshold: 0 // Dispara assim que a seção encostar na margem definida acima
    };

    // Cria o observador que vai ficar olhando para a tela
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            // Se a seção entrou na área visível da tela
            if (entry.isIntersecting) {
                // Remove a classe 'active' de todos os links do menu
                menuLinks.forEach(link => link.classList.remove('active'));
                
                // Pega o ID da seção que está passando na tela agora
                const activeId = entry.target.getAttribute('id');
                // Procura no menu lateral o link que aponta para esse ID (ex: href="#sobre")
                const activeLink = document.querySelector(`.sidebar ul li a[href="#${activeId}"]`);
                
                // Se encontrar o link, adiciona a classe 'active' para ele ficar destacado visualmente no menu
                if (activeLink) {
                    activeLink.classList.add('active');
                }
            }
        });
    }, observerOptions);

    // Manda o observador começar a vigiar cada uma das seções da página
    sections.forEach(section => observer.observe(section));
});