const memoria = {};

function executar(ast) {
    if (!ast) return;

    // Se a AST for um array (lista de instruções), percorremos cada uma
    if (Array.isArray(ast)) {
        ast.forEach(instrucao => executar(instrucao));
        return;
    }

    // Lógica para cada tipo de comando
    switch (ast.tipo) {
        case "declaracao":
            // Salva na memória global: { idade: 18 }
            memoria[ast.variavel] = ast.valor;
            break;

        case "comando_exibir":
            const valorParaExibir = ast.valor.variavel 
                ? memoria[ast.valor.variavel] // Se for variável, busca na memória
                : ast.valor;                 // Se for texto fixo, exibe direto
            console.log(valorParaExibir);
            break;

        case "condicional":
            // 1. Pega o valor atual da variável na memória
            const valorNaMemoria = memoria[ast.variavel];
            
            // 2. Faz a comparação (usando o valorComparacao que definimos na gramática)
            if (valorNaMemoria == ast.valorComparacao) {
                // 3. EXECUÇÃO RECURSIVA:
                // Passamos o corpo de instruções (ast.executar) de volta para o executor
                executar(ast.executar);
            }
            break;

        default:
            console.warn("Comando desconhecido:", ast.tipo);
    }
}

module.exports = { executar };

/*const memoria = {};

function executar(ast) {
    if (!ast) return;

    ast.forEach(no => {
        if (no.tipo === "declaracao") {
            memoria[no.variavel] = no.valor;
        }

        if (no.tipo === "comando_exibir") {
            let valor = (typeof no.valor === "object") ? memoria[no.valor.variavel] : no.valor;
            console.log(valor);
        }

        if (no.tipo === "condicional") {
            const valorNaMemoria = memoria[no.variavel];
            // Se o valor da variável for igual ao que pedimos no 'se'
            if (valorNaMemoria === no.comparacao) {
                // EXECUTAMOS o bloco interno recursivamente
                executar(no.executar);
            }
        }
    });
}

module.exports = { executar };*/