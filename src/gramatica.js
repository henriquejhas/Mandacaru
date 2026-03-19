// Generated automatically by nearley, version 2.20.1
// http://github.com/Hardmath123/nearley
(function () {
function id(x) { return x[0]; }

const lexer = require("./lexer.js");
var grammar = {
    Lexer: lexer,
    ParserRules: [
    {"name": "programa", "symbols": ["_", "corpo", "_"], "postprocess": (data) => data[1]},
    {"name": "corpo$ebnf$1", "symbols": []},
    {"name": "corpo$ebnf$1$subexpression$1", "symbols": ["_", "instrucao"]},
    {"name": "corpo$ebnf$1", "symbols": ["corpo$ebnf$1", "corpo$ebnf$1$subexpression$1"], "postprocess": function arrpush(d) {return d[0].concat([d[1]]);}},
    {"name": "corpo", "symbols": ["instrucao", "corpo$ebnf$1"], "postprocess":  
        (data) => [data[0], ...data[1].map(item => item[1])] 
        },
    {"name": "instrucao", "symbols": ["comando_exibir"], "postprocess": id},
    {"name": "instrucao", "symbols": ["comando_declarar"], "postprocess": id},
    {"name": "instrucao", "symbols": ["comando_atribuicao"], "postprocess": id},
    {"name": "instrucao", "symbols": ["comando_se"], "postprocess": id},
    {"name": "instrucao", "symbols": ["comando_enquanto"], "postprocess": id},
    {"name": "instrucao", "symbols": ["comando_repetir"]},
    {"name": "instrucao", "symbols": ["comando_receber"], "postprocess": id},
    {"name": "comando_receber", "symbols": [(lexer.has("palavraChaveReceber") ? {type: "palavraChaveReceber"} : palavraChaveReceber), "_", (lexer.has("lparen") ? {type: "lparen"} : lparen), "_", (lexer.has("identificador") ? {type: "identificador"} : identificador), "_", (lexer.has("rparen") ? {type: "rparen"} : rparen), "_", (lexer.has("pontoVirgula") ? {type: "pontoVirgula"} : pontoVirgula)], "postprocess": 
        (data) => ({
            tipo: "receber",
            variavel: data[4].value
        })
            },
    {"name": "comando_repetir", "symbols": [(lexer.has("palavraChaveRepetir") ? {type: "palavraChaveRepetir"} : palavraChaveRepetir), "_", (lexer.has("lparen") ? {type: "lparen"} : lparen), "_", (lexer.has("identificador") ? {type: "identificador"} : identificador), "_", (lexer.has("virgula") ? {type: "virgula"} : virgula), "_", "valor", "_", (lexer.has("rparen") ? {type: "rparen"} : rparen), "_", (lexer.has("lbrace") ? {type: "lbrace"} : lbrace), "_", "corpo", "_", (lexer.has("rbrace") ? {type: "rbrace"} : rbrace)], "postprocess": 
        (data) => ({
            tipo: "repetir",
            variavel: data[4].value, // Nome da variável (ex: "nota")
            limite: data[8],        // Valor ou expressão do limite
            executar: data[14]      // Bloco de comandos interno
        })
            },
    {"name": "comando_enquanto", "symbols": [(lexer.has("palavraChaveEnquanto") ? {type: "palavraChaveEnquanto"} : palavraChaveEnquanto), "_", (lexer.has("lparen") ? {type: "lparen"} : lparen), "_", "expressao_logica", "_", (lexer.has("rparen") ? {type: "rparen"} : rparen), "_", (lexer.has("lbrace") ? {type: "lbrace"} : lbrace), "_", "corpo", "_", (lexer.has("rbrace") ? {type: "rbrace"} : rbrace)], "postprocess": 
        (data) => ({
            tipo: "enquanto",
            condicao: data[4],
            executar: data[10]
        })
            },
    {"name": "comando_se$ebnf$1$subexpression$1", "symbols": ["_", (lexer.has("palavraChaveSe") ? {type: "palavraChaveSe"} : palavraChaveSe), "__", (lexer.has("palavraChaveNao") ? {type: "palavraChaveNao"} : palavraChaveNao), "_", "bloco_senao"]},
    {"name": "comando_se$ebnf$1", "symbols": ["comando_se$ebnf$1$subexpression$1"], "postprocess": id},
    {"name": "comando_se$ebnf$1", "symbols": [], "postprocess": function(d) {return null;}},
    {"name": "comando_se", "symbols": [(lexer.has("palavraChaveSe") ? {type: "palavraChaveSe"} : palavraChaveSe), "_", (lexer.has("lparen") ? {type: "lparen"} : lparen), "_", "expressao_logica", "_", (lexer.has("rparen") ? {type: "rparen"} : rparen), "_", (lexer.has("lbrace") ? {type: "lbrace"} : lbrace), "_", "corpo", "_", (lexer.has("rbrace") ? {type: "rbrace"} : rbrace), "comando_se$ebnf$1"], "postprocess": 
        (data) => ({
            tipo: "condicional",
            condicao: data[4], // Agora chamamos de 'condicao' em vez de 'variavel'
            executar: data[10],
            senao: data[13] ? data[13][5] : null
        })
            },
    {"name": "bloco_senao", "symbols": ["comando_se"], "postprocess": id},
    {"name": "bloco_senao", "symbols": ["_", (lexer.has("lbrace") ? {type: "lbrace"} : lbrace), "_", "corpo", "_", (lexer.has("rbrace") ? {type: "rbrace"} : rbrace)], "postprocess": (data) => data[3]},
    {"name": "comando_exibir", "symbols": [(lexer.has("palavraChaveExibir") ? {type: "palavraChaveExibir"} : palavraChaveExibir), "_", {"literal":"("}, "_", "valor", "_", {"literal":")"}, "_", (lexer.has("pontoVirgula") ? {type: "pontoVirgula"} : pontoVirgula)], "postprocess": 
        (data) => ({
            tipo: "comando_exibir",
            valor: data[4] 
        })
            },
    {"name": "comando_declarar$subexpression$1", "symbols": [(lexer.has("palavraChaveVariavel") ? {type: "palavraChaveVariavel"} : palavraChaveVariavel)]},
    {"name": "comando_declarar$subexpression$1", "symbols": [(lexer.has("palavraChaveConstante") ? {type: "palavraChaveConstante"} : palavraChaveConstante)]},
    {"name": "comando_declarar", "symbols": ["comando_declarar$subexpression$1", "__", (lexer.has("identificador") ? {type: "identificador"} : identificador), "_", (lexer.has("igual") ? {type: "igual"} : igual), "_", "valor", "_", (lexer.has("pontoVirgula") ? {type: "pontoVirgula"} : pontoVirgula)], "postprocess": 
        (data) => ({
            tipo: "declaracao",
            mutavel: data[0][0].type === "palavraChaveVariavel",
            variavel: data[2].value,
            valor: data[6]
        })
            },
    {"name": "comando_atribuicao", "symbols": [(lexer.has("identificador") ? {type: "identificador"} : identificador), "_", (lexer.has("igual") ? {type: "igual"} : igual), "_", "valor", "_", (lexer.has("pontoVirgula") ? {type: "pontoVirgula"} : pontoVirgula)], "postprocess": 
        (data) => ({
            tipo: "atribuicao",
            variavel: data[0].value,
            valor: data[4]
        })
            },
    {"name": "valor", "symbols": ["expressao"], "postprocess": id},
    {"name": "expressao_logica", "symbols": ["expressao_logica", "_", (lexer.has("palavraChaveOu") ? {type: "palavraChaveOu"} : palavraChaveOu), "_", "expressao_and"], "postprocess": (data) => ({ tipo: "operacao", op: "||", esq: data[0], dir: data[4] })},
    {"name": "expressao_logica", "symbols": ["expressao_and"], "postprocess": id},
    {"name": "expressao_and", "symbols": ["expressao_and", "_", (lexer.has("palavraChaveE") ? {type: "palavraChaveE"} : palavraChaveE), "_", "expressao_comp"], "postprocess": (data) => ({ tipo: "operacao", op: "&&", esq: data[0], dir: data[4] })},
    {"name": "expressao_and", "symbols": ["expressao_comp"], "postprocess": id},
    {"name": "expressao_comp", "symbols": ["expressao", "_", (lexer.has("opComparacao") ? {type: "opComparacao"} : opComparacao), "_", "expressao"], "postprocess": (data) => ({ tipo: "operacao", op: data[2].value, esq: data[0], dir: data[4] })},
    {"name": "expressao_comp", "symbols": ["expressao"], "postprocess": id},
    {"name": "expressao", "symbols": ["expressao", "_", (lexer.has("mais") ? {type: "mais"} : mais), "_", "termo"], "postprocess": (data) => ({ tipo: "operacao", op: "+", esq: data[0], dir: data[4] })},
    {"name": "expressao", "symbols": ["expressao", "_", (lexer.has("menos") ? {type: "menos"} : menos), "_", "termo"], "postprocess": (data) => ({ tipo: "operacao", op: "-", esq: data[0], dir: data[4] })},
    {"name": "expressao", "symbols": ["termo"], "postprocess": id},
    {"name": "termo", "symbols": ["termo", "_", (lexer.has("vezes") ? {type: "vezes"} : vezes), "_", "fator"], "postprocess": (data) => ({ tipo: "operacao", op: "*", esq: data[0], dir: data[4] })},
    {"name": "termo", "symbols": ["termo", "_", (lexer.has("dividido") ? {type: "dividido"} : dividido), "_", "fator"], "postprocess": (data) => ({ tipo: "operacao", op: "/", esq: data[0], dir: data[4] })},
    {"name": "termo", "symbols": ["fator"], "postprocess": id},
    {"name": "fator", "symbols": [(lexer.has("numero") ? {type: "numero"} : numero)], "postprocess": id},
    {"name": "fator", "symbols": [(lexer.has("identificador") ? {type: "identificador"} : identificador)], "postprocess": id},
    {"name": "fator", "symbols": [(lexer.has("texto") ? {type: "texto"} : texto)], "postprocess": id},
    {"name": "fator", "symbols": [(lexer.has("booleanoVerdadeiro") ? {type: "booleanoVerdadeiro"} : booleanoVerdadeiro)], "postprocess": id},
    {"name": "fator", "symbols": [(lexer.has("booleanoFalso") ? {type: "booleanoFalso"} : booleanoFalso)], "postprocess": id},
    {"name": "fator", "symbols": [(lexer.has("opLogicoNegacao") ? {type: "opLogicoNegacao"} : opLogicoNegacao), "_", "fator"], "postprocess": (data) => ({ tipo: "operacao_unaria", op: "!", dir: data[2] })},
    {"name": "fator", "symbols": [(lexer.has("lparen") ? {type: "lparen"} : lparen), "_", "expressao_logica", "_", (lexer.has("rparen") ? {type: "rparen"} : rparen)], "postprocess": (data) => data[2]},
    {"name": "__", "symbols": [(lexer.has("espaco") ? {type: "espaco"} : espaco)], "postprocess": id},
    {"name": "_$ebnf$1", "symbols": [(lexer.has("espaco") ? {type: "espaco"} : espaco)], "postprocess": id},
    {"name": "_$ebnf$1", "symbols": [], "postprocess": function(d) {return null;}},
    {"name": "_", "symbols": ["_$ebnf$1"], "postprocess": id}
]
  , ParserStart: "programa"
}
if (typeof module !== 'undefined'&& typeof module.exports !== 'undefined') {
   module.exports = grammar;
} else {
   window.grammar = grammar;
}
})();
