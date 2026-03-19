#!/usr/bin/env node
const nearley = require("nearley");
const gramatica = require("./src/gramatica.js");
const { executar } = require("./src/executor.js");
const fs = require('fs');
const path = require('path');
const { Transform } = require('stream');

/**
 * CONFIGURAÇÃO DE ARGUMENTOS (CLI)
 */
const args = process.argv.slice(2);
const inputPath = args[0];
const outputIndex = args.findIndex(arg => arg === '--output' || arg === '-o');
let outputPath = outputIndex !== -1 ? args[outputIndex + 1] : null;

if (!inputPath) {
    console.error("\x1b[31m%s\x1b[0m", "❌ Erro: Forneça um arquivo de entrada.");
    console.log("Exemplo: mandacaru meu-arquivo.mdcr --output saida.js");
    process.exit(1);
}

if (path.extname(inputPath) !== '.mdcr') {
    console.error("\x1b[31m%s\x1b[0m", "❌ Erro: O arquivo de entrada deve ter a extensão .mdcr");
    process.exit(1);
}

const entradaAbsoluta = path.resolve(process.cwd(), inputPath);

if (!outputPath) {
    const ext = path.extname(entradaAbsoluta);
    const nomeBase = path.basename(entradaAbsoluta, ext);
    outputPath = `${nomeBase}_limpo${ext}`;
} else {
    // Se informou saída mas não é .js, nós forçamos ou avisamos
    if (path.extname(outputPath) !== '.js') {
        outputPath = outputPath.replace(path.extname(outputPath), '.js');
    }
}
const saidaAbsoluta = path.resolve(process.cwd(), outputPath);

if (!fs.existsSync(entradaAbsoluta)) {
    console.error("\x1b[31m%s\x1b[0m", `❌ Arquivo não encontrado: ${entradaAbsoluta}`);
    process.exit(1);
}

// --- FIM DO SEU INÍCIO ORIGINAL ---
// --- INÍCIO DA LÓGICA DE TRANSFORMAÇÃO ---

/**
 * 1. MOTOR DE TRANSFORMAÇÃO COM BUFFER ACUMULADOR
 */
const limpadorInteligente = new Transform({
    construct(callback) {
        this.acumulador = '';
        callback();
    },

    transform(chunk, encoding, callback) {
        // Unimos o que sobrou da leitura anterior com o novo pedaço
        this.acumulador += chunk.toString();

        // Encontramos a última quebra de linha. 
        // Isso impede que o código corte um "// comentário" pela metade.
        const ultimaQuebra = this.acumulador.lastIndexOf('\n');

        if (ultimaQuebra !== -1) {
            // Pegamos apenas o que está completo até a última linha
            const prontoParaLimpar = this.acumulador.slice(0, ultimaQuebra);
            // Guardamos o resto (que pode ser metade de uma palavra ou comentário)
            this.acumulador = this.acumulador.slice(ultimaQuebra);
            
            const resultado = processarLogicaCompilador(prontoParaLimpar);
            callback(null, resultado);
        } else {
            // Se não achou \n, acumulamos e esperamos o próximo chunk
            callback();
        }
    },

    flush(callback) {
        // Processa o que restou no buffer no fim do arquivo
        if (this.acumulador) {
            callback(null, processarLogicaCompilador(this.acumulador));
        } else {
            callback();
        }
    }
});

/**
 * 2. LÓGICA DO COMPILADOR (PROCESSAMENTO)
 */
