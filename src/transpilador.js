function transpilar(ast, nivel = 0) {
    if (!ast) return "";

    // Define o recuo (ex: 4 espaços por nível)
    const recuo = "    ".repeat(nivel);

    // Se for uma lista de instruções (corpo)
    if (Array.isArray(ast)) {
        return ast.map(instrucao => transpilar(instrucao, nivel)).join('\n');
    }

    switch (ast.tipo) {
        case "declaracao":
            const prefixo = ast.mutavel ? "let" : "const";
            return `${recuo}${prefixo} ${ast.variavel} = ${formatarParaJS(ast.valor)};`;

        case "atribuicao":
            return `${recuo}${ast.variavel} = ${formatarParaJS(ast.valor)};`;

        case "comando_exibir":
            return `${recuo}console.log(${formatarParaJS(ast.valor)});`;

        case "condicional": { // Adicione esta chave
            const condicaoJS = formatarParaJS(ast.condicao);
            const corpoIf = transpilar(ast.executar, nivel + 1);
            let codigoJS = `${recuo}if (${condicaoJS}) {\n${corpoIf}\n${recuo}}`;

            if (ast.senao) {
                if (ast.senao.tipo === "condicional") {
                    const proximoIf = transpilar(ast.senao, nivel).trimStart();
                    codigoJS += ` else ${proximoIf}`;
                } else {
                    const corpoElse = transpilar(ast.senao, nivel + 1);
                    codigoJS += ` else {\n${corpoElse}\n${recuo}}`;
                }
            }
            return codigoJS;
        }
            
        case "operacao":
            const esq = formatarParaJS(ast.esq);
            const dir = formatarParaJS(ast.dir);
            return `(${esq} ${ast.op} ${dir})`;
            
        case "enquanto": { // Adicione esta chave
            const condicaoJS = formatarParaJS(ast.condicao); // Agora não conflita mais!
            const corpoEnquanto = transpilar(ast.executar, nivel + 1);
            return `${recuo}while (${condicaoJS}) {\n${corpoEnquanto}\n${recuo}}`;
        }
            
        case "operacao_unaria":
            return `${ast.op}${formatarParaJS(ast.dir)}`;
         
        case "repetir": {
            // CORREÇÃO: Mudado de 'node' para 'ast' para bater com o parâmetro da função
            const limiteJS = formatarParaJS(ast.limite); 
            const corpoJS = transpilar(ast.executar, nivel + 1);

            return `${recuo}for (let ${ast.variavel} = 0; ${ast.variavel} < ${limiteJS}; ${ast.variavel}++) {\n${corpoJS}\n${recuo}}`;
        }
            
        case "receber": {
            return `${recuo}${ast.variavel} = require('readline-sync').question('');`;
        }

        default:
            return `${recuo}// Comando desconhecido`;
    }
}

function formatarParaJS(valorAST) {
    if (!valorAST) return "";

    // 1. Operações Binárias (Matemática, Comparação, Lógica E/OU)
    if (valorAST.tipo === "operacao") {
        return `(${formatarParaJS(valorAST.esq)} ${valorAST.op} ${formatarParaJS(valorAST.dir)})`;
    }

    // 2. Operação Unária (Negação !)
    if (valorAST.tipo === "operacao_unaria") {
        return `${valorAST.op}(${formatarParaJS(valorAST.dir)})`;
    }

    // 3. Tokens do Moo (Fatores base)
    if (valorAST.type) {
        switch(valorAST.type) {
            case 'identificador': return valorAST.value;
            case 'numero':        return valorAST.value;
            case 'texto':         return JSON.stringify(valorAST.value);
            case 'booleanoVerdadeiro': return "true";
            case 'booleanoFalso':      return "false";
        }
    }

    return valorAST;
}

module.exports = { transpilar };