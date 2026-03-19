@{%
const lexer = require("./lexer.js");
%}

@lexer lexer

programa -> _ corpo _ {% (data) => data[1] %}

# CORREÇÃO: Espaço opcional (_) entre instruções para suportar minificação
corpo -> instrucao (_ instrucao):* {% 
    (data) => [data[0], ...data[1].map(item => item[1])] 
%}

instrucao -> 
    comando_exibir    {% id %}
  | comando_declarar  {% id %}
  | comando_atribuicao {% id %}
  | comando_se        {% id %}
  | comando_enquanto  {% id %}
  | comando_repetir
  | comando_receber    {% id %}
  
  comando_receber -> 
    %palavraChaveReceber _ %lparen _ %identificador _ %rparen _ %pontoVirgula
    {%
        (data) => ({
            tipo: "receber",
            variavel: data[4].value
        })
    %}
  
comando_repetir -> 
    %palavraChaveRepetir _ %lparen _ %identificador _ %virgula _ valor _ %rparen _ %lbrace _ corpo _ %rbrace
    {%
        (data) => ({
            tipo: "repetir",
            variavel: data[4].value, // Nome da variável (ex: "nota")
            limite: data[8],        // Valor ou expressão do limite
            executar: data[14]      // Bloco de comandos interno
        })
    %}
  
comando_enquanto -> 
    %palavraChaveEnquanto _ %lparen _ expressao_logica _ %rparen _ %lbrace _ corpo _ %rbrace
    {%
        (data) => ({
            tipo: "enquanto",
            condicao: data[4],
            executar: data[10]
        })
    %}

comando_se -> 
    %palavraChaveSe _ %lparen _ expressao_logica _ %rparen _ 
    %lbrace _ corpo _ %rbrace 
    (_ %palavraChaveSe __ %palavraChaveNao _ bloco_senao):?
    {%
        (data) => ({
            tipo: "condicional",
            condicao: data[4], // Agora chamamos de 'condicao' em vez de 'variavel'
            executar: data[10],
            senao: data[13] ? data[13][5] : null
        })
    %}

bloco_senao -> 
    comando_se    {% id %} 
  | _ %lbrace _ corpo _ %rbrace {% (data) => data[3] %} # <--- ATENÇÃO: Mudei para data[3] para pegar o 'corpo'

comando_exibir -> %palavraChaveExibir _ "(" _ valor _ ")" _ %pontoVirgula
    {%
        (data) => ({
            tipo: "comando_exibir",
            valor: data[4] 
        })
    %}

comando_declarar -> 
    (%palavraChaveVariavel | %palavraChaveConstante) __ %identificador _ %igual _ valor _ %pontoVirgula
    {%
        (data) => ({
            tipo: "declaracao",
            mutavel: data[0][0].type === "palavraChaveVariavel",
            variavel: data[2].value,
            valor: data[6]
        })
    %}
    
comando_atribuicao -> %identificador _ %igual _ valor _ %pontoVirgula
    {%
        (data) => ({
            tipo: "atribuicao",
            variavel: data[0].value,
            valor: data[4]
        })
    %}

# O 'valor' agora pode ser uma expressão matemática
valor -> expressao {% id %}

# 1. OU (Menor precedência lógica)
expressao_logica ->
    expressao_logica _ %palavraChaveOu _ expressao_and
    {% (data) => ({ tipo: "operacao", op: "||", esq: data[0], dir: data[4] }) %}
  | expressao_and {% id %}

# 2. E
expressao_and ->
    expressao_and _ %palavraChaveE _ expressao_comp
    {% (data) => ({ tipo: "operacao", op: "&&", esq: data[0], dir: data[4] }) %}
  | expressao_comp {% id %}

# 3. COMPARAÇÃO (==, !=, >, <, etc)
# Agora ela aponta para 'expressao', que por sua vez chegará ao 'fator' onde está o '!'
expressao_comp ->
    expressao _ %opComparacao _ expressao 
    {% (data) => ({ tipo: "operacao", op: data[2].value, esq: data[0], dir: data[4] }) %}
  | expressao {% id %}

# 4. MATEMÁTICA (Soma/Subtração)
expressao ->
    expressao _ %mais _ termo   {% (data) => ({ tipo: "operacao", op: "+", esq: data[0], dir: data[4] }) %}
  | expressao _ %menos _ termo  {% (data) => ({ tipo: "operacao", op: "-", esq: data[0], dir: data[4] }) %}
  | termo                       {% id %}

# 5. TERMO (Multiplicação/Divisão)
termo ->
    termo _ %vezes _ fator      {% (data) => ({ tipo: "operacao", op: "*", esq: data[0], dir: data[4] }) %}
  | termo _ %dividido _ fator   {% (data) => ({ tipo: "operacao", op: "/", esq: data[0], dir: data[4] }) %}
  | fator                       {% id %}

# 6. A BASE (Fator) - Onde a negação e parênteses moram
fator ->
    %numero             {% id %}
  | %identificador      {% id %}
  | %texto              {% id %}
  | %booleanoVerdadeiro {% id %}
  | %booleanoFalso      {% id %}
  | %opLogicoNegacao _ fator {% (data) => ({ tipo: "operacao_unaria", op: "!", dir: data[2] }) %}
  | %lparen _ expressao_logica _ %rparen {% (data) => data[2] %}

__ -> %espaco           {% id %}
_  -> %espaco:?         {% id %}