function processarLogicaCompilador(data) {
    if (!data) return '';

    // A. Remover Comentários Primeiro (Blindagem contra vazamento de texto)
    let processado = data
        .replace(/\/\*[\s\S]*?\*\//g, '') // Blocos /* */
        .replace(/\/\/.*/g, '');         // Linhas //

    // B. Proteger Strings e Crases
    const strings = [];
    processado = processado.replace(/(["'`])(?:(?=(\\?))\2.)*?\1/g, (match) => {
        strings.push(match);
        return `__STR_TOKEN_${strings.length - 1}__`;
    });

    // C. Minificação e Colagem de Tokens
    processado = processado
        .replace(/[\r\n]+/g, ' ') // Converte quebras de linha em espaços simples
        .replace(/\s+/g, ' ')     // Remove múltiplos espaços
        .trim()
        .split(' ')
        .reduce((acc, palavra) => {
            if (!acc) return palavra;
            if (!palavra) return acc;

            const ultimo = acc.slice(-1);
            const atual = palavra[0];
            
            // Regra de vizinhança: mantém espaço apenas entre caracteres alfanuméricos
            const precisaEspaco = /[a-zA-Z0-9À-ÿ_]/.test(ultimo) && /[a-zA-Z0-9À-ÿ_]/.test(atual);
            
            return precisaEspaco ? acc + ' ' + palavra : acc + palavra;
        }, '');

    // D. Restaurar Strings originais
    return processado.replace(/__STR_TOKEN_(\d+)__/g, (_, id) => strings[id]);
}

const readStream = fs.createReadStream(entradaAbsoluta);
let codigoLimpoAcumulado = ''; // Variável que receberá o resultado da limpeza

// Criamos o fluxo de dados
readStream
    .pipe(limpadorInteligente)
    .on('data', (chunk) => {
        // Conforme o código é limpo, acumulamos na variável
        codigoLimpoAcumulado += chunk.toString();
    })
    .on('finish', () => {
        const parser = new nearley.Parser(nearley.Grammar.fromCompiled(gramatica));
        try {
            parser.feed(codigoLimpoAcumulado);
            
            if (parser.results.length > 0) {
                const ast = parser.results[0];

                // --- NOVO: ANÁLISE SEMÂNTICA (VERIFICAÇÃO DE ESCOPO) ---
                const { validarSemantica } = require("./src/analisadorSemantico.js");
                
                try {
                    validarSemantica(ast); // Se houver erro de variável, ele para aqui
                } catch (erroSemantico) {
                    console.error("\x1b[31m%s\x1b[0m", erroSemantico.message);
                    process.exit(1); // Para o processo antes de gerar o JS errado
                }

                // --- GERAÇÃO DE CÓDIGO (TRANSPILAÇÃO) ---
                const { transpilar } = require("./src/transpilador.js");
                const codigoJS = transpilar(ast);
                
                const outputJS = saidaAbsoluta.replace(path.extname(saidaAbsoluta), '.js');
                fs.writeFileSync(outputJS, codigoJS);
                
                console.log(`✅ Concluído: ${outputJS}`);
            }
        } catch (e) {
            console.error("❌ Erro de Sintaxe:", e.message);
        }
    })
    .on('error', (err) => {
        console.error('❌ Erro no Pipeline:', err.message);
    });

/**
 * 4. FUNÇÃO DO PARSER (O seu código original)
 */
function processarNearley(codigoFonte) {
    const parser = new nearley.Parser(nearley.Grammar.fromCompiled(gramatica));

    try {
        console.log("--- Código Limpo para Parsing ---");
        // console.log(codigoFonte); // Opcional: ver o código sem espaços/comentários

        parser.feed(codigoFonte);
        
        if (parser.results.length > 0) {
            const ast = parser.results[0];
            console.log("✅ AST Gerada com Sucesso!");
            console.log("--- Iniciando Execução ---");
            executar(ast);
        } else {
            console.error("❌ Erro: Código incompleto ou ambíguo.");
        }
    } catch (e) {
        console.error("❌ Erro de Processamento (Nearley):", e.message);
    }
}


/*const nearley = require("nearley");
const gramatica = require("./src/gramatica.js");
const { executar } = require("./src/executor.js");

const codigoFonte = `
    definir idade = 18;
    
    se (idade == 18) entao {
        exibir("Você tem dezoito anos!");
        exibir("Acesso liberado.");
        exibir(idade);
        definir acesso = 1;
        exibir("acesso: ");
        exibir(acesso);
    }
    
    exibir("acesso fora do if: ");
    exibir(acesso);

    exibir("Fim do programa.");
`;

const parser = new nearley.Parser(nearley.Grammar.fromCompiled(gramatica));

try {
    parser.feed(codigoFonte);
    
    if (parser.results.length > 0) {
        const ast = parser.results[0];
        console.log("--- Iniciando Execução ---");
        executar(ast);
    } else {
        console.error("Erro: Código incompleto ou ambíguo.");
    }
} catch (e) {
    console.error("Erro de Processamento:", e.message);
}*/