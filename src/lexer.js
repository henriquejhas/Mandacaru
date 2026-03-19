const moo = require('moo');

const lexer = moo.compile({
  // Espaços: Inclui suporte a quebra de linha e espaços não-quebráveis
  espaco:        { match: /[ \t\r\n\xA0]+/, lineBreaks: true },
  
  // Números: Converte automaticamente para o tipo Number do JS
  numero: { 
      match: /[0-9]+(?:\.[0-9]+)?/, 
      value: s => Number(s) 
  },
  
  // Strings: Remove as aspas automaticamente com o slice
  texto:         { match: /"(?:\\["\\]|[^\n"\\])*"/, value: s => s.slice(1, -1) },
  
  // Identificadores e Palavras-Chave
  opLogicoNegacao: '!',
  identificador: {
    match: /[a-zA-ZÀ-ÿ_][a-zA-Z0-9À-ÿ_]*/,
    type: moo.keywords({
      // Mapeamos cada palavra para um tipo específico que o Nearley usará (%tipo)
      palavraChaveSe:      'se',
      palavraChaveNao:     'não',
      palavraChaveEnquanto:  'enquanto',
      palavraChaveE: "E",
      palavraChaveOu: "OU",
      palavraChaveExibir:  'exibir',
      palavraChaveVariavel:  'variável',
      palavraChaveConstante: 'constante',
      booleanoVerdadeiro:    'verdadeiro',
      booleanoFalso:         'falso',
      palavraChaveRepetir: 'repetir',
      palavraChaveReceber: 'receber'
    })
  },
  
  // Operadores e Símbolos
  opComparacao: ['==', '!=', '>=', '<=', '>', '<'], 
  igual:        '=',
  pontoVirgula: ';',
  virgula:      ',',
  lparen:       '(',
  rparen:       ')',
  lbrace:       '{',
  rbrace:       '}',
  mais:         '+',
  menos:        '-',
  vezes:        '*',
  dividido:     '/',
});

module.exports = lexer;

//const moo = require('moo');

//const lexer = moo.compile({
//  espaco:      { match: /[ \t\r\n\xA0]+/, lineBreaks: true },
//  numero:      { match: /0|[1-9][0-9]*/, value: s => Number(s) },
//  texto:       { match: /"(?:\\["\\]|[^\n"\\])*"/, value: s => s.slice(1, -1) },
//  identificador: {
//    match: /[a-zA-Z_][a-zA-Z0-9_]*/,
//    type: moo.keywords({
//      palavraChave: ['exibir', 'definir', 'se', 'entao']
//    })
// },
//  igualdade:    '==', // Importante: usar == para comparar e = para definir
//  igual:        '=',
//  pontoVirgula: ';',
 // lparen:       '(',
//  rparen:       ')',
//  lbrace:       '{',
// rbrace:       '}',
//});

//module.exports = lexer;