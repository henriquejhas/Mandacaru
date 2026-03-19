/**
 * Função para verificar recursivamente se todas as variáveis 
 * dentro de uma árvore de expressão existem no escopo atual.
 */
function validarVariaveisNaExpressao(exp, escopo) {
    if (!exp) return;

    // Se for um objeto com .type (Token do Moo/Nearley)
    if (exp.type === 'identificador') {
        if (!escopo.has(exp.value)) {
            throw new Error(`🚫 Erro de Escopo: A variável '${exp.value}' não foi definida.`);
        }
    } 
    // Se for um nó de operação binária (E, OU, +, -, ==, >, etc)
    else if (exp.tipo === "operacao") {
        validarVariaveisNaExpressao(exp.esq, escopo);
        validarVariaveisNaExpressao(exp.dir, escopo);
    } 
    // Se for um nó de operação unária (Negação !)
    else if (exp.tipo === "operacao_unaria") {
        validarVariaveisNaExpressao(exp.dir, escopo);
    }
}

/**
 * Função principal que percorre a AST e valida a lógica de 
 * declarações, atribuições e controle de fluxo.
 */
function validarSemantica(ast, escopoPai = new Map()) {
    if (!ast) return;
    
    // Criamos um novo escopo para este bloco (Herda as variáveis do pai)
    const escopoAtual = new Map(escopoPai);

    // Garante que tratamos a AST como uma lista de instruções
    const listaInstrucoes = Array.isArray(ast) ? ast : [ast];

    listaInstrucoes.forEach(instrucao => {
        if (!instrucao) return;

        // --- 1. DECLARAÇÃO (variável x = 10) ---
        if (instrucao.tipo === "declaracao") {
            // Validamos se a expressão usada para inicializar a variável usa variáveis válidas
            validarVariaveisNaExpressao(instrucao.valor, escopoAtual);
            
            // Adicionamos ao escopo
            escopoAtual.set(instrucao.variavel, { 
                mutavel: instrucao.mutavel 
            });
        }
        
        // --- 2. ATRIBUIÇÃO (x = 20) ---
        else if (instrucao.tipo === "atribuicao") {
            const infoVar = escopoAtual.get(instrucao.variavel);
            
            if (!infoVar) {
                throw new Error(`🚫 Erro: Variável '${instrucao.variavel}' não foi declarada.`);
            }
            
            if (infoVar.mutavel === false) {
                throw new Error(`🚫 Erro Semântico: A constante '${instrucao.variavel}' não pode ter seu valor alterado.`);
            }

            // Validamos o valor que está sendo atribuído
            validarVariaveisNaExpressao(instrucao.valor, escopoAtual);
        }

        // --- 3. EXIBIR (exibir("oi" + x)) ---
        else if (instrucao.tipo === "comando_exibir") {
            validarVariaveisNaExpressao(instrucao.valor, escopoAtual);
        }

        // --- 4. CONDICIONAL (se) ---
        else if (instrucao.tipo === "condicional") {
            // Valida todas as variáveis na condição (ex: se (a > b E c == 10))
            validarVariaveisNaExpressao(instrucao.condicao, escopoAtual);

            // Valida o corpo do SE criando um novo nível de escopo
            validarSemantica(instrucao.executar, escopoAtual);

            // Valida o SE NÃO (recursivo)
            if (instrucao.senao) {
                // Se for um bloco { }, validarSemantica já resolve. 
                // Se for outro "se", passamos como uma lista de uma instrução.
                const senaoParaValidar = Array.isArray(instrucao.senao) 
                    ? instrucao.senao 
                    : [instrucao.senao];
                validarSemantica(senaoParaValidar, escopoAtual);
            }
        }

        // --- 5. REPETIÇÃO (enquanto) ---
        else if (instrucao.tipo === "enquanto") {
            // Valida a condição do laço
            validarVariaveisNaExpressao(instrucao.condicao, escopoAtual);
            
            // Valida o corpo do laço
            validarSemantica(instrucao.executar, escopoAtual);
        }
    });
}

module.exports = { validarSemantica };