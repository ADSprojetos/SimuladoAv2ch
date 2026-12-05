const $=id=>document.getElementById(id),L="ABCDE",T=120,W=30,CIRC=138.23,CR=339.29;
const aq="q",ac="c",sok="ok",sno="no";
let i=0,score=0,t=T,iv=null,sound=true,locked=false,log=[],streak=0,best=0,hints=0,hinted=false,t0=0,lvl=0;

const TOP={html:{n:"HTML",e:"",c:"#137d70"},css:{n:"CSS",e:"",c:"#137d70"},js:{n:"JavaScript",e:"",c:"#137d70"},php:{n:"PHP",e:"",c:"#137d70"},ang:{n:"Angular",e:"",c:"#137d70"},rea:{n:"React",e:"",c:"#137d70"}};
const K=(l,t)=>"@@"+l+"\n"+t;
const R=(s,...p)=>p.reduce((a,[x,y])=>a.replace(x,y),s);
const ESC=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
// Realce de sintaxe (cores do VS Code Dark+), aplicado linha por linha.
// Quadradinho de cor automático: valores de color, background e border viram ‹cor›.
const SW_SKIP=new Set(["inherit","initial","unset","revert","transparent","currentcolor","auto","none"]);
function autoSwatch(l,s){
  if(l==="php"||s.includes("‹"))return s;
  if(l!=="css"&&l!=="html"&&l!=="jsx")return s;
  if(!/:/.test(s))return s;
  return s.replace(/((?:^|[\s;{"'])(?:background-color|background|color|border(?:-[a-z]+)*|outline(?:-[a-z]+)*)\s*:\s*)([^;}"'\n]*)/gi,(m,pre,val)=>pre+val.replace(/(^|[\s,(])(#[0-9a-fA-F]{3,8}|[a-zA-Z]+)(?![\w(#-])/g,(mm,sp,tok)=>{
    const t=tok.toLowerCase();
    return !SW_SKIP.has(t)&&typeof CSS!=="undefined"&&CSS.supports("color",tok)?sp+"‹"+tok+"›":mm}));
}
function HL(l,s){const web=l==="html"||l==="jsx";s=autoSwatch(l,s);return ESC(s).replace(/(\/\/.*|\/\*[\s\S]*?\*\/)|("[^"\n]*"|'[^'\n]*')|(=&gt;|&gt;=|&lt;==?)|(&lt;\/?[\w?-]+|\/?&gt;|\?&gt;)|(\$\w+)|\b(function|if|else|for|foreach|while|echo|const|let|return|as)\b|([\w-]+)(?=\s*:\s)|([\w*\[\]().-]+)(?==)|‹([#\w ]+)›/g,(m,c,s2,w,t,v,k,p,a,q)=>c?`<span class="c">${c}</span>`:s2?`<span class="s"${s2.includes("‹")&&s2.length<=40?' style="white-space:nowrap"':""}>${s2.replace(/‹([#\w ]+)›/g,(_,z)=>`<i class="sq" style="background:${z}"></i>${z}`)}</span>`:w?m:t?(web||/\?/.test(t)?`<span class="t">${t}</span>`:m):v?`<span class="v">${v}</span>`:k?(l==="html"?m:`<span class="k">${k}</span>`):p?(l==="css"?`<span class="p">${p}</span>`:m):a?(web?`<span class="a">${a}</span>`:m):q?`<i class="sq" style="background:${q}"></i>${q}`:m)}
// Formatadores para que exemplos compactados também apareçam como código de IDE.
// Mantêm o conteúdo e a ordem dos comandos; apenas reorganizam linhas e indentação.
function formatHTML(src){
  const tokens=src.trim().match(/<!--[\s\S]*?-->|<![^>]*>|<\/?[A-Za-z][^>]*>|[^<]+|</g)||[src];
  const voids=new Set(["area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"]);
  const stack=[],out=[];
  const toks=tokens.map(x=>x.trim()).filter(Boolean);
  const tagName=t=>{const m=t.match(/^<\/?([A-Za-z][\w:-]*)/);return m?m[1].toLowerCase():""};
  for(let ti=0;ti<toks.length;ti++){
    const token=toks[ti];
    // Elemento só com texto (ou vazio): <td>Aluno</td> fica em uma única linha.
    if(/^<[A-Za-z]/.test(token)&&!/\/>$/.test(token)&&!voids.has(tagName(token))){
      const nm=tagName(token),nx=toks[ti+1],n2=toks[ti+2];
      if(nx&&/^<\/[A-Za-z]/.test(nx)&&tagName(nx)===nm){out.push("  ".repeat(stack.length)+token+nx);ti+=1;continue}
      if(nx&&!nx.startsWith("<")&&!/\n/.test(nx)&&n2&&/^<\/[A-Za-z]/.test(n2)&&tagName(n2)===nm){out.push("  ".repeat(stack.length)+token+nx+n2);ti+=2;continue}
    }
    if(token.startsWith("<") && /^<\/?[A-Za-z]/.test(token)){
      const m=token.match(/^<\/?([A-Za-z][\w:-]*)/),name=m?m[1].toLowerCase():"";
      const closing=/^<\//.test(token),self=/\/>$/.test(token);
      if(closing){const at=stack.lastIndexOf(name);if(at>=0)stack.length=at;out.push("  ".repeat(stack.length)+token);}
      else{out.push("  ".repeat(stack.length)+token);if(name&&!self&&!voids.has(name))stack.push(name);}
    }else if(token.startsWith("<!--")||token.startsWith("<!")){
      out.push("  ".repeat(stack.length)+token);
    }else{
      token.split(/\s*\n\s*/).map(x=>x.trim()).filter(Boolean).forEach(x=>out.push("  ".repeat(stack.length)+x));
    }
  }
  return out.join("\n");
}
function formatCSS(src){
  const out=[];let buf="",indent=0,quote="",escape=false,paren=0,comment=false;
  const emit=(suffix="")=>{const v=(buf+suffix).trim();if(v)out.push("  ".repeat(Math.max(0,indent))+v);buf="";};
  for(let i=0;i<src.length;i++){
    const c=src[i],n=src[i+1];
    if(comment){buf+=c;if(c==="*"&&n==="/"){buf+="/";i++;comment=false;}continue;}
    if(quote){buf+=c;if(escape)escape=false;else if(c==="\\")escape=true;else if(c===quote)quote="";continue;}
    if(c==="/"&&n==="*"){buf+="/*";i++;comment=true;continue;}
    if(c==='"'||c==="'"){quote=c;buf+=c;continue;}
    if(c==="(")paren++;else if(c===")")paren=Math.max(0,paren-1);
    if(c==="{"&&paren===0){const head=buf.trim();out.push("  ".repeat(indent)+(head?head+" {":"{"));buf="";indent++;}
    else if(c==="}"&&paren===0){emit();indent=Math.max(0,indent-1);out.push("  ".repeat(indent)+"}");}
    else if(c===`;`&&paren===0){emit(";");}
    else buf+=c;
  }
  emit();return out.join("\n");
}
function formatBraceCode(src){
  const out=[];let buf="",indent=0,quote="",escape=false,paren=0,square=0,lineComment=false,blockComment=false;
  const braceBases=[];
  const emit=()=>{const v=buf.trim();if(v)out.push("  ".repeat(Math.max(0,indent))+v);buf="";};
  for(let i=0;i<src.length;i++){
    const c=src[i],n=src[i+1];
    if(lineComment){buf+=c;if(c==="\n"){emit();lineComment=false;}continue;}
    if(blockComment){buf+=c;if(c==="*"&&n==="/"){buf+="/";i++;blockComment=false;}continue;}
    if(quote){buf+=c;if(escape)escape=false;else if(c==="\\")escape=true;else if(c===quote)quote="";continue;}
    if(c==="/"&&n==="/"){buf+="//";i++;lineComment=true;continue;}
    if(c==="/"&&n==="*"){buf+="/*";i++;blockComment=true;continue;}
    if(c==='"'||c==="'"||c==="`"){quote=c;buf+=c;continue;}
    if(c==="(")paren++;else if(c===")")paren=Math.max(0,paren-1);
    if(c==="[")square++;else if(c==="]")square=Math.max(0,square-1);
    if(c==="{"&&square===0){buf=buf.trimEnd()+" {";emit();indent++;braceBases.push(paren);}
    else if(c==="}"&&square===0){emit();indent=Math.max(0,indent-1);if(braceBases.length)braceBases.pop();buf="}";
      let j=i+1;while(j<src.length&&/\s/.test(src[j]))j++;
      if(src.slice(j,j+5)==="else "){buf+=" else";i=j+3;}
      else if(src.slice(j,j+6)==="catch("){buf+=" catch";i=j+4;}
      else if(src.slice(j,j+9)==="finally "){buf+=" finally";i=j+7;}
      else if(src[j]!==")"&&src[j]!==";"&&src[j]!==","){emit();}
    }
    else if(c===";"&&square===0){buf+=";";const base=braceBases.length?braceBases[braceBases.length-1]:0;if(paren===base)emit();}
    else if(c==="\n"||c==="\r"){if(buf.trim())emit();}
    else if(/\s/.test(c)){if(buf&&!buf.endsWith(" "))buf+=" ";}
    else buf+=c;
  }
  emit();return out.join("\n");
}
function formatCodeSource(lang,source){
  let clean=String(source).replace(/\r\n?/g,"\n").trim();
  if(lang==="html")return formatHTML(clean);
  if(lang==="css")return formatCSS(clean);
  if(lang==="php")clean=clean.replace(/<\?php\s*/gi,"<?php\n").replace(/\s*\?>/g,"\n?>");
  if(lang==="js"||lang==="php"||lang==="jsx")return formatBraceCode(clean);
  return clean;
}
// Bloco de código no estilo editor: uma linha por linha, com numeração e cores por tema.
const CODE=(l,t,tag)=>{tag=tag||"div";l=String(l).replace(/-compact$/,"");const formatted=String(t).replace(/\r\n?/g,"\n").replace(/^\s*\n/,"").replace(/\s+$/,"");return `<${tag} class="cb" data-l="${l}">${formatted.split("\n").map(x=>`<span class="ln"><span class="tx">${HL(l,x)}</span></span>`).join("")}</${tag}>`};
// Trechos completos escritos dentro de <code> também viram blocos multilinha;
// nomes de tags, atributos e palavras isoladas continuam como código inline.
function guessLang(d){
  const tags=/<\/?[A-Za-z][^>]*>/.test(d);
  if(/<\?php/i.test(d)||/^\$\w+/.test(d))return"php";
  if(/addEventListener|function\s*\w*\s*\(|=>|\bdocument\.|console\.|useState|\bconst\b|\blet\b/.test(d))return tags?"jsx":"js";
  if(tags||/^\*ng[A-Za-z]+|^\[[\w.-]+\]\s*=/.test(d))return"html";
  if(/\{[\s\S]*:[\s\S]*\}/.test(d))return"css";
  return null;
}
// <code> de uma linha continua dentro do texto (inline, com realce por linguagem);
// só um <code> que já vem com várias linhas vira bloco, mantendo a estrutura original.
function formatEmbeddedCode(html){
  return String(html).replace(/<code>([\s\S]*?)<\/code>/gi,(whole,raw)=>{
    const decoded=raw.replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/&amp;/gi,"&").trim();
    const lang=guessLang(decoded);
    if(/\n/.test(decoded))return CODE(lang||"code",decoded,"span");
    return `<code class="ic">${HL(lang||"text",decoded)}</code>`;
  });
}
const FO=o=>{if(!o.startsWith("@@"))return formatEmbeddedCode(o);const n=o.indexOf("\n"),l=o.slice(2,n);return CODE(l,o.slice(n+1),"span")};
const RN=["I","II","III"];
const lab=s=>{const n=RN.filter((_,i)=>s[i]);return n.length===3?"I, II e III.":n.length===1?n[0]+", apenas.":n.join(" e ")+", apenas."};
const AF=(t,ctx,st,tv,rs,h,m)=>{
  const ham=a=>a.reduce((d,v,i)=>d+(v!==tv[i]?1:0),0);
  const wr=[1,2,3,4,5,6,7].map(n=>[n&1?1:0,n&2?1:0,n&4?1:0]).filter(a=>ham(a)>0).sort((a,b)=>ham(a)-ham(b)).slice(0,4);
  return {t,s:ctx+"\n"+st.map((x,i)=>"- "+RN[i]+". "+x).join("\n"),q:"Está correto o que se afirma em:",c:lab(tv),w:wr.map(lab),
    x:wr.map(a=>{const r=a.map((v,i)=>v===tv[i]?"":tv[i]?"ignora a afirmação "+RN[i]+", que é verdadeira":"inclui a "+RN[i]+", que é falsa").filter(Boolean).join("; ");return r[0].toUpperCase()+r.slice(1)+"."}),
    h,m,e:rs.map((r,i)=>`${RN[i]} é ${tv[i]?"verdadeira":"falsa"}: ${r}`).join(" ")}};

const T1=K("html",`<table border="1">
  <tr>
    <td>Aluno</td>
    <td>Nota</td>
    <td>Situação</td>
  </tr>
  <tr>
    <td>Ana</td>
    <td>9</td>
    <td>Aprovado</td>
  </tr>
</table>`);
const C3=K("css",`.top {
  background-color: ‹crimson›;
  color: ‹white›;
  text-align: center;
}
.form {
  border: 3px solid ‹forestgreen›;
  border-radius: 22px;
}
.btn {
  background-color: ‹black›;
  color: ‹white›;
  text-align: center;
}`);
const C4=K("css",`td {
  background-color: ‹blue›;
}
.reprovado {
  background-color: ‹red›;
}`);
const C5=K("js",`document
  .getElementById("btn")
  .addEventListener("click", function () {
    alert("Enviado!");
  });`);
const C7=K("php",`<?php
$media = 7;
if ($media >= 6) {
  echo "Aprovado";
} else {
  echo "Reprovado";
}
?>`);
const C8=K("php",`<?php
for ($i = 1; $i <= 5; $i++) {
  echo "Item " . $i . "<br>";
}
?>`);
const PD1=K("php",`<?php
$nome = "Ana";
$nota = 8;
if ($nota >= 6) {
  echo $nome . " - Aprovada";
} else {
  echo $nome . " - Reprovada";
}
?>`);
const PD2=K("php",`<?php
for ($i = 1; $i <= 5; $i++) {
  echo "2 x " . $i . " = " . (2 * $i) . "<br>";
}
?>`);
const RAW=[
{t:"html",s:'Um professor quer exibir no navegador a tabela abaixo, com **duas linhas e três colunas** e **borda visível**:',
 v:'<table class="m-t"><tr><td>Aluno</td><td>Nota</td><td>Situação</td></tr><tr><td>Ana</td><td>9</td><td>Aprovado</td></tr></table>',
 n:'✍️ <b>Treino de prova (discursiva):</b> antes de olhar as alternativas, escreva no caderno o HTML dessa tabela. Depois compare com o código correto.',
 q:"Qual alternativa tem o HTML com a **sintaxe correta** para gerar essa tabela?",
 c:T1,w:[R(T1,['border="1"','border: "1"']),K("html",`<table border="1">
  <td><tr>Aluno</td>
  <td>Nota</td>
  <td>Situação</td>
  </tr>
  <td><tr>Ana</td>
  <td>9</td>
  <td>Aprovado</td>
  </tr>
</table>`),R(T1,[/\n *<\/tr>/g,""]),R(T1,["</table>","<table>"])],
 x:["O atributo border é escrito como atributo HTML (border=\"1\"); dois-pontos e aspas separadas são sintaxe de CSS.","A ordem está invertida: a célula td fica dentro da linha tr, e não o contrário.","As linhas tr não foram fechadas com </tr>.","A tabela é aberta duas vezes: o fechamento correto é </table>."],
 h:"Confira a ordem em que as tags se encaixam e se toda tag aberta foi fechada.",
 e:"Uma tabela HTML é montada com table > tr (linha) > td (célula). Aqui são 2 tr com 3 td cada, e border=\"1\" desenha as bordas.",
 m:"Tabela: table > tr > td. Toda tag aberta precisa fechar; atributo usa = e aspas."},
AF("html","Sobre a **estrutura e as TAGs do HTML**, analise as afirmações:",
 ['O conteúdo exibido na página fica dentro da tag <code>&lt;body&gt;</code>.','Para inserir uma imagem usa-se <code>&lt;img href="foto.jpg"&gt;</code>, apontando o **arquivo da imagem**.','Um link para outro site é criado com <code>&lt;a href="site.com"&gt;texto&lt;/a&gt;</code>.'],
 [1,0,1],["o corpo visível da página fica no body.","a imagem usa o atributo src; href é do link.","a tag a, com o atributo href, cria o hiperlink."],
 "Pense em qual atributo carrega o endereço de uma imagem e qual carrega o destino de um link.",
 "HTML: body = conteúdo; img = src; a = href."),
{t:"css",s:'Uma loja criou a página abaixo. O HTML já está pronto, falta o arquivo **css.css**. A faixa do título tem **cor de fundo crimson** com **letras brancas centralizadas**; o formulário tem **borda verde arredondada**; o botão tem fundo preto.',
 v:'<div class="m-top">CADASTRO</div><div class="m-form"><p>Nome: <input class="m-i"></p><p>E-mail: <input class="m-i"></p></div><div class="m-btn">SALVAR</div>',
 k:["html",`<div class="top">
  CADASTRO
</div>
<div class="form">
  ...
</div>
<div class="btn">
  SALVAR
</div>`],
 n:'✍️ <b>Treino de prova (discursiva):</b> escreva no caderno o CSS dessa página (3 regras de classe) e só depois escolha a alternativa.',
 q:"Qual alternativa tem o CSS que reproduz **exatamente** essa aparência?",
 c:C3,w:[R(C3,[/^\./gm,""]),R(C3,["background-color: ‹crimson›;\n  color: ‹white›;","color: ‹crimson›;\n  background-color: ‹white›;"]),R(C3,["border-radius","border-round"]),R(C3,["3px","3cm"],["22px","22cm"])],
 x:["Sem o ponto, top, form e btn viram seletores de elemento (tags que não existem no HTML).","Troca fundo por cor da fonte: a faixa ficaria com letras crimson sobre fundo branco.","border-round não existe; o certo é border-radius.","Troca px por cm: as medidas ficariam gigantes."],
 h:"Observe se o seletor está identificando uma tag ou uma classe, e se a propriedade muda o fundo ou o texto.",
 e:"Classes usam ponto (.top). background-color pinta o fundo, color pinta o texto, border-radius arredonda os cantos.",
 m:"background-color = fundo. color = texto. Ponto (.) = classe. border-radius = cantos."},
{t:"css",s:'Na tabela abaixo, **todas as células** têm fundo azul, mas **somente a célula que possui a classe reprovado** aparece em vermelho.',
 v:'<table class="m-t2"><tr><td>Aluno</td><td>AV1</td><td>AV2</td><td>Situação</td></tr><tr><td>Ana</td><td>8</td><td>9</td><td>Aprovado</td></tr><tr><td>Pedro</td><td>3</td><td>4</td><td class="m-red">Reprovado</td></tr><tr><td>Lucas</td><td>7</td><td>8</td><td>Aprovado</td></tr></table>',
 k:["html",`<td class="reprovado">
  Reprovado
</td>`],
 q:"Qual alternativa tem o CSS que produz esse resultado?",
 c:C4,w:[R(C4,[".reprovado","reprovado"]),K("css",`td {
  color: ‹blue›;
}
.reprovado {
  color: ‹red›;
}`),R(C4,["td {",".td {"]),R(C4,["background-color: ‹red›","color: ‹red›"])],
 x:["","","","",""].slice(0,4).map((_,k)=>["Sem o ponto, reprovado é seletor de elemento e não atinge a célula com a classe.","Usa color: muda a cor do texto, não o fundo das células.","Com ponto, .td procuraria uma classe td, que não existe no HTML.","A segunda regra usa color: só o texto ficaria vermelho, o fundo seguiria azul."][k]),
 h:"A classe vence o elemento quando os dois se aplicam à mesma célula. Veja quem pinta o fundo.",
 e:"td atinge todas as células; .reprovado (classe, com ponto) é mais específico e sobrescreve o azul só na célula marcada.",
 m:"Elemento = nome da tag; classe = ponto + nome. A classe vence o elemento."},
{t:"js",s:'Na página abaixo, o código deve **executar uma função quando o usuário clicar no botão**, exibindo a mensagem de confirmação.',
 v:'<button class="m-b">Enviar</button> <span class="m-ok">Enviado!</span>',
 k:["html",`<button id="btn">
  Enviar
</button>`],
 n:'✍️ <b>Treino de prova (discursiva):</b> escreva no caderno o que é um evento e dê 3 exemplos (click, keydown, submit...). Depois responda.',
 q:"Qual trecho JavaScript executa a função **somente no clique** do botão?",
 c:C5,w:[R(C5,['"click"','"load"']),K("js",`document
  .getElementById("btn")
  .addEventListener("click", alert("Enviado!"));`),R(C5,['"click"','"submit"']),R(C5,['"click"','"keydown"'])],
 x:["load dispara quando a página termina de carregar, não no clique.","alert(...) escrito direto é chamado na hora; o ouvinte precisa receber uma função.","submit é o evento de envio de formulário, não do clique no botão.","keydown dispara ao pressionar uma tecla."],
 h:"Primeiro identifique o acontecimento que dispara a execução da função.",
 e:"addEventListener registra uma função (handler) para o evento. O evento click é o gatilho e a função é a reação.",
 m:"Evento = o que aconteceu; JavaScript = o que fazer quando acontece."},
{t:"php",s:'Um navegador solicita a página **notas.php**, com o código abaixo. Após o **processamento no servidor**, o usuário vê **apenas o resultado** na tela.',
 v:'<p style="margin:0">Olá, Ana</p>',
 k:["php",`<?php
$nome = "Ana";
echo "Olá, " . $nome;
?>`],
 q:"Qual alternativa descreve corretamente a execução desse arquivo?",
 c:"O servidor interpreta o PHP e envia ao navegador só o HTML pronto; o usuário não vê o código PHP.",
 w:["O navegador executa o código PHP e mostra o código-fonte ao usuário.","O arquivo precisa ter a extensão .html para o servidor interpretar o PHP.","O PHP é executado no navegador depois que o HTML é carregado, como o JavaScript.","O código PHP só funciona se estiver dentro da tag <code>&lt;style&gt;</code>."],
 x:["PHP roda no servidor, e o navegador não recebe o código.","Arquivos PHP têm extensão .php; com .html o servidor não processa o PHP.","JavaScript roda no navegador; o PHP roda no servidor.","O PHP fica entre as tags &lt;?php e ?&gt;."],
 h:"Pense em onde o código é processado antes de a página chegar ao usuário.",
 e:"O servidor executa o código entre &lt;?php ?&gt; e devolve ao navegador somente o HTML resultante. Os arquivos terminam em .php.",
 m:"PHP = servidor + &lt;?php ?&gt; + extensão .php."},
{t:"php",s:'Um sistema de notas deve **verificar se a média é maior ou igual a 6** e, **caso contrário**, mostrar a mensagem de reprovação. A página abaixo mostra o resultado para a média 7.',
 v:'<p style="margin:0">Aluno: <b>Ana</b> · Média: <b>7</b></p><div class="m-ok">Aprovado</div>',
 q:"Qual código PHP está correto e sem erros de sintaxe?",
 c:C7,w:[R(C7,["$media = 7","media = 7"]),R(C7,["$media >= 6","$media = 6"]),R(C7,['echo "Aprovado";','echo "Aprovado"']),R(C7,[">=","=>"])],
 x:["Falta o $ na variável: em PHP toda variável começa com $.","Usa = (atribuição) no lugar de comparação; atribuiria 6 e a condição seria sempre verdadeira.","Falta o ponto e vírgula depois do echo.","=> não é operador de comparação; o correto é >=."],
 h:"Observe o símbolo da variável, se a condição compara ou atribui, e se os comandos terminam em ponto e vírgula.",
 e:"if/else com $ na variável, >= para comparar, chaves nos blocos e ; ao fim de cada comando.",
 m:"PHP: $ = variável; == ou >= compara, = atribui; ; encerra o comando."},
{t:"php",s:'Um sistema precisa **repetir cinco vezes** a escrita de um item, **incrementando o contador a cada repetição**, para listar do Item 1 ao Item 5.',
 v:'<div>Item 1</div><div>Item 2</div><div>Item 3</div><div>Item 4</div><div>Item 5</div>',
 q:"Qual estrutura for em PHP está escrita corretamente?",
 c:C8,w:[R(C8,["$i = 1; $i <= 5; $i++","$i = 1, $i <= 5, $i++"]),R(C8,['"Item " . $i . "<br>"','"Item " + $i + "<br>"']),R(C8,["<=","<=="]),R(C8,[/\$i/g,"i"])],
 x:["As três partes do for se separam com ponto e vírgula, não com vírgula.","O + não junta textos em PHP; a concatenação usa o ponto.","<== não existe; o operador é <=.","Sem o $, i não é variável PHP."],
 h:"O for tem inicialização, condição e incremento separados por ponto e vírgula. Veja também como o texto é juntado.",
 e:"for ($i = 1; $i <= 5; $i++) repete 5 vezes; o ponto concatena o texto com a variável.",
 m:"PHP: for tem 3 partes com ; · ponto (.) concatena · $ marca variável."},
AF("ang","Sobre **diretivas e componentes do Angular**, analise as afirmações:",
 ['A diretiva <b>ngIf</b> serve para alterar a **classe CSS** de um elemento conforme uma variável.','A diretiva <b>ngFor</b> repete um elemento **para cada item de um array**.','Um componente Angular é formado por uma classe <b>TypeScript</b> e um template <b>HTML</b>, podendo ter CSS.'],
 [0,1,1],["ngIf cria ou remove o elemento; quem muda classe é o ngClass.","ngFor cria o elemento n vezes, um por item do array.","componente = classe TypeScript + template HTML + CSS opcional."],
 "Veja se a questão quer criar/remover um elemento ou alterar sua aparência.",
 "ngIf cria/remove · ngFor repete · ngClass/ngStyle mudam o estilo."),
{t:"ang",s:'O componente pai precisa **passar o valor da variável corPai** ao componente filho <code>app-filho</code>, que recebe a propriedade <code>cor</code>.',
 q:"Qual alternativa usa a sintaxe correta no template?",
 c:K("html",'<app-filho [cor]="corPai">\n</app-filho>'),
 w:[K("html",'<app-filho [cor="corPai"]>\n</app-filho>'),K("html",'<app-filho>\n  [cor]="corPai"\n</app-filho>'),K("html",'<app-filho cor="corPai">\n</app-filho>'),K("html",'<app-filho [cor: "corPai"]>\n</app-filho>')],
 x:["Os colchetes envolvem só o nome da propriedade, não o valor.","O atributo ficou fora da tag de abertura e virou texto.","Sem colchetes, enviaria o texto fixo corPai, não o valor da variável.","Dois-pontos dentro dos colchetes não é sintaxe do Angular."],
 h:"Valor de variável pede property binding: veja onde ficam os colchetes.",
 e:"Property binding: [propriedade]=\"valor\" dentro da tag de abertura do filho.",
 m:"Angular: colchetes só no nome, [cor]=\"...\"."},
{t:"rea",s:'O componente <b>Cartao</b> precisa **receber informações enviadas por outro componente**, como o nome exibido na tela.',
 v:'<div style="border:1px solid #888;border-radius:4px;padding:6px 12px;display:inline-block">Olá, Ana</div>',
 k:["jsx",`function Cartao(props) {
  return <p>Olá, {props.nome}</p>;
}
// uso: <Cartao nome="Ana" />`],
 q:"O que é props nesse código?",
 c:"O objeto que reúne os parâmetros enviados ao componente, como props.nome.",
 w:["Uma função que atualiza o estado interno do componente.","Uma variável global compartilhada por todos os componentes.","O recurso usado para fazer requisições HTTP no React.","Uma tag HTML nova criada pelo React."],
 x:["Quem atualiza o estado é o setter do useState.","Props valem só para o componente que as recebe.","Requisições usam fetch ou axios.","Props são dados, não tags."],
 h:"Pense na diferença entre dados recebidos de outro componente e dados internos.",
 e:"props é o objeto com os valores passados quando o componente é usado.",
 m:"props = parâmetros de fora; state = dados de dentro."},
AF("rea","Sobre o **React**, analise as afirmações:",
 ['O React é uma biblioteca de **front-end** e normalmente exige o <b>Node.js</b> no ambiente de desenvolvimento.','O <b>state</b> guarda dados **internos** do componente, enquanto as <b>props</b> vêm de fora.','O React **não permite** usar HTML e CSS na sua estrutura.'],
 [1,1,0],["o React cuida da interface e usa Node.js no ambiente.","state é interno; props são recebidas.","o React usa HTML (JSX) e CSS normalmente."],
 "Lembre que o JSX parece HTML e que dados de fora e de dentro têm nomes diferentes.",
 "React = front-end (JSX); Node no ambiente; props de fora, state de dentro."),
{t:"php",s:'Uma escola quer **guardar o nome Ana na variável $nome** e a **nota 8 na variável $nota**. Se a nota for **maior ou igual a 6**, deve exibir o nome com a palavra **Aprovada**; caso contrário, com **Reprovada**.',
 v:'<p style="margin:0">Ana - Aprovada</p>',
 n:'✍️ <b>Treino de prova (discursiva):</b> antes de olhar as alternativas, escreva no caderno o código PHP completo, com <code>&lt;?php</code> e <code>?&gt;</code>. Depois compare.',
 q:"Qual código PHP resolve o problema, sem erros de sintaxe?",
 c:PD1,w:[R(PD1,['$nome = "Ana"','nome = "Ana"']),R(PD1,["$nota >= 6","$nota = 6"]),R(PD1,['$nome . " - Aprovada"','$nome + " - Aprovada"']),R(PD1,["$nota = 8;","$nota = 8"])],
 x:["Falta o $ na variável: em PHP toda variável começa com $.","Usa = (atribuição) no lugar de comparação; a condição ficaria sempre verdadeira.","O + soma números; em PHP o texto é juntado com ponto (.).","Falta o ponto e vírgula depois de $nota = 8."],
 h:"Variável começa com $, comparar usa >= e o texto é juntado com ponto (.).",
 e:"Variáveis com $, if/else com >= para comparar, ponto (.) para juntar texto e ; ao fim de cada comando.",
 m:"PHP: $ = variável; >= compara, = atribui; . junta texto; ; encerra."},
{t:"php",s:'Um professor quer mostrar a **tabuada do 2**, de **2 x 1 até 2 x 5**, cada resultado em uma linha, usando uma **estrutura de repetição for**.',
 v:'<div>2 x 1 = 2</div><div>2 x 2 = 4</div><div>2 x 3 = 6</div><div>2 x 4 = 8</div><div>2 x 5 = 10</div>',
 n:'✍️ <b>Treino de prova (discursiva):</b> antes de olhar as alternativas, escreva no caderno o código PHP completo da tabuada, com <code>&lt;?php</code> e <code>?&gt;</code>. Depois compare.',
 q:"Qual código PHP gera essa tabuada corretamente?",
 c:PD2,w:[R(PD2,["$i = 1; $i <= 5; $i++","$i = 1, $i <= 5, $i++"]),R(PD2,['"2 x " . $i','"2 x " + $i']),R(PD2,["$i <= 5","$i <== 5"]),R(PD2,["(2 * $i)","(2 x $i)"])],
 x:["As 3 partes do for são separadas por ponto e vírgula, não por vírgula.","O + soma números; em PHP o texto é juntado com ponto (.).","<== não existe; o operador correto é <=.","A multiplicação em PHP usa *, não a letra x."],
 h:"O for tem 3 partes separadas por ;, o texto é juntado com ponto (.) e a multiplicação usa *.",
 e:"for com inicialização, condição e incremento separados por ;, echo com ponto para juntar e * para multiplicar.",
 m:"for (início; condição; passo) · . junta · * multiplica."}
];

const X=(t,s,q,c,w,x,h,e,m,o)=>Object.assign({t,s,q,c,w,x,h,e,m},o||{});
const Z1=K("html",`<html>
  <head>
    <title>Página</title>
  </head>
  <body>
    <p>Olá</p>
  </body>
</html>`);
const Z2=K("html",`<img src="foto.jpg">
<a href="loja.html">
  Loja
</a>`);
const Z3=K("css",`.q1 {
  background-color: ‹blue›;
  width: 100px;
  height: 100px;
}
.q2 {
  background-color: ‹red›;
  width: 100px;
  height: 100px;
}`);
const Z4=K("css",`.prod a {
  color: ‹darkred›;
}`);
const Z5=K("css",`.faixa {
  background-color: ‹darkblue›;
  color: ‹white›;
  text-align: center;
}`);
const Z6=K("html",`<div style="
  background-color: lightblue;
  width: 80px;
  height: 80px;
  border-radius: 12px;
"></div>`);
const Z7=K("js",`caixa.addEventListener("mouseover", function () {
  caixa.style.backgroundColor = "yellow";
});`);
const Z8=K("php",`<?php
$nome = "Pedro";
$total = 30;
echo "Olá, " . $nome . "! Total: " . $total;
?>`);
const Z9=K("php",`<?php
$cidade = "Rio";
if ($cidade == "Rio") {
  echo "Bem-vindo";
} else {
  echo "Outra cidade";
}
?>`);
const Z10=K("jsx",`const [n, setN] = useState(0);
<button onClick={() => setN(n + 1)}>
  {n}
</button>`);
const PV='<ul style="margin:0;padding-left:20px"><li>Mouse</li><li>Teclado</li><li>Monitor</li></ul>';
RAW.push(
X("html",'Assinale a alternativa que possui uma **TAG real** do HTML, com a **sintaxe correta** de abertura e fechamento.',"Qual alternativa está correta?",
 K("html",'<p>\n  parágrafo 1\n</p>'),[K("html",'<img>\n  src="abc.jpg"\n</img>'),K("html",'<title>\n  título\n<title>'),K("html",'<corpo>\n  texto\n</corpo>'),K("html",'<strong text="abc">')],
 ["O src virou texto; é atributo dentro da tag e img não tem fechamento.","O fechamento correto é </title>.","corpo não existe em HTML; o certo é body.","text não é atributo de strong e a tag não foi fechada."],
 "Confira se a tag existe, onde ficam os atributos e se o fechamento tem a barra.","p é a tag de parágrafo, abre e fecha corretamente.","Toda TAG abre e fecha; atributos ficam dentro da abertura."),
X("html",'Uma página precisa ter a **estrutura básica completa**, com **título** e **conteúdo visível**.',"Qual alternativa tem a estrutura HTML correta?",
 Z1,[R(Z1,["<head>","<header>"],["</head>","</header>"]),R(Z1,["  </body>\n",""]),R(Z1,["<title>","<title text=\""],["</title>","\">"]),R(Z1,["</title>","<title>"])],
 ["O certo é head, não header.","O body foi aberto e não fechado.","title não usa atributo text; o texto fica entre as tags.","O title foi aberto duas vezes; falta </title>."],
 "Veja a ordem html > head (title) + body e se tudo foi fechado.","html contém head (com title) e body (conteúdo), tudo fechado.","Estrutura: html > head (title) + body."),
X("html",'Na página, a **imagem deve carregar o arquivo indicado** e o texto **leva o usuário a outra página** ao ser clicado.',"Qual alternativa usa corretamente os atributos?",
 Z2,[R(Z2,["src=","href="],["href=\"loja","src=\"loja"]),R(Z2,["src=","source="]),K("html",`<img>
  src="foto.jpg"
</img>
<a href="loja.html">
  Loja
</a>`),R(Z2,["</a>","<a>"])],
 ["Troca src por href e href por src.","source não é atributo de img; o certo é src.","O src virou texto solto, fora da tag.","O link não foi fechado com </a>."],
 "Um atributo aponta o arquivo da imagem; outro aponta o destino do link.","img usa src; a usa href.","img = src; link = href."),
AF("html","Sobre **HTML5 e CSS3**, analise as afirmações:",
 ['O HTML5 permite áudio e vídeo **sem plugins externos**.','O HTML está atualmente na **versão 6**.','Uma página HTML **só existe** se tiver CSS.'],
 [1,0,0],["audio e video são tags nativas do HTML5.","a versão atual é o HTML5; não existe HTML 6.","o HTML funciona sem CSS; o CSS só dá a aparência."],
 "Pense no que o HTML faz sozinho e no que depende de CSS.","HTML5 = áudio/vídeo nativos; HTML funciona sem CSS."),
X("html",'Sobre as **características da linguagem HTML**, que é de **marcação**.',"Qual alternativa é verdadeira?",
 "O HTML não precisa de compilador e pode ser escrito até no Bloco de Notas.",
 ["Os arquivos HTML usam a extensão .asp.","O HTML só pode ser programado em IDEs avançadas.","O HTML permite comandos como If, Else e While.","O HTML usa seletores e propriedades na sua sintaxe."],
 ["A extensão é .html.","Qualquer editor de texto serve.","If e While são de linguagens de programação.","Seletores e propriedades são do CSS."],
 "Marcação não é programação nem estilo.","HTML marca o conteúdo; roda direto no navegador, sem compilar.","HTML = marcação, sem compilador."),
X("css",'Em uma **página sem CSS no cabeçalho**, a linha abaixo liga o HTML a um arquivo.',"Sobre o uso do CSS neste código, qual alternativa é verdadeira?",
 "É CSS externo, no arquivo estilo.css indicado em href.",
 ["É CSS externo, em um arquivo chamado stylesheet.","É CSS interno, escrito dentro da tag head.","É CSS inline, escrito dentro de uma tag.","Não há CSS sendo usado nessa página."],
 ["stylesheet é o valor de rel, não o nome do arquivo.","CSS interno usa a tag style.","Inline usa o atributo style.","O link carrega o arquivo de estilo."],
 "Procure o nome do arquivo no atributo que indica o endereço.","link + href carrega um CSS externo.","Arquivo CSS? Olhe o href do link.",
 {k:["html",'<link\n  rel="stylesheet"\n  href="estilo.css"\n>']}),
AF("css","Sobre as **formas de usar CSS**, analise as afirmações:",
 ['No CSS **inline** as regras ficam no cabeçalho, dentro da tag <code>&lt;style&gt;</code>.','No CSS **interno** as regras são definidas no cabeçalho do HTML.','No CSS **externo** as regras ficam em um arquivo separado.'],
 [0,1,1],["inline fica dentro da tag, no atributo style.","interno usa style no head.","externo é um arquivo .css."],
 "Compare onde cada tipo de CSS é escrito.","Inline = na tag; interno = no head; externo = arquivo .css."),
X("css",'Dois **quadrados de 100px por 100px**: o primeiro com **fundo azul** e o segundo com **fundo vermelho**.',"Qual código CSS reproduz esse resultado?",
 Z3,[R(Z3,[/background-color/g,"color"]),R(Z3,[/100px/g,"100cm"]),R(Z3,[/^\./gm,""]),R(Z3,[/height/g,"weight"])],
 ["color muda a letra, não o fundo.","cm no lugar de px: os quadrados ficariam enormes.","Sem o ponto não é seletor de classe.","weight não existe; o certo é height."],
 "Veja se a propriedade pinta o fundo e a unidade das medidas.","background-color pinta o fundo; width e height dão o tamanho em px.","fundo = background-color; tamanho = width/height.",
 {v:'<div style="display:flex;gap:10px"><div style="background:blue;width:100px;height:100px"></div><div style="background:red;width:100px;height:100px"></div></div>',k:["html",'<div class="q1"></div>\n<div class="q2"></div>']}),
X("css",'Cada produto fica em uma caixa (<b>prod</b>). **Somente os links de dentro das caixas** devem ficar vermelho-escuro; o link de contato **não muda**.',"Qual seletor CSS faz isso?",
 Z4,[K("css",'.prod {\n  color: ‹darkred›;\n}'),K("css",'a {\n  color: ‹darkred›;\n}'),K("css",'prod a {\n  color: ‹darkred›;\n}'),K("css",'.a .prod {\n  color: ‹darkred›;\n}')],
 ["Pinta o texto da caixa toda, não só o link.","Atinge todos os links, inclusive o de contato.","Sem o ponto, prod é seletor de elemento.","A ordem está invertida: seria um prod dentro de a."],
 "Quem fica dentro de quem? Observe o ponto e a ordem dos seletores.","Seletor descendente: .prod a atinge links dentro de .prod.","Classe = ponto; descendente = espaço.",
 {v:'<div style="border:2px solid green;padding:4px 8px;margin-bottom:6px">Produto 1 <a href="#" style="color:darkred">ver</a></div><div style="border:2px solid green;padding:4px 8px;margin-bottom:6px">Produto 2 <a href="#" style="color:darkred">ver</a></div><a href="#">Contato</a>',k:["html",'<div class="prod">\n  <p>Produto 1</p>\n  <a href="#">ver</a>\n</div>']}),
X("css",'O espaço **interno entre o texto e a borda** da caixa precisa aumentar, sem mudar o espaço **fora** dela.',"Qual propriedade CSS faz isso?",
 "padding","margin|border-radius|width|text-align".split("|"),
 ["margin é o espaço externo da caixa.","border-radius arredonda cantos.","width muda a largura.","text-align alinha o texto."],
 "Interno ou externo? Pense em onde fica o espaço.","padding = espaço interno; margin = espaço externo.","padding = dentro; margin = fora.",
 {v:'<div style="border:2px solid #333;padding:20px;display:inline-block;background:#e3f2fd">Texto</div>'}),
X("css",'A faixa abaixo tem **fundo azul-escuro**, **letras brancas** e texto **centralizado**.',"Qual CSS reproduz a faixa?",
 Z5,[R(Z5,["background-color: ‹darkblue›;\n  color: ‹white›;","color: ‹darkblue›;\n  background-color: ‹white›;"]),R(Z5,["center","middle"]),R(Z5,["text-align","align"]),R(Z5,["color: ‹white›","font-color: ‹white›"])],
 ["Troca fundo e letra.","middle não é valor de text-align.","align não existe; o certo é text-align.","font-color não existe; o certo é color."],
 "Diferencie fundo de cor da fonte e confira o nome das propriedades.","background-color = fundo; color = texto; text-align: center centraliza.","fundo = background-color; texto = color.",
 {v:'<div style="background:darkblue;color:#fff;text-align:center;padding:6px">PROMOÇÃO</div>'}),
X("css",'A caixa azul-clara de 80px por 80px precisa ter **cantos arredondados**, usando CSS **dentro da própria tag**.',"Qual alternativa cria essa div?",
 Z6,[R(Z6,["border-radius: 12px","border: 12px"]),K("html",'<div> style="\n  background-color: lightblue;\n  width: 80px;\n  height: 80px;\n  border-radius: 12px;\n"</div>'),R(Z6,["style=","class="]),R(Z6,["border-radius","border-round"])],
 ["border define a borda, não arredonda.","O > fecha a tag antes do style.","class não recebe regras de CSS.","border-round não existe."],
 "Qual propriedade arredonda e onde o style precisa ficar?","border-radius dentro do atributo style.","Arredondar = border-radius.",
 {v:'<div style="background:lightblue;width:80px;height:80px;border-radius:12px"></div>'}),
AF("js","Sobre os **eventos do JavaScript**, analise as afirmações:",
 ['O evento <b>change</b> ocorre quando o **valor de um campo é alterado**.','O evento <b>load</b> ocorre quando o usuário **passa o mouse** sobre um elemento.','O evento <b>submit</b> ocorre quando um **formulário é enviado**.'],
 [1,0,1],["change dispara ao mudar o valor.","load dispara quando a página carrega; mouseover é o do mouse.","submit é o envio do formulário."],
 "Associe cada evento ao acontecimento que o dispara.","Evento = o que aconteceu: change, load, submit."),
X("js",'Quando o **mouse passar por cima da caixa**, o fundo dela deve ficar amarelo.',"Qual trecho JavaScript faz isso?",
 Z7,[R(Z7,['"mouseover"','"click"']),R(Z7,['"mouseover"','"keydown"']),R(Z7,['"mouseover"','"load"']),R(Z7,['"mouseover"','"dblclick"'])],
 ["click é o clique.","keydown é tecla pressionada.","load é o carregamento da página.","dblclick é o clique duplo."],
 "Identifique o acontecimento que dispara a função.","mouseover dispara ao passar o mouse sobre o elemento.","mouseover = mouse por cima.",
 {v:'<div style="width:80px;height:50px;background:yellow;border:1px solid #333"></div>'}),
X("js",'O JavaScript é muito usado no **front-end** para tornar páginas **interativas**.',"Qual alternativa descreve corretamente o JavaScript?",
 "Executa funções no navegador em resposta a eventos, como um clique ou uma tecla.",
 ["Define cores, bordas e espaçamentos das páginas.","É uma linguagem de marcação usada para criar tags.","É executado somente no servidor, como o PHP.","Substitui o HTML na estrutura da página."],
 ["Isso é papel do CSS.","Isso é o HTML.","JavaScript roda no navegador.","JavaScript complementa o HTML."],
 "Pense em quem estrutura, quem estiliza e quem reage.","JavaScript dá comportamento: reage a eventos.","HTML = estrutura; CSS = aparência; JS = comportamento."),
AF("php","Sobre o **PHP**, analise as afirmações:",
 ['Os arquivos PHP têm extensão <b>.html</b>.','O código PHP é **interpretado pelo servidor** e o navegador recebe HTML.','O PHP fica entre as marcas <code>&lt;?php ?&gt;</code>.'],
 [0,1,1],["a extensão é .php.","o servidor processa e devolve o HTML.","as tags de abertura e fechamento delimitam o código."],
 "Onde o código roda e como o arquivo é identificado.","PHP = servidor, <?php ?>, extensão .php."),
X("php",'O sistema deve **mostrar o nome e o total** juntando textos e variáveis, e a página exibe o resultado abaixo.',"Qual código PHP está correto?",
 Z8,[R(Z8,[/ \. /g," + "]),R(Z8,["$total = 30;","$total = 30"]),R(Z8,["<?php","<php"]),R(Z8,['" . $nome','" . nome'])],
 ["+ não junta textos em PHP; use o ponto.","Falta o ponto e vírgula depois de 30.","A abertura correta é <?php.","Falta o $ na variável nome."],
 "Observe como o texto é concatenado e como as variáveis começam.","Ponto concatena; $ marca variável; ; encerra comando.","PHP: . junta · $ variável · ; fim.",
 {v:'<p style="margin:0">Olá, Pedro! Total: 30</p>'}),
X("php",'O sistema deve **verificar se a cidade é igual a Rio** e, **caso contrário**, mostrar outra mensagem.',"Qual código PHP está correto e sem erros de sintaxe?",
 Z9,[R(Z9,["$cidade =","String $cidade ="]),R(Z9,["$cidade == ","$cidade = "]),R(Z9,['"Bem-vindo";','"Bem-vindo"']),R(Z9,["$cidade =","var $cidade ="])],
 ["String antes da variável não existe em PHP.","= atribui; para comparar usa-se ==.","Falta o ponto e vírgula.","var não é usado assim em PHP."],
 "Compara ou atribui? Confira $, == e ;.","if com == compara; chaves e ; corretos.","== compara, = atribui.",
 {v:'<div class="m-ok">Bem-vindo</div>'}),
X("ang",'O Angular é um framework do **Google**, usado para **aplicações de uma única página**.',"Qual alternativa traz características corretas?",
 "Usa SPA, tem o TypeScript como base e usa HTML e CSS nos componentes.",
 ["Usa SPA, mas exclusivamente JavaScript e sem HTML.","Cria só aplicações Back-End e não usa CSS.","Não usa componentes, só diretivas.","Serve apenas para aplicações mobile."],
 ["A base é TypeScript e usa HTML.","É front-end e usa CSS.","É baseado em componentes.","Serve para Web, Desktop e Mobile."],
 "Pense na linguagem principal e no tipo de aplicação.","Angular: SPA + TypeScript + HTML/CSS nos componentes.","Angular = SPA + TypeScript."),
X("ang",'A lista abaixo deve **repetir um item para cada produto** do array <code>produtos</code> definido no TypeScript.',"Qual template usa a diretiva corretamente?",
 K("html",'<li *ngFor="let p of produtos">\n  {{ p }}\n</li>'),
 [K("html",'<li *ngIf="let p of produtos">\n  {{ p }}\n</li>'),K("html",'<li ngFor="let p of produtos">\n  {{ p }}\n</li>'),K("html",'<li *ngFor="p in produtos">\n  {{ p }}\n</li>'),K("html",'<li [ngClass]="produtos">\n  {{ p }}\n</li>')],
 ["ngIf cria ou remove, não repete.","Falta o asterisco da diretiva estrutural.","A sintaxe correta é let p of produtos.","ngClass altera classe CSS."],
 "Repetir elementos de um array é papel de qual diretiva?","*ngFor repete o elemento para cada item.","ngFor repete · ngIf cria/remove · ngClass estilo.",
 {v:PV}),
X("ang",'O texto <b>Bem-vindo</b> só deve existir na tela se a variável <code>logado</code> for verdadeira. O elemento deve ser **criado ou removido conforme a condição**.',"Qual template está correto?",
 K("html",'<p *ngIf="logado">\n  Bem-vindo\n</p>'),
 [K("html",'<p ngIf="logado">\n  Bem-vindo\n</p>'),K("html",'<p *ngFor="logado">\n  Bem-vindo\n</p>'),K("html",'<p [ngClass]="logado">\n  Bem-vindo\n</p>'),K("html",'<p *ngIf: "logado">\n  Bem-vindo\n</p>')],
 ["Falta o asterisco.","ngFor repete, não condiciona.","ngClass muda classe, não cria o elemento.","Dois-pontos não é sintaxe do Angular."],
 "Criar ou remover? Ou só mudar a aparência?","*ngIf cria/remove o elemento conforme a condição.","ngIf = existe ou não.",
 {v:'<p style="margin:0">Bem-vindo</p>'}),
X("rea",'Um contador mostra um número que **muda a cada clique**, e o componente precisa guardar esse valor **internamente**.',"Qual recurso do React guarda esse dado?",
 "O state, criado com useState.",["As props, recebidas do componente pai.","Uma variável global do navegador.","O Node.js, instalado no ambiente.","O CSS do componente."],
 ["Props vêm de fora e não são alteradas pelo componente.","Variável global não atualiza a tela.","Node.js é ambiente de desenvolvimento.","CSS cuida da aparência."],
 "Dado de dentro ou dado recebido de fora?","state guarda dados internos que mudam.","props = de fora; state = de dentro."),
X("rea",'Ao clicar no botão, o número deve **aumentar de 1 em 1** e a tela deve atualizar.',"Qual código React está correto?",
 Z10,[R(Z10,["{() => setN(n + 1)}","{setN(n + 1)}"]),R(Z10,["{() => setN(n + 1)}",'"setN(n + 1)"']),R(Z10,["const [n, setN] = useState(0)","const n = useState(0)"]),R(Z10,["setN(n + 1)","n = n + 1"])],
 ["Executa setN ao renderizar, não no clique.","onClick recebe função entre chaves, não string.","useState devolve valor e setter em array.","Alterar n direto não atualiza a tela; use setN."],
 "Quem atualiza o state e como a função chega ao onClick.","useState + setter dentro de uma função no onClick.","State muda só pelo setter.",
 {v:'<button class="m-b">3</button>'}),
AF("rea","Sobre o **React**, analise as afirmações:",
 ['O React é um **framework back-end**.','O React usa **JSX**, parecido com HTML.','O React permite criar **componentes reutilizáveis**.'],
 [0,1,1],["o React é de interface (front-end).","JSX mistura JavaScript e marcação.","componentes são reutilizados com props."],
 "O React cuida de qual parte da aplicação?","React = front-end, JSX, componentes.")
);

const why=q=>`<div class="simple-explanation"><p><b>Entenda:</b> ${q.e||'A alternativa correta é a que corresponde ao conceito apresentado no enunciado.'}</p><div class="macete-badge"><b>Dica:</b> ${q.m||'Leia o enunciado e confira a função de cada elemento.'}</div></div>`;
const HN=["Tabela = linhas e células. <code>&lt;tr&gt;</code> é a linha e <code>&lt;td&gt;</code> é cada célula <b>dentro</b> da linha. Tudo que abre precisa fechar, e a borda se escreve <code>border=\"1\"</code>.", "Imagem usa <code>src</code> e link usa <code>href</code> (<i>src</i> = fonte da imagem; <i>href</i> = destino do link). Teste cada afirmação (I, II, III) separadamente.", "Classe começa com ponto (<code>.top</code>). <code>background-color</code> pinta o fundo e <code>color</code> pinta a letra. Confira o nome de cada propriedade, letra por letra.", "Classe leva ponto na frente; tag (como <code>td</code>) não leva. Para pintar o <b>fundo</b> use <code>background-color</code>; <code>color</code> pinta só a letra.", "O clique se chama <code>click</code>. E o JavaScript precisa receber a função <b>sem executá-la na hora</b>: ela fica dentro de <code>function () { ... }</code>.", "O PHP trabalha no servidor, como um cozinheiro na cozinha: o navegador só recebe o prato pronto (HTML), nunca a receita (o código PHP).", "Em PHP toda variável começa com <code>$</code> e todo comando termina com <code>;</code>. Para \"maior ou igual\" escreve-se <code>&gt;=</code> (o <code>=</code> sozinho guarda valor, não compara).", "O <code>for</code> tem 3 partes separadas por ponto e vírgula <code>;</code>. Para juntar textos o PHP usa o ponto <code>.</code>, não o <code>+</code>. Variável leva <code>$</code>.", "Analise uma afirmação por vez. <code>ngIf</code> mostra ou esconde um elemento; <code>ngFor</code> repete; <code>ngClass</code> muda a classe CSS.", "Para enviar o valor de uma variável, coloque colchetes só em volta do nome: <code>[cor]=\"corPai\"</code>. Eles ficam <b>dentro</b> da tag.", "<code>props</code> são os dados que chegam de fora, enviados pelo componente pai, como um recado entregue ao componente.", "Teste cada afirmação sozinha. React é para o Front-End (a tela). <code>props</code> vêm de fora; <code>state</code> fica guardado dentro do componente.", "Veja 3 detalhes: variável começa com <code>$</code>; \"maior ou igual\" é <code>&gt;=</code>; cada comando termina com <code>;</code>. Texto se junta com ponto <code>.</code>.", "Mesma regra do <code>for</code>: 3 partes separadas por <code>;</code> e textos juntos com ponto <code>.</code>. Na conta, multiplicar é <code>*</code>, não a letra x.", "Toda tag abre e fecha com o <b>mesmo nome</b>: <code>&lt;p&gt;</code> ... <code>&lt;/p&gt;</code>. O fechamento tem a barra <code>/</code>, e a tag precisa existir de verdade.", "Ordem da página: <code>html</code> guarda tudo; dentro dele vem o <code>head</code> (com o <code>title</code>) e depois o <code>body</code> (o que aparece). Tudo que abre, fecha.", "Imagem carrega o arquivo com <code>src</code>; link leva a outra página com <code>href</code>. Veja também se o <code>&lt;a&gt;</code> foi fechado com <code>&lt;/a&gt;</code>.", "Analise uma afirmação por vez. O HTML5 já traz áudio e vídeo prontos, e uma página HTML funciona mesmo sem CSS (só fica sem estilo).", "HTML é só <b>marcação</b> (tags): não é linguagem de programação, então não tem If/While nem compilador. Pode ser escrito até no Bloco de Notas.", "Olhe a tag <code>&lt;link&gt;</code>: o <code>href</code> mostra o arquivo CSS. Se o CSS está num arquivo separado, ele é <b>externo</b>.", "Inline = dentro da própria tag; interno = dentro da tag <code>&lt;style&gt;</code> no cabeçalho; externo = arquivo <code>.css</code> separado. Confira o que cada afirmação diz.", "Fundo = <code>background-color</code>. Tamanho = <code>width</code> (largura) e <code>height</code> (altura), em <code>px</code>. Classe começa com ponto.", "O espaço entre dois seletores quer dizer \"dentro de\": <code>.prod a</code> = links <b>dentro</b> de <code>.prod</code>. Primeiro vem o de fora, depois o de dentro.", "<code>padding</code> é o espaço <b>dentro</b> da caixa (entre o texto e a borda), como uma almofada. <code>margin</code> é o espaço <b>fora</b>.", "Fundo = <code>background-color</code>; letra = <code>color</code>; centralizar o texto = <code>text-align: center</code>. Veja se fundo e letra não foram trocados.", "Cantos arredondados = <code>border-radius</code>. CSS dentro da própria tag vai no atributo <code>style=\"...\"</code>, com tudo entre as aspas.", "Cada evento tem um gatilho: <code>change</code> = o valor mudou; <code>load</code> = a página carregou; <code>submit</code> = o formulário foi enviado.", "<code>mouseover</code> = mouse por cima; <code>click</code> = clique; <code>dblclick</code> = dois cliques; <code>keydown</code> = tecla apertada. Veja qual combina com o enunciado.", "JavaScript é o \"comportamento\" da página: reage a ações, como um clique ou uma tecla, no navegador. HTML = estrutura; CSS = aparência.", "O PHP roda no servidor, o código fica entre <code>&lt;?php</code> e <code>?&gt;</code>, e o arquivo termina em <code>.php</code>. Teste cada afirmação sozinha.", "Para juntar textos e variáveis o PHP usa o ponto <code>.</code>, não o <code>+</code>. Variável leva <code>$</code>, comando termina com <code>;</code>, e a abertura é <code>&lt;?php</code>.", "Para comparar use <code>==</code> (o <code>=</code> guarda valor). Em PHP não se escreve o tipo da variável: só <code>$cidade</code>. Confira o <code>;</code> no fim.", "Angular é do Google, faz SPA (página única), tem o TypeScript como base e cada componente usa HTML e CSS.", "Para repetir um item para cada elemento da lista use <code>*ngFor</code> (com asterisco), no formato <code>let item of lista</code>.", "<code>*ngIf</code> mostra o elemento só se a condição for verdadeira; se for falsa, ele some. Precisa do asterisco e do <code>=</code> com aspas.", "Dado que fica dentro do componente e muda = <code>state</code> (criado com <code>useState</code>). Dado que vem de fora = <code>props</code>.", "O <code>state</code> só muda pela função de atualizar (<code>setN</code>). E o <code>onClick</code> recebe uma função entre chaves <code>{}</code>, sem aspas e sem chamar na hora.", "React cuida da parte que a pessoa vê (Front-End), usa JSX e cria componentes reutilizáveis."];
const RAW_QUESTIONS=RAW.map((r,n)=>{
  const p=(n*3+1)%5,o=r.w.slice(),x=r.x.map(e=>e.replace(/<(\/?[a-z0-9-]+)>/gi,'&lt;$1&gt;'));
  o.splice(p,0,r.c);x.splice(p,0,'');
  const topic=TOP[r.t]?.n||r.t;
  const clues=(r.s.match(/\*\*(.+?)\*\*/g)||[]).map(s=>s.slice(2,-2).replace(/<[^>]+>/g,'').trim()).filter(Boolean);
  return {t:r.t,s:r.s,q:r.q,o:o.map(FO),x,m:r.m,a:p,h:HN[n]||r.h,e:r.e,v:r.v,k:r.k,n:null,
    id:'base-'+String(n+1).padStart(3,'0'),topic,kind:'normal',origin:'variante',pdf:'Banco anterior do simulado',sourceQuestion:null,difficulty:'médio',type:'objetiva normal',
    clues,clueReason:'As expressões grifadas delimitam o conceito ou a condição que deve ser interpretada.',
    hints:[HN[n]||r.h||'Leia novamente o trecho destacado no enunciado.',r.e||'Relacione a pista ao conceito principal da questão.',r.m||'Elimine as opções que contradizem a sintaxe ou o comportamento descrito.']};
});
// Origem temática das questões que já existiam no banco anterior.
// Elas são VARIANTES INSPIRADAS, não cópias literais das questões das provas.
const BASE_QUESTION_SOURCES={
  "base-001":{groups:["AV2 (DIA 1)","AV2 (2ª CH)"],refs:"AV2 Sábado Q11; 2ª CH Q6"},
  "base-002":{groups:["AV2 (DIA 2)","AV2 (2ª CH)"],refs:"AV2 Dia 2 Q8; 2ª CH Q8"},
  "base-003":{groups:["AV2 (DIA 1)"],refs:"AV2 Sábado Q3"},
  "base-004":{groups:["AV2 (2ª CH)"],refs:"2ª CH Q2"},
  "base-005":{groups:["AV2 (DIA 2)"],refs:"AV2 Dia 2 Q5 (exemplo de addEventListener com click)"},
  "base-006":{groups:["AV2 (2ª CH)"],refs:"2ª CH Q9"},
  "base-007":{groups:["AV2 (DIA 1)"],refs:"AV2 Sábado Q6"},
  "base-008":{groups:["AV2 (DIA 2)"],refs:"AV2 Dia 2 Q12"},
  "base-009":{groups:["AV2 (DIA 1)","AV2 (DIA 2)","AV2 (2ª CH)"],refs:"AV2 Sábado Q1 e Q8; AV2 Dia 2 Q8; 2ª CH Q4"},
  "base-010":{groups:["AV2 (2ª CH)"],refs:"2ª CH Q10"},
  "base-011":{groups:["AV2 (2ª CH)"],refs:"2ª CH Q11"},
  "base-012":{groups:["AV2 (DIA 2)","AV2 (2ª CH)"],refs:"AV2 Dia 2 Q3; 2ª CH Q1"},
  "base-013":{groups:["AV2 (DIA 1)"],refs:"AV2 Sábado Q6"},
  "base-014":{groups:["AV2 (DIA 2)"],refs:"AV2 Dia 2 Q12"},
  "base-015":{groups:["AV2 (DIA 2)","AV2 (2ª CH)"],refs:"AV2 Dia 2 Q4; 2ª CH Q8"},
  "base-016":{groups:["AV2 (DIA 2)","AV2 (2ª CH)"],refs:"AV2 Dia 2 Q1; 2ª CH Q8"},
  "base-017":{groups:["AV2 (DIA 2)","AV2 (2ª CH)"],refs:"AV2 Dia 2 Q1 e Q4; 2ª CH Q8"},
  "base-018":{groups:["AV2 (2ª CH)"],refs:"2ª CH Q5"},
  "base-019":{groups:["AV2 (DIA 1)","AV2 (DIA 2)"],refs:"AV2 Sábado Q2; AV2 Dia 2 Q6"},
  "base-020":{groups:["AV2 (DIA 2)","AV2 (2ª CH)"],refs:"AV2 Dia 2 Q9; 2ª CH Q3"},
  "base-021":{groups:["AV2 (DIA 1)","AV2 (DIA 2)"],refs:"AV2 Sábado Q7; AV2 Dia 2 Q9"},
  "base-022":{groups:[],refs:"Tema de CSS (cores e fundos); sem questão equivalente direta identificada nos três PDFs."},
  "base-023":{groups:["AV2 (2ª CH)"],refs:"2ª CH Q2 (seletores de elemento e classe)"},
  "base-024":{groups:[],refs:"Tema de CSS (box model: padding e margem); sem questão equivalente direta identificada nos três PDFs."},
  "base-025":{groups:["AV2 (DIA 1)","AV2 (DIA 2)"],refs:"AV2 Sábado Q3; AV2 Dia 2 Q7"},
  "base-026":{groups:["AV2 (2ª CH)"],refs:"2ª CH Q12"},
  "base-027":{groups:["AV2 (DIA 1)","AV2 (DIA 2)"],refs:"AV2 Sábado Q4; AV2 Dia 2 Q5"},
  "base-028":{groups:["AV2 (DIA 1)","AV2 (DIA 2)"],refs:"AV2 Sábado Q4; AV2 Dia 2 Q5 (lista de eventos, incluindo mouseover)"},
  "base-029":{groups:["AV2 (DIA 1)","AV2 (DIA 2)"],refs:"AV2 Sábado Q4; AV2 Dia 2 Q5 (eventos e interatividade)"},
  "base-030":{groups:["AV2 (2ª CH)"],refs:"2ª CH Q9"},
  "base-031":{groups:["AV2 (DIA 2)"],refs:"AV2 Dia 2 Q12 (concatenação no laço for)"},
  "base-032":{groups:["AV2 (DIA 1)"],refs:"AV2 Sábado Q6"},
  "base-033":{groups:["AV2 (DIA 2)"],refs:"AV2 Dia 2 Q10"},
  "base-034":{groups:["AV2 (DIA 1)","AV2 (DIA 2)"],refs:"AV2 Sábado Q8; AV2 Dia 2 Q8"},
  "base-035":{groups:["AV2 (DIA 1)","AV2 (DIA 2)"],refs:"AV2 Sábado Q8; AV2 Dia 2 Q8"},
  "base-036":{groups:["AV2 (2ª CH)"],refs:"2ª CH Q11 (distinção entre props e estado interno)"},
  "base-037":{groups:["AV2 (2ª CH)"],refs:"2ª CH Q11 (distinção entre props e estado interno)"},
  "base-038":{groups:["AV2 (DIA 2)","AV2 (2ª CH)"],refs:"AV2 Dia 2 Q3; 2ª CH Q1"}
};
RAW_QUESTIONS.forEach(q=>{
  const source=BASE_QUESTION_SOURCES[q.id]||{groups:[],refs:"Banco anterior do simulado; fonte específica não identificada."};
  q.sourceGroups=source.groups;
  q.sourceQuestion=source.refs;
  q.pdf="Banco anterior do simulado (variante inspirada)";
});

// IDs permanentes também para o banco anterior: a correção usa IDs, nunca letras/posições.
RAW_QUESTIONS.forEach(q=>{
  q.baseOptions=q.o.map((html,k)=>({id:q.id+'-option-'+String(k+1),html,reason:q.x[k]||''}));
  q.correctOptionId=q.baseOptions[q.a].id;
  q.type='objetiva normal';
});
const PDF_QUESTIONS=[{"id":"pdf-sat-ang-components","t":"ang","topic":"Angular: componentes","origin":"original","pdf":"ADF — AV2 Sábado; ADF — 2CH","sourceQuestion":"AV2 Sábado, Q1; 2CH, Q4","difficulty":"fácil","s":"O Angular permite criar **partes reutilizáveis da interface**. Um componente representa um **conteúdo exibido na tela** e reúne a lógica e a apresentação. Qual alternativa descreve corretamente sua composição?","q":"Como é formado um componente Angular, conforme a prova?","correct":{"text":"Uma classe escrita em TypeScript e um template escrito em HTML, podendo ter também CSS."},"wrong":[{"text":"Um arquivo JavaScript único que reúne obrigatoriamente HTML e CSS.","reason":"A classe do componente Angular é escrita em TypeScript; a estrutura visual fica no template."},{"text":"Uma classe JavaScript e um template escrito somente em CSS.","reason":"CSS define a aparência, mas o template do componente é escrito em HTML."},{"text":"Um arquivo HTML sem lógica e sem possibilidade de estilo próprio.","reason":"O componente também possui uma classe TypeScript para sua lógica e pode ter CSS."},{"text":"Uma função PHP que retorna o conteúdo da página.","reason":"PHP é uma tecnologia diferente; não é a composição de um componente Angular."}],"hints":["Observe a linguagem associada à classe do componente.","Separe a responsabilidade da classe, do template e do estilo.","Elimine opções que trocam TypeScript por JavaScript ou confundem CSS com template."],"e":"O gabarito dos PDFs define o componente Angular como uma classe TypeScript ligada a um template HTML, com CSS opcional.","m":"Angular: classe TypeScript + template HTML + CSS opcional.","clues":["classe","TypeScript","template HTML"],"clueReason":"Esses termos indicam as três partes centrais da composição de um componente."},{"id":"pdf-sat-html-markup","t":"html","topic":"HTML: linguagem de marcação","origin":"original","pdf":"ADF — AV2 Sábado","sourceQuestion":"Q2","difficulty":"fácil","s":"Entre as linguagens usadas no desenvolvimento web, há uma **linguagem de marcação** utilizada para construir páginas, que **não necessita de compilador** e pode ser escrita em um editor simples, como o Bloco de Notas.","q":"A descrição se refere a qual linguagem?","correct":{"text":"HTML."},"wrong":[{"text":"CSS.","reason":"CSS é usado para definir a apresentação visual, não para marcar a estrutura do conteúdo."},{"text":"Angular.","reason":"Angular é um framework de desenvolvimento front-end."},{"text":"ASP.NET.","reason":"ASP.NET é uma tecnologia de desenvolvimento de aplicações, não a linguagem de marcação descrita."},{"text":"PHP.","reason":"PHP é uma linguagem de programação executada no servidor."}],"hints":["Observe a expressão “linguagem de marcação”.","Pense na tecnologia que define a estrutura das páginas web.","CSS cuida do estilo; JavaScript do comportamento; PHP do servidor."],"e":"HTML é a linguagem de marcação usada para estruturar páginas web e pode ser escrita em um editor de texto simples.","m":"Marcação e estrutura da página = HTML.","clues":["linguagem de marcação","não necessita de compilador","editor simples"],"clueReason":"As expressões descrevem diretamente a função e o modo de escrita do HTML."},{"id":"pdf-sat-css-strong-bg","t":"css","topic":"CSS e HTML: interpretação de estilo","origin":"original","pdf":"ADF — AV2 Sábado","sourceQuestion":"Q5","difficulty":"fácil","s":"Analise o trecho: <code>strong { background-color: green; }</code>. **No corpo da página**, **aparece** <code>&lt;p&gt;Front-&lt;strong&gt;End&lt;/strong&gt;&lt;/p&gt;</code>.","q":"Qual resultado será exibido?","correct":{"text":"“Front-End”, com “End” em negrito e fundo verde."},"wrong":[{"text":"“Front-End”, com “End” em negrito e letras verdes.","reason":"A regra usa background-color, que muda o fundo, não a cor da fonte."},{"text":"Todo o parágrafo “Front-End” ficará em negrito.","reason":"O seletor strong aplica o estilo apenas ao conteúdo dentro da tag strong."},{"text":"O fundo de toda a página ficará verde.","reason":"A regra seleciona strong, não body nem a página inteira."},{"text":"A palavra “End” desaparecerá, pois strong oculta o texto.","reason":"strong destaca o texto em negrito; não remove o conteúdo."}],"hints":["Localize qual elemento HTML é selecionado pela regra.","Diferencie background-color de color.","A regra não seleciona p nem body; observe somente o conteúdo dentro de strong."],"e":"O seletor strong atinge apenas “End”. A propriedade background-color pinta o fundo de verde, enquanto a tag strong já apresenta o texto em negrito.","m":"strong = negrito; background-color = fundo; color = texto.","clues":["strong","background-color","End"],"clueReason":"A tag indica qual trecho recebe o estilo; a propriedade indica que o verde será aplicado ao fundo."},{"id":"pdf-sat-php-if","t":"php","topic":"PHP: condicionais if","origin":"original","pdf":"ADF — AV2 Sábado","sourceQuestion":"Q6","difficulty":"médio","s":"Uma aplicação PHP deve verificar se <code>$nome</code> é **igual a “João”**. Se for, deve exibir “ok”; **caso contrário**, deve exibir “erro”.","q":"Qual trecho apresenta uma declaração correta e sem erros de sintaxe?","correct":{"lang":"php","code":"<?php\n$nome = \"João\";\nif ($nome == \"João\") {\n  echo \"ok\";\n} else {\n  echo \"erro\";\n}\n?>"},"wrong":[{"lang":"php","code":"<?php\nString $nome = \"João\";\nif ($nome == \"João\") {\n  echo \"ok\";\n} else {\n  echo \"erro\";\n}\n?>","reason":"PHP não declara a variável dessa forma com o tipo String antes do nome."},{"lang":"php","code":"<?php\n$nome = \"João\";\nif ($nome = \"João\") {\n  echo \"ok\";\n} else {\n  echo \"erro\";\n}\n?>","reason":"O sinal = atribui um valor; para comparar igualdade nesse exercício, use ==."},{"lang":"php","code":"<?php\n$nome = \"João\";\nif ($nome == \"João\") {\n  echo \"ok\"\n} else {\n  echo \"erro\";\n}\n?>","reason":"Faltam ponto e vírgula depois dos comandos echo."},{"lang":"php","code":"<?php\n$nome = \"João\";\nif ($nome == \"João\") {\n  echo \"ok\";\n} else {\n  echo \"erro\";\n?>","reason":"O bloco iniciado por if precisa ter suas chaves fechadas antes do fechamento do PHP."}],"hints":["Confira o símbolo usado para comparar os valores.","Em PHP, atribuição e comparação têm símbolos diferentes.","Verifique também o cifrão, os ponto e vírgulas e o fechamento das chaves."],"e":"O código correto declara $nome, compara com == e encerra cada echo com ponto e vírgula, mantendo os blocos entre chaves.","m":"PHP: $ identifica variável; == compara; = atribui; ; encerra instruções.","clues":["PHP","igual a","caso contrário"],"clueReason":"A condição pede comparação de igualdade e uma ramificação else para o caso contrário."},{"id":"pdf-sat-css-modes","t":"css","topic":"CSS: formas de utilização","origin":"original","pdf":"ADF — AV2 Sábado; ADF — AV2 Dia 2","sourceQuestion":"AV2 Sábado, Q7; AV2 Dia 2, Q9","difficulty":"fácil","s":"Sobre as formas de utilização do CSS, analise as afirmações: **I.** No CSS inline, as regras ficam dentro de uma tag HTML. **II.** No CSS interno, as regras ficam no cabeçalho do documento HTML. **III.** No CSS externo, as regras ficam em um documento separado.","q":"É correto o que se afirma em:","correct":{"text":"I, II e III."},"wrong":[{"text":"I e II, apenas.","reason":"A afirmação III também está correta: CSS externo fica em um arquivo separado."},{"text":"I e III, apenas.","reason":"A afirmação II está correta: CSS interno pode ser escrito na tag style dentro do head."},{"text":"II e III, apenas.","reason":"A afirmação I está correta: CSS inline usa o atributo style na própria tag HTML."},{"text":"III, apenas.","reason":"As três descrições correspondem às formas inline, interna e externa."}],"hints":["Compare onde cada regra de estilo fica escrita.","Inline fica na própria tag; interno fica no head; externo fica separado.","Confira se cada afirmação descreve o local correto do CSS."],"e":"As três afirmações correspondem às definições de CSS inline, interno e externo apresentadas nos PDFs.","m":"Inline = na tag; interno = no head; externo = arquivo .css.","clues":["inline","cabeçalho","documento separado"],"clueReason":"Cada expressão descreve o local de escrita de uma das três formas de CSS."},{"id":"pdf-sat-ang-directives","t":"ang","topic":"Angular: diretivas","origin":"original","pdf":"ADF — AV2 Sábado; ADF — AV2 Dia 2","sourceQuestion":"AV2 Sábado, Q8; AV2 Dia 2, Q8","difficulty":"médio","s":"Sobre as diretivas do Angular, analise: **I.** Existem diretivas estruturais e diretivas de atributo/estilo. **II.** ngIf altera a classe CSS do elemento conforme uma variável. **III.** ngFor cria/repite um elemento conforme a quantidade de itens de um array.","q":"É correto o que se afirma em:","correct":{"text":"I e III, apenas."},"wrong":[{"text":"I, II e III.","reason":"ngIf controla a existência do elemento; ngClass é que altera classes CSS."},{"text":"I e II, apenas.","reason":"A afirmação II confunde ngIf com ngClass, e a III está correta."},{"text":"II e III, apenas.","reason":"A afirmação I também está correta: há diretivas estruturais e de atributo."},{"text":"III, apenas.","reason":"A afirmação I também está correta."}],"hints":["Observe o que cada diretiva faz com o elemento.","ngIf condiciona a existência; ngFor repete; ngClass muda classes.","A afirmação II atribui ao ngIf uma função de estilo que pertence a outra diretiva."],"e":"I e III estão corretas. A afirmação II é falsa porque ngIf cria/remove elementos conforme uma condição; ngClass altera classes CSS.","m":"ngIf = existe ou não; ngFor = repetir; ngClass = classe CSS.","clues":["ngIf","classe CSS","ngFor","array"],"clueReason":"Os nomes das diretivas e a expressão “array” indicam as funções que precisam ser comparadas."},{"id":"pdf-sat-react-basics","t":"rea","topic":"React: características","origin":"original","pdf":"ADF — AV2 Sábado; ADF — 2CH","sourceQuestion":"AV2 Sábado, Q9; 2CH, Q1","difficulty":"médio","s":"Sobre o React, analise: **I.** É uma biblioteca de front-end, separada da implementação do back-end. **II.** Node.js normalmente é instalado no ambiente de desenvolvimento para programar em React. **III.** React não permite usar HTML e CSS em sua estrutura.","q":"É correto o que se afirma em:","correct":{"text":"I e II, apenas."},"wrong":[{"text":"I, apenas.","reason":"A afirmação II também é considerada correta no contexto da prova: Node.js é usado no ambiente de desenvolvimento."},{"text":"II e III, apenas.","reason":"A afirmação III é falsa: React utiliza JSX, semelhante a HTML, e CSS."},{"text":"I, II e III.","reason":"A afirmação III é falsa, pois o React usa JSX e CSS normalmente."},{"text":"III, apenas.","reason":"A afirmação III é falsa e as afirmações I e II são verdadeiras."}],"hints":["Separe o papel do React no front-end do ambiente de desenvolvimento.","Node.js é uma dependência comum das ferramentas; JSX e CSS fazem parte do desenvolvimento.","Desconfie da afirmação que diz que React não permite HTML/JSX e CSS."],"e":"I e II estão corretas conforme o gabarito das provas. A III é falsa: React usa JSX e CSS para construir interfaces.","m":"React = front-end + JSX; Node.js no ambiente de desenvolvimento.","clues":["front-end","Node.js","não permite usar HTML e CSS"],"clueReason":"Essas expressões orientam a distinguir o papel do React, as ferramentas de desenvolvimento e o JSX."},{"id":"pdf-sat-html-css-basics","t":"html","topic":"HTML e CSS: conceitos básicos","origin":"original","pdf":"ADF — AV2 Sábado","sourceQuestion":"Q10","difficulty":"médio","s":"Analise as afirmações da prova sobre HTML e CSS: **I.** HTML e CSS são linguagens de marcação que não precisam de compiladores. **II.** É impossível aplicar CSS sem uma página HTML. **III.** É impossível construir uma página HTML sem CSS. **IV.** Apenas com CSS3 foi possível incluir imagens, vídeos e áudios em páginas HTML.","q":"Segundo o gabarito comentado da AV2 Sábado, é correto o que se afirma em:","correct":{"text":"I e II, apenas."},"wrong":[{"text":"II e IV, apenas.","reason":"Não corresponde ao gabarito da prova, que marca I e II."},{"text":"I, II, III e IV.","reason":"III e IV são consideradas falsas no comentário da prova."},{"text":"II, III e IV, apenas.","reason":"III e IV são consideradas falsas no comentário da prova."},{"text":"I, II e III, apenas.","reason":"A afirmação III é considerada falsa no gabarito comentado."}],"hints":["Observe que a pergunta pede a resposta segundo a prova indicada.","O próprio gabarito do documento marca somente I e II.","Na revisão, compare a marcação do gabarito com a explicação conceitual do comentário."],"e":"O gabarito da AV2 Sábado registra a alternativa A (I e II, apenas). Atenção: a própria afirmativa I chama CSS de linguagem de marcação, enquanto CSS é tecnicamente uma linguagem de folhas de estilo; preservei aqui a marcação do documento e deixei a ressalva explícita.","m":"HTML estrutura; CSS estiliza. A marcação de I e II segue o gabarito da AV2 Sábado.","clues":["Segundo o gabarito","I e II"],"clueReason":"A expressão deixa claro que a pergunta está reproduzindo a marcação do documento-fonte, inclusive sua ressalva."},{"id":"pdf-sat-html-valid-syntax","t":"html","topic":"HTML: sintaxe e uso de tags","origin":"original","pdf":"ADF — AV2 Sábado","sourceQuestion":"Q11","difficulty":"médio","s":"HTML usa tags para marcar os elementos da página. Analise as estruturas apresentadas e identifique a única que utiliza **abertura, fechamento e aninhamento de tags corretamente**.","q":"Qual trecho apresenta a sintaxe HTML correta?","correct":{"lang":"html","code":"<html>\n  <head>\n    <title>Página</title>\n  </head>\n  <body>\n    <p><strong>Seja bem-vindo</strong></p>\n    <img src=\"cs.jpg\">\n    <p><a href=\"link.html\">Link</a></p>\n  </body>\n</html>"},"wrong":[{"lang":"html","code":"<html>\n  <head>\n    <title text=\"Página\">\n  </head>\n  <body>\n    <p>Seja bem-vindo</strong></p>\n  </body>\n</html>","reason":"title não usa atributo text para receber o título e há fechamento strong sem abertura correspondente."},{"lang":"html","code":"<html>\n  <head><title>Página</title></head>\n  <body>\n    <p><strong>Seja bem-vindo</strong></p>\n    <img>src=\"cs.jpg\"</img>\n  </body>\n</html>","reason":"O atributo src precisa ficar dentro da tag img; a imagem é um elemento vazio e não usa </img>."},{"lang":"html","code":"<html>\n  <header><title>Página</title></header>\n  <body>\n    <p>Seja bem-vindo</p>\n  </body>\n</html>","reason":"A estrutura usa head para metadados, não header; header é um elemento do conteúdo da página."},{"lang":"html","code":"<html>\n  <head><title>Página</title></head>\n  <body>\n    <p><a src=\"link.html\">Link</a></p>\n  </body>\n</html>","reason":"O atributo correto do link é href, não src."}],"hints":["Confira a estrutura html, head e body.","Verifique os atributos próprios de img e a.","img usa src; a usa href; elementos de texto precisam ser fechados corretamente."],"e":"O trecho correto usa head/title, coloca o conteúdo no body, fecha p e strong corretamente, usa src para a imagem e href para o link.","m":"HTML: html > head + body; img = src; link = a href.","clues":["sintaxe HTML correta","abertura, fechamento e aninhamento"],"clueReason":"A questão pede validar estrutura e fechamento, não apenas reconhecer uma tag isolada."},{"id":"pdf-day2-html-anchor","t":"html","topic":"HTML: tags e links","origin":"original","pdf":"ADF — AV2 Dia 2","sourceQuestion":"Q4","difficulty":"fácil","s":"O desenvolvimento de páginas HTML exige tags com atributos próprios. Para **criar um hiperlink** para outro endereço, deve-se usar a tag de âncora e seu **atributo de destino**.","q":"Qual alternativa apresenta a tag de link com sintaxe correta?","correct":{"lang":"html","code":"<a href=\"https://www.google.com.br\">link</a>"},"wrong":[{"lang":"html","code":"<link href=\"https://www.google.com.br\">clique aqui</link>","reason":"link é usada para relacionar recursos externos no head; o hiperlink clicável no conteúdo usa a tag a."},{"lang":"html","code":"<negrito>oi<negrito>","reason":"negrito não é uma tag HTML e o fechamento deveria ter barra; use strong ou b."},{"lang":"html","code":"<title>título>","reason":"Falta o fechamento correto </title> e title não é a tag de hiperlink."},{"lang":"html","code":"<img endereço=\"abc.jpg\">","reason":"img usa src para apontar o arquivo da imagem; não cria hiperlink."}],"hints":["Observe a tag específica de âncora.","O endereço do destino é informado pelo atributo href.","Não confunda a tag a com link nem com img."],"e":"A tag a cria o hiperlink e usa href para indicar o destino. O texto entre a abertura e o fechamento é clicável.","m":"Link = <a href=\"...\">texto</a>.","clues":["hiperlink","tag de âncora","atributo de destino"],"clueReason":"Essas expressões apontam para a tag a e o atributo href."},{"id":"pdf-day2-css-characteristics","t":"css","topic":"CSS: características","origin":"original","pdf":"ADF — AV2 Dia 2","sourceQuestion":"Q2","difficulty":"fácil","s":"CSS é usado para estilizar elementos escritos em uma linguagem de marcação como HTML. Ele separa o conteúdo da representação visual, permitindo alterar **cores, fontes, espaçamentos e layouts**.","q":"Qual alternativa descreve uma característica do CSS?","correct":{"text":"Definir cores, fontes e layout de apresentação do documento HTML."},"wrong":[{"text":"Definir eventos interativos, como cliques e envio de formulários.","reason":"Eventos e ações interativas são tratados principalmente pelo JavaScript."},{"text":"Criar folhas de estilo sem permitir a combinação e a herança de regras.","reason":"A cascata permite combinar regras e resolver conflitos de estilo."},{"text":"Definir a quantidade de páginas, atalhos e tabelas exibidas.","reason":"CSS controla apresentação visual, não a quantidade de páginas ou atalhos."},{"text":"Descrever estilos usando obrigatoriamente Java, Python ou C++.","reason":"CSS tem sintaxe própria e não depende dessas linguagens para escrever regras de estilo."}],"hints":["Pense na diferença entre conteúdo, aparência e comportamento.","Cores, fontes e layout são aspectos visuais.","Eventos e lógica interativa pertencem ao JavaScript, não ao CSS."],"e":"CSS cuida da aparência dos documentos HTML: cores, fontes, espaçamentos e layout.","m":"CSS = aparência; JavaScript = comportamento.","clues":["estilizar","cores","fontes","layout"],"clueReason":"As palavras destacadas descrevem propriedades de apresentação visual, que são o papel do CSS."},{"id":"pdf-day2-react-spa","t":"rea","topic":"React: SPA e JSX","origin":"original","pdf":"ADF — AV2 Dia 2","sourceQuestion":"Q3","difficulty":"médio","s":"Sobre o React, analise: **I.** Uma característica importante é a possibilidade de utilizar o conceito de SPA. **II.** O código JSX precisa ser processado pelas ferramentas do projeto antes de ser executado no navegador. **III.** O React tem seu código escrito obrigatoriamente em TypeScript.","q":"É correto o que se afirma em:","correct":{"text":"I e II, apenas."},"wrong":[{"text":"I, apenas.","reason":"A afirmação II também é aceita pelo gabarito: JSX é transformado pelas ferramentas de desenvolvimento."},{"text":"I e III, apenas.","reason":"III é falsa: React é baseado em JavaScript/JSX; TypeScript pode ser usado, mas não é obrigatório."},{"text":"II, apenas.","reason":"I também está correta: React pode ser usado para criar aplicações SPA."},{"text":"I, II e III.","reason":"III é falsa porque TypeScript não é obrigatório no React."}],"hints":["Confira o conceito de SPA e o papel do JSX.","A transformação do JSX ocorre no processo de build do projeto.","A palavra “obrigatoriamente” torna a afirmação III restritiva demais."],"e":"I e II estão corretas conforme o gabarito comentado. A III é falsa: React utiliza JavaScript/JSX; TypeScript é opcional.","m":"React = JavaScript + JSX + SPA; TypeScript é opcional.","clues":["SPA","JSX","obrigatoriamente em TypeScript"],"clueReason":"As expressões apontam para os conceitos avaliados e para a restrição indevida da terceira afirmação."},{"id":"pdf-day2-html-no-compiler","t":"html","topic":"HTML: características da linguagem","origin":"original","pdf":"ADF — AV2 Dia 2","sourceQuestion":"Q6","difficulty":"fácil","s":"HTML é uma **linguagem de marcação** que permite construir páginas web. As páginas podem ser interpretadas pelo navegador a partir de arquivos criados em **editores simples**.","q":"Qual alternativa descreve corretamente uma característica do HTML?","correct":{"text":"HTML é linguagem de marcação, pode ser escrito em editor simples e não precisa de compilador."},"wrong":[{"text":"HTML é uma linguagem de programação compilada e precisa de IDE avançada.","reason":"O HTML é uma linguagem de marcação e pode ser escrito em editor de texto."},{"text":"HTML é usado apenas para criar interfaces gráficas no servidor.","reason":"HTML descreve a estrutura do documento interpretado pelo navegador."},{"text":"HTML é a linguagem responsável por eventos e interações de clique.","reason":"Eventos e interação são atribuições comuns do JavaScript."},{"text":"HTML utiliza seletores e propriedades CSS para definir sua própria sintaxe.","reason":"Seletores e propriedades são elementos da sintaxe CSS, não HTML."}],"hints":["Identifique se a questão fala em marcação ou programação.","O navegador interpreta HTML; não é necessário compilador.","Não confunda HTML com JavaScript ou CSS."],"e":"HTML é uma linguagem de marcação que pode ser escrita em um editor de texto simples e interpretada pelo navegador.","m":"HTML marca a estrutura da página.","clues":["linguagem de marcação","editor simples","não precisa de compilador"],"clueReason":"O enunciado apresenta as características típicas do HTML."},{"id":"pdf-2ch-css-external","t":"css","topic":"CSS: formato externo","origin":"original","pdf":"ADF — 2CH; ADF — AV2 Dia 2","sourceQuestion":"2CH, Q3; AV2 Dia 2, Q9","difficulty":"fácil","s":"Analise o código: <code>&lt;link rel=\"stylesheet\" href=\"style.css\"&gt;</code>. A página utiliza uma **folha de estilo** ligada por meio da tag link.","q":"Em qual formato o CSS está sendo utilizado e qual é o nome do arquivo?","correct":{"text":"CSS externo, em um arquivo chamado style.css."},"wrong":[{"text":"CSS externo, em um arquivo chamado stylesheet.","reason":"stylesheet é o valor do atributo rel; o nome do arquivo está no href."},{"text":"CSS interno, escrito dentro da tag style no head.","reason":"O código usa link para um arquivo separado; não há uma tag style com regras internas."},{"text":"CSS inline, escrito diretamente no atributo style de um elemento.","reason":"Não existe atributo style aplicado a um elemento nesse trecho."},{"text":"Não há CSS sendo utilizado na página.","reason":"A tag link referencia explicitamente uma folha de estilo."}],"hints":["Observe o atributo href.","rel identifica a relação; href indica o caminho do recurso.","Como o arquivo está separado do HTML, o formato é externo."],"e":"A tag link aponta para um arquivo de CSS separado. O nome do arquivo é o valor de href: style.css.","m":"Arquivo CSS? Olhe o href; rel=\"stylesheet\" descreve o vínculo.","clues":["link","rel=\"stylesheet\"","href=\"style.css\""],"clueReason":"O atributo href revela o arquivo externo, enquanto rel indica que ele é uma folha de estilo."},{"id":"pdf-2ch-html5-css3","t":"html","topic":"HTML5 e CSS3: recursos e versões","origin":"original","pdf":"ADF — 2CH","sourceQuestion":"Q5","difficulty":"médio","s":"Sobre HTML5 e CSS3, analise: **I.** HTML5 trouxe suporte integrado a áudio e vídeo sem plugins externos. **II.** HTML5 e CSS3 são usados para criar páginas responsivas. **III.** HTML está na versão 6 e CSS é usado amplamente na versão 4. **IV.** As tags div e p foram criadas apenas no HTML5.","q":"É correto o que se afirma em:","correct":{"text":"I e II, apenas."},"wrong":[{"text":"II, III e IV, apenas.","reason":"III e IV são falsas: a prova não reconhece HTML 6/CSS 4 e div/p são anteriores ao HTML5."},{"text":"I, II e III, apenas.","reason":"A afirmação III está incorreta."},{"text":"I, II, III e IV.","reason":"As afirmações III e IV estão incorretas."},{"text":"I e IV, apenas.","reason":"A IV está incorreta e a II também é verdadeira."}],"hints":["Observe o que HTML5 acrescentou nativamente.","Áudio e vídeo sem plugins e responsividade são as duas afirmações corretas.","Desconfie das versões 6 e 4 e da afirmação de que div/p surgiram apenas no HTML5."],"e":"I e II estão corretas. HTML5 trouxe elementos multimídia nativos; HTML5 com CSS3 permite criar layouts responsivos. III e IV são falsas.","m":"HTML5 + CSS3: multimídia nativa e responsividade; div e p são anteriores.","clues":["sem plugins externos","responsivos","versão 6","apenas no HTML5"],"clueReason":"As expressões sinalizam os recursos verdadeiros e as alegações de versões/tags que devem ser verificadas."},{"id":"pdf-2ch-css-selectors","t":"css","topic":"CSS: seletores","origin":"original","pdf":"ADF — 2CH","sourceQuestion":"Q7","difficulty":"médio","s":"Sobre seletores CSS, analise: **I.** A classe é indicada no HTML por class e no CSS pelo símbolo #. **II.** O seletor universal é representado por *. **III.** O agrupamento de seletores é permitido somente quando há no máximo três tags na lista.","q":"É correto o que se afirma em:","correct":{"text":"Apenas II está correta."},"wrong":[{"text":"Apenas III está correta.","reason":"A afirmação III é falsa: o agrupamento por vírgulas não tem esse limite de três seletores."},{"text":"Apenas II e III estão corretas.","reason":"III está incorreta; o agrupamento pode incluir mais seletores."},{"text":"Todas as alternativas estão corretas.","reason":"I e III estão incorretas: classe usa ponto e agrupamento não tem limite de três."},{"text":"Apenas I e III estão corretas.","reason":"I e III estão incorretas; o único enunciado verdadeiro é II."}],"hints":["Compare o símbolo usado para classe e para id.","Classe usa ponto; id usa cerquilha; universal usa asterisco.","Agrupar seletores com vírgula não tem o limite descrito na afirmação III."],"e":"Somente II está correta: o seletor universal é *. Classes usam .nome e IDs usam #nome. O agrupamento por vírgula não possui limite de três tags.","m":".classe, #id, * = todos; vírgula = agrupar seletores.","clues":["class","símbolo #","seletor universal","agrupamento"],"clueReason":"Os termos indicam os símbolos e os comportamentos que devem ser associados aos seletores."},{"id":"pdf-2ch-html-body-br","t":"html","topic":"HTML: tags e sintaxe","origin":"original","pdf":"ADF — 2CH","sourceQuestion":"Q8","difficulty":"fácil","s":"Sobre HTML, analise: **I.** A tag body contém o conteúdo exibido na página. **II.** A tag href cria links usando a sintaxe <code>&lt;href&gt;...&lt;/href&gt;</code>. **III.** A tag br é usada para deixar o texto em negrito.","q":"É correto o que se afirma em:","correct":{"text":"I, apenas."},"wrong":[{"text":"II, apenas.","reason":"Link é criado com a tag a e o atributo href, não com uma tag href."},{"text":"II e III, apenas.","reason":"II e III são falsas: href é atributo de a e br insere quebra de linha."},{"text":"I e III, apenas.","reason":"III é falsa: br quebra a linha; strong ou b destacam texto em negrito."},{"text":"I, II e III.","reason":"Somente I está correta."}],"hints":["Veja o papel do body.","Diferencie nome de tag e atributo.","a cria link, href aponta o destino; br quebra a linha; strong/b destacam em negrito."],"e":"Apenas I está correta. body contém o conteúdo da página; links usam a e href; br cria quebra de linha.","m":"body = corpo; a href = link; br = quebra de linha; strong = negrito.","clues":["body","tag href","br","negrito"],"clueReason":"As pistas permitem distinguir elemento, atributo e o efeito de cada tag."},{"id":"pdf-2ch-php-processing","t":"php","topic":"PHP: características","origin":"original","pdf":"ADF — 2CH","sourceQuestion":"Q9","difficulty":"médio","s":"Sobre PHP, analise: **I.** Os arquivos-fonte de uma aplicação PHP possuem extensão HTML. **II.** O PHP é interpretado pelo servidor e o resultado em HTML é enviado ao navegador. **III.** O código PHP é escrito entre as marcas <code>&lt;?php</code> e <code>?&gt;</code>.","q":"É correto o que se afirma em:","correct":{"text":"II e III, apenas."},"wrong":[{"text":"I, II e III.","reason":"I está incorreta: o arquivo PHP normalmente usa a extensão .php."},{"text":"I e III, apenas.","reason":"I está incorreta e a II também é verdadeira."},{"text":"I e II, apenas.","reason":"I está incorreta e a III também é verdadeira."},{"text":"II, apenas.","reason":"A III também está correta: as marcas delimitam o código PHP."}],"hints":["Pense em onde o PHP é executado.","O servidor processa o PHP e envia o resultado ao navegador.","Confira a extensão do arquivo e as marcas de abertura e fechamento."],"e":"II e III estão corretas. O código PHP é processado no servidor e delimitado por &lt;?php e ?&gt;; o arquivo usa extensão .php.","m":"PHP = servidor + <?php ?> + extensão .php.","clues":["interpretado pelo servidor","HTML enviado ao navegador","<?php"],"clueReason":"As expressões descrevem execução no servidor e delimitação do código PHP."},{"id":"pdf-2ch-angular-binding","t":"ang","topic":"Angular: passagem de parâmetros","origin":"original","pdf":"ADF — 2CH","sourceQuestion":"Q10","difficulty":"médio","s":"Um componente pai precisa **passar o valor** “blue” para a propriedade cor do **componente filho** app-filho, usando property binding no template Angular.","q":"Qual sintaxe carrega o componente filho e passa corretamente o valor?","correct":{"lang":"html","code":"<app-filho [cor]=\"blue\"></app-filho>"},"wrong":[{"lang":"html","code":"<app-filho [cor=\"blue\"]></app-filho>","reason":"Os colchetes envolvem somente o nome da propriedade: [cor]. O valor fica depois do sinal de igual."},{"lang":"html","code":"<app-filho>\n  [cor]=\"blue\"\n</app-filho>","reason":"O binding precisa ficar como atributo na tag de abertura do componente."},{"lang":"html","code":"<app-filho cor=\"blue\"></app-filho>","reason":"Sem colchetes, o valor é tratado como texto literal, não como binding."},{"lang":"html","code":"<app-filho [cor: \"blue\"]></app-filho>","reason":"Dois-pontos não fazem parte da sintaxe do property binding."}],"hints":["Observe onde ficam os colchetes.","Property binding envolve o nome da propriedade e usa o sinal de igual.","A sintaxe deve ficar dentro da tag de abertura; os colchetes não incluem o valor."],"e":"A sintaxe correta é [propriedade]=\"valor\" dentro da tag de abertura do componente filho.","m":"Angular: [cor]=\"valor\" — colchetes somente no nome da propriedade.","clues":["componente filho","property binding","passa o valor"],"clueReason":"A palavra binding indica associação de uma propriedade do componente ao valor informado."},{"id":"pdf-2ch-react-props","t":"rea","topic":"React: props","origin":"original","pdf":"ADF — 2CH","sourceQuestion":"Q11","difficulty":"fácil","s":"Analise o componente React: <code>function Componente1(props) { return &lt;p&gt;Olá {props.nome}&lt;/p&gt;; }</code>. A função recebe o objeto **props como parâmetro**.","q":"A que se refere o termo props nesse componente?","correct":{"text":"Ao conjunto de parâmetros/dados passados quando o componente é invocado."},"wrong":[{"text":"A uma função que atualiza o estado interno do componente.","reason":"A atualização do estado é feita pelo setter retornado por useState."},{"text":"A uma variável global compartilhada por todos os componentes.","reason":"Props são recebidas pelo componente que foi invocado; não são variáveis globais."},{"text":"A uma função que realiza requisições HTTP.","reason":"Requisições HTTP podem usar fetch ou bibliotecas específicas; props são parâmetros."},{"text":"A uma tag HTML criada pelo React.","reason":"Props é um objeto de dados recebido pelo componente, não uma tag HTML."}],"hints":["Observe que props aparece como parâmetro da função.","Pense em dados enviados pelo componente que utiliza o componente atual.","Diferencie props (dados recebidos) de state (estado interno)."],"e":"props reúne os parâmetros enviados ao componente quando ele é utilizado, como nome e preço no exemplo.","m":"props = parâmetros de fora; state = dados de dentro.","clues":["props","parâmetro","componente invocado"],"clueReason":"As expressões indicam que o componente recebe informações de quem o utiliza."},{"id":"pdf-2ch-css-radius","t":"css","topic":"CSS: bordas arredondadas","origin":"original","pdf":"ADF — 2CH","sourceQuestion":"Q12","difficulty":"fácil","s":"Uma página precisa criar uma div vermelha com 50px de largura e 50px de altura. A caixa deve ter **bordas arredondadas** usando CSS inline, diretamente na tag.","q":"Qual trecho está correto?","correct":{"lang":"html","code":"<div style=\"background-color: red; width: 50px; height: 50px; border-radius: 15%;\"></div>"},"wrong":[{"lang":"html","code":"<div style=\"background-color: red; width: 50px; height: 50px; border: 15%;\"></div>","reason":"border define uma borda, mas não arredonda seus cantos; use border-radius."},{"lang":"html","code":"<div> style=\"background-color: red; width: 50px; height: 50px; border-radius: 15%;\"</div>","reason":"O atributo style precisa ficar dentro da tag de abertura, antes do sinal >."},{"lang":"html","code":"<div class=\"background-color: red; width: 50px; height: 50px; border-radius: 15%;\"></div>","reason":"class recebe o nome de uma classe; regras CSS inline ficam no atributo style."},{"lang":"html","code":"<div style=\"background-color: red; width: 50px; height: 50px; border-round: 15%;\"></div>","reason":"border-round não é uma propriedade CSS; o nome correto é border-radius."}],"hints":["Procure a propriedade responsável por arredondar cantos.","A questão pede CSS inline: a regra deve estar dentro do atributo style.","Confira também o nome exato da propriedade e a posição do atributo na tag."],"e":"A propriedade border-radius arredonda os cantos e deve ser escrita dentro do atributo style da div.","m":"Arredondar cantos = border-radius.","clues":["bordas arredondadas","CSS inline","diretamente na tag"],"clueReason":"As pistas determinam a propriedade visual e a forma de aplicação do CSS."},{"id":"pdf-day2-css-render","t":"css","topic":"CSS: interpretação de resultado visual","origin":"original","pdf":"ADF — AV2 Dia 2","sourceQuestion":"Q11","difficulty":"médio","s":"O HTML apresenta um bloco Pedido e uma tabela. O resultado visual esperado tem o **bloco Pedido verde**, as **células comuns azuis** e a célula com **classe reprovado vermelha**.","q":"Qual conjunto de regras CSS produz esse resultado?","k":["html","<div>Pedido</div>\n<table>\n  <tr><td>Aluno</td><td>Nota</td><td>Situação</td></tr>\n  <tr><td>Ana</td><td>4</td><td class=\"reprovado\">Reprovado</td></tr>\n</table>"],"v":"<div style=\"background:green;color:white;width:135px;height:44px;display:flex;align-items:center;padding:8px;margin-bottom:8px\">Pedido</div><table style=\"border-collapse:collapse;font:12px Arial\"><tr><td style=\"background:blue;color:white;padding:5px;border:1px solid white\">Aluno</td><td style=\"background:blue;color:white;padding:5px;border:1px solid white\">Nota</td><td style=\"background:blue;color:white;padding:5px;border:1px solid white\">Situação</td></tr><tr><td style=\"background:blue;color:white;padding:5px;border:1px solid white\">Ana</td><td style=\"background:blue;color:white;padding:5px;border:1px solid white\">4</td><td style=\"background:red;color:white;padding:5px;border:1px solid white\">Reprovado</td></tr></table>","correct":{"lang":"css","code":"div {\n  background-color: green;\n  width: 200px;\n  height: 200px;\n}\ntd {\n  background-color: blue;\n}\n.reprovado {\n  background-color: red;\n}"},"wrong":[{"lang":"css","code":"div {\n  color: green;\n  width: 200px;\n  height: 200px;\n}\ntd {\n  color: blue;\n}\nreprovado {\n  color: red;\n}","reason":"Usa color para mudar a fonte e omite o ponto do seletor de classe .reprovado."},{"lang":"css","code":"div { background-color: green; }\n.td { background-color: blue; }\n#reprovado { background-color: red; }","reason":".td seleciona uma classe, não as tags td; #reprovado seleciona um id, não a classe informada."},{"lang":"css","code":"div { background-color: blue; }\ntd { background-color: green; }\n.reprovado { background-color: blue; }","reason":"As cores estão trocadas em relação ao resultado esperado."},{"lang":"css","code":"div { background: green; width: 200px; height: 200px; }\ntd { background-color: blue; }\n.reprovado { color: red; }","reason":"A regra da classe altera apenas a cor do texto, não o fundo da célula Reprovado."}],"hints":["Associe cada cor ao elemento indicado no enunciado.","O nome da tag seleciona todas as células; a classe seleciona apenas a célula marcada.","Lembre que classe precisa de ponto e background-color altera o fundo."],"e":"O seletor div colore o bloco Pedido; td colore todas as células; .reprovado, com ponto, sobrescreve o fundo apenas da célula que tem essa classe.","m":"Tag = seletor de elemento; .classe = seletor com ponto; background-color = fundo.","clues":["bloco Pedido verde","células comuns azuis","classe reprovado vermelha"],"clueReason":"Cada pista visual corresponde a um seletor e a uma propriedade de fundo."},{"id":"pdf-day2-php-for","t":"php","topic":"PHP: laço de repetição for","origin":"original","pdf":"ADF — AV2 Dia 2","sourceQuestion":"Q12","difficulty":"médio","s":"Um código PHP precisa **repetir a exibição** de números **de 1 a 5**, colocando cada resultado em uma linha. A estrutura indicada no enunciado é o laço for.","q":"Qual trecho usa corretamente o for e a concatenação em PHP?","correct":{"lang":"php","code":"<?php\nfor ($i = 1; $i <= 5; $i++) {\n  echo \"Num: \" . $i . \"<br>\";\n}\n?>"},"wrong":[{"lang":"php","code":"<?php\nfor ($i = 1, $i <= 5, $i++) {\n  echo \"Num: \" . $i . \"<br>\";\n}\n?>","reason":"As três partes do for são separadas por ponto e vírgula, não por vírgulas."},{"lang":"php","code":"<?php\nfor ($i = 1; $i <= 5; $i++) {\n  echo \"Num: \" + $i + \"<br>\";\n}\n?>","reason":"Em PHP, o operador de concatenação de strings é o ponto (.), não o sinal +."},{"lang":"php","code":"<?php\nfor ($i = 1; $i <== 5; $i++) {\n  echo \"Num: \" . $i . \"<br>\";\n}\n?>","reason":"O operador <== não existe; use <= para menor ou igual."},{"lang":"php","code":"<?php\nfor (i = 1; i <= 5; i++) {\n  echo \"Num: \" . i . \"<br>\";\n}\n?>","reason":"Variáveis PHP precisam começar com o símbolo $. O contador deve ser $i."}],"hints":["Observe as três partes da estrutura for.","A inicialização, condição e incremento são separados por ponto e vírgula.","Confira o operador <=, o cifrão da variável e o ponto usado para concatenar texto."],"e":"O for usa inicialização, condição e incremento separados por ponto e vírgula. O echo junta texto e variável com ponto.","m":"for (início; condição; passo); ponto concatena texto em PHP.","clues":["repetir","for","1 a 5","cada resultado em uma linha"],"clueReason":"Essas pistas indicam um contador com limite e saída repetida a cada iteração."}];
const DISCURSIVE_QUESTIONS=[{"id":"disc-css-cadastro","t":"css","topic":"CSS em páginas HTML: estilo de página","kind":"discursive","origin":"adaptada","pdf":"ADF — AV2 Sábado","sourceQuestion":"Q3","difficulty":"médio","s":"Referente ao uso de CSS em páginas HTML, analise o HTML e o resultado visual. Na prova escrita, seria necessário criar o arquivo CSS para reproduzir a **faixa crimson**, o formulário com **borda verde arredondada** e o **botão preto**.","q":"Qual alternativa contém o CSS que reproduz a aparência mostrada?","k":["html","<div class=\"top\">CADASTRO</div>\n<div class=\"form\">\n  <p>Nome: <input type=\"text\"></p>\n  <p>E-mail: <input type=\"email\"></p>\n</div>\n<div class=\"btn\">SALVAR</div>"],"v":"<div class=\"m-top\">CADASTRO</div><div class=\"m-form\"><p>Nome: <input class=\"m-i\"></p><p>E-mail: <input class=\"m-i\"></p></div><div class=\"m-btn\">SALVAR</div>","correct":{"lang":"css","code":".top {\n  background-color: crimson;\n  color: white;\n  text-align: center;\n  padding: 4px;\n}\n.form {\n  border: 3px solid forestgreen;\n  border-radius: 22px;\n  padding: 12px 14px;\n  width: 520px;\n}\ninput {\n  border: 1px solid black;\n  width: 200px;\n  height: 20px;\n}\n.btn {\n  background-color: black;\n  color: white;\n  text-align: center;\n  width: 340px;\n  padding: 4px;\n}"},"wrong":[{"lang":"css","code":"top { background-color: crimson; color: white; }\nform { border: 3px solid forestgreen; }\nbtn { background-color: black; color: white; }","reason":"O HTML usa classes top, form e btn; os seletores precisam do ponto para selecionar classes."},{"lang":"css","code":".top { color: crimson; background-color: white; }\n.form { border: 3px solid forestgreen; }\n.btn { color: black; background-color: white; }","reason":"As cores de fundo e texto foram invertidas; o enunciado pede faixa crimson e botão preto."},{"lang":"css","code":".top { background-color: crimson; color: white; }\n.form { border: 3px solid forestgreen; border-round: 22px; }\n.btn { background-color: black; color: white; }","reason":"border-round não é uma propriedade CSS; o nome correto é border-radius."},{"lang":"css","code":".top { background-color: crimson; color: white; }\n.form { border: 3px solid forestgreen; border-radius: 22px; }\n.btn { background-color: black; color: white; width: 340cm; }","reason":"A unidade cm produziria uma largura desproporcional; o modelo usa pixels."}],"hints":["Observe os nomes das classes no HTML e a cor de fundo da faixa.","O ponto seleciona classes; background-color pinta o fundo e border-radius arredonda a borda.","Confira também as dimensões em px e a estilização dos campos input."],"e":"A alternativa correta usa seletores de classe (.top, .form e .btn), aplica as cores de fundo e texto, arredonda a borda do formulário e define dimensões e espaçamentos.","m":".classe seleciona classe; background-color pinta o fundo; border-radius arredonda.","clues":["faixa crimson","borda verde arredondada","botão preto"],"clueReason":"As três características visuais correspondem aos seletores .top, .form e .btn e às propriedades de cor/borda.","modelLang":"css","modelCode":".top {\n  background-color: crimson;\n  color: white;\n  text-align: center;\n  padding: 4px;\n}\n.form {\n  border: 3px solid forestgreen;\n  border-radius: 22px;\n  padding: 12px 14px;\n  width: 520px;\n}\ninput {\n  border: 1px solid black;\n  width: 200px;\n  height: 20px;\n}\n.btn {\n  background-color: black;\n  color: white;\n  text-align: center;\n  width: 340px;\n  padding: 4px;\n}","modelText":"O arquivo css.css deve conter as regras acima. As classes são selecionadas com ponto; background-color define o fundo, color define a cor do texto, border-radius arredonda os cantos e width/height definem dimensões.","practice":"Prática para a prova final: pegue seu caderno e reescreva à mão o CSS completo acima, mantendo os seletores, as propriedades, os valores e a indentação. Depois confira linha por linha."},{"id":"disc-js-events","t":"js","topic":"JavaScript: eventos","kind":"discursive","origin":"adaptada","pdf":"ADF — AV2 Sábado; ADF — AV2 Dia 2","sourceQuestion":"AV2 Sábado, Q4; AV2 Dia 2, Q5","difficulty":"médio","s":"Uma página possui um botão Enviar. Quando a pessoa **clica** nele, o navegador deve **executar uma função** e mostrar uma mensagem. A prova escrita pede explicar o que são eventos, sua relação com JavaScript e citar exemplos.","q":"Qual alternativa apresenta a explicação mais completa e correta?","v":"<button class=\"m-b\">Enviar</button><div class=\"m-ok\">Mensagem exibida após o evento</div>","correct":{"text":"Eventos são ações detectadas pelo navegador, como click, keydown, change e submit. O JavaScript registra uma função para o evento e a executa quando ele ocorre."},"wrong":[{"text":"Eventos são arquivos CSS carregados pelo navegador; JavaScript apenas altera suas cores.","reason":"Eventos são ocorrências/ações, não arquivos de estilo."},{"text":"Eventos são funções que rodam sempre que a página abre, sem depender de uma ação.","reason":"O evento é o acontecimento que dispara a função; nem todos os eventos são carregamento da página."},{"text":"Eventos são tags HTML que executam comandos PHP diretamente no navegador.","reason":"Eventos são detectados pelo navegador e podem ser tratados por JavaScript; PHP roda no servidor."},{"text":"Eventos servem apenas para detectar movimento do mouse e não aceitam teclado ou formulários.","reason":"Há eventos de mouse, teclado, alteração de campos, envio de formulários e carregamento."}],"hints":["Observe qual ação do usuário inicia a execução.","O evento funciona como gatilho; JavaScript define a reação em uma função.","Procure uma alternativa que inclua mais de um tipo de evento, não só mouse."],"e":"A resposta descreve corretamente o evento como gatilho e o JavaScript como a reação: uma função é executada quando o navegador detecta a ocorrência.","m":"Evento = o que aconteceu; JavaScript = o que fazer quando acontece.","clues":["clica","executar uma função","eventos"],"clueReason":"“Clica” aponta para o evento click; “executar uma função” descreve a reação registrada em JavaScript.","modelText":"Eventos são ações ou ocorrências detectadas pelo navegador, como um clique, a digitação de uma tecla, a alteração de um campo ou o envio de um formulário. O JavaScript registra funções (ouvintes ou handlers) para esses eventos e executa o código correspondente quando eles acontecem, tornando a página interativa. Exemplos de eventos são click, dblclick, mouseover, keydown, change, submit e load.","practice":"Prática para a prova final: pegue seu caderno e reescreva à mão a definição, a relação entre evento e função JavaScript e pelo menos cinco exemplos de eventos, sem consultar as alternativas."},{"id":"disc-css-result-table","t":"css","topic":"CSS: seletores e estilos de tabela","kind":"discursive","origin":"adaptada","pdf":"ADF — AV2 Dia 2","sourceQuestion":"Q7 (questão discursiva adaptada no material complementar)","difficulty":"médio","s":"O HTML abaixo possui uma tabela. Todas as células devem ficar azuis, mas a célula que possui a **classe reprovado** deve ficar com **fundo vermelho**. O CSS precisa selecionar apenas essa célula para sobrescrever a regra geral.","q":"Qual CSS reproduz o resultado apresentado?","k":["html","<table>\n  <tr><td>Aluno</td><td>Nota</td><td>Situação</td></tr>\n  <tr><td>Ana</td><td>8</td><td>Aprovado</td></tr>\n  <tr><td>Pedro</td><td>4</td><td class=\"reprovado\">Reprovado</td></tr>\n</table>"],"v":"<table class=\"m-t2\"><tr><td>Aluno</td><td>Nota</td><td>Situação</td></tr><tr><td>Ana</td><td>8</td><td>Aprovado</td></tr><tr><td>Pedro</td><td>4</td><td class=\"m-red\">Reprovado</td></tr></table>","correct":{"lang":"css","code":"td {\n  background-color: blue;\n}\n.reprovado {\n  background-color: red;\n}"},"wrong":[{"lang":"css","code":"td { color: blue; }\nreprovado { color: red; }","reason":"color muda o texto, não o fundo; o seletor de classe também precisa de ponto."},{"lang":"css","code":"td { background-color: blue; }\nreprovado { background-color: red; }","reason":"Sem ponto, reprovado é tratado como nome de tag, não como classe."},{"lang":"css","code":".td { background-color: blue; }\n#reprovado { background-color: red; }","reason":".td seleciona uma classe e #reprovado seleciona um ID, mas o HTML usa tags td e classe reprovado."},{"lang":"css","code":"td { background-color: red; }\n.reprovado { background-color: blue; }","reason":"As cores estão invertidas em relação ao resultado esperado."}],"hints":["Observe a diferença entre todas as células e uma célula específica.","td seleciona todas as células; uma classe é selecionada com ponto.","A segunda regra deve definir background-color red para .reprovado."],"e":"O seletor td aplica azul em todas as células. A classe .reprovado aplica vermelho somente à célula marcada e, por ser mais específica, sobrescreve o azul nessa célula.","m":"td = todas as células; .reprovado = classe com ponto; background-color = fundo.","clues":["todas as células","classe reprovado","fundo vermelho"],"clueReason":"As expressões definem uma regra geral para td e uma exceção específica para a classe.","modelLang":"css","modelCode":"td {\n  background-color: blue;\n}\n.reprovado {\n  background-color: red;\n}","modelText":"A regra td define o fundo azul de todas as células. A regra .reprovado seleciona a célula que tem class=\"reprovado\" e substitui o fundo azul pelo vermelho.","practice":"Prática para a prova final: reescreva no caderno as duas regras CSS, incluindo o ponto antes de reprovado. Depois desenhe a tabela e marque qual célula recebe cada regra."},{"id":"disc-html-table","t":"html","topic":"HTML: construção de tabelas","kind":"discursive","origin":"adaptada","pdf":"ADF — 2CH","sourceQuestion":"Q6","difficulty":"médio","s":"A prova pede criar uma página HTML com uma tabela que possua **duas linhas e sete colunas**, como no quadro renderizado abaixo: Aluno, AV1, AV2, Média, AVR, Nota Final e Situação; na segunda linha aparecem os valores de Ana.","q":"Qual estrutura HTML representa corretamente a tabela com duas linhas e sete células em cada linha?","v":"<table class=\"m-t\"><tr><td>Aluno</td><td>AV1</td><td>AV2</td><td>Média</td><td>AVR</td><td>Nota Final</td><td>Situação</td></tr><tr><td>Ana</td><td>4</td><td>1</td><td>5</td><td>4</td><td>4</td><td class=\"m-red\">Reprovado</td></tr></table>","correct":{"lang":"html-compact","code":"<html>\n  <body>\n    <table border=\"1\">\n      <tr>\n        <td>Aluno</td>\n        <td>AV1</td>\n        <td>AV2</td>\n        <td>Média</td>\n        <td>AVR</td>\n        <td>Nota Final</td>\n        <td>Situação</td>\n      </tr>\n      <tr>\n        <td>Ana</td>\n        <td>4</td>\n        <td>1</td>\n        <td>5</td>\n        <td>4</td>\n        <td>4</td>\n        <td style=\"background-color: ‹red›;\">Reprovado</td>\n      </tr>\n    </table>\n  </body>\n</html>"},"wrong":[{"lang":"html-compact","code":"<html>\n  <body>\n    <table border=\"1\">\n      <td><tr>Aluno</td>\n      <td>AV1</td>\n      <td>AV2</td>\n      <td>Média</td>\n      <td>AVR</td>\n      <td>Nota Final</td>\n      <td>Situação</td></tr>\n      <td><tr>Ana</td>\n      <td>4</td>\n      <td>1</td>\n      <td>5</td>\n      <td>4</td>\n      <td>4</td>\n        <td style=\"background-color: ‹red›;\">Reprovado</td></tr>\n    </table>\n  </body>\n</html>","reason":"A ordem está invertida: cada linha tr contém as células td; não se coloca tr dentro de td."},{"lang":"html-compact","code":"<html>\n  <body>\n    <table border=\"1\">\n      <tr>\n        <td>Aluno</td>\n        <td>AV1</td>\n        <td>AV2</td>\n        <td>Média</td>\n        <td>AVR</td>\n        <td>Nota Final</td>\n        <td>Situação</td>\n      </tr>\n      <tr>\n        <td>Ana</td>\n        <td>4</td>\n        <td>1</td>\n        <td>5</td>\n        <td>4</td>\n        <td style=\"background-color: ‹red›;\">Reprovado</td>\n      </tr>\n    </table>\n  </body>\n</html>","reason":"A segunda linha tem apenas seis células (falta uma) e a tabela precisa de sete colunas."},{"lang":"html-compact","code":"<html>\n  <body>\n    <table border=\"1\">\n      <tr>\n        <td>Aluno</td>\n        <td>AV1</td>\n        <td>AV2</td>\n        <td>Média</td>\n        <td>AVR</td>\n        <td>Nota Final</td>\n        <td>Situação</td>\n      </tr>\n      <tr>\n        <td>Ana</td>\n        <td>4</td>\n        <td>1</td>\n        <td>5</td>\n      </tr>\n      <tr>\n        <td>4</td>\n        <td>4</td>\n        <td style=\"background-color: ‹red›;\">Reprovado</td>\n      </tr>\n    </table>\n  </body>\n</html>","reason":"Essa opção cria três linhas, mas a questão pede duas linhas."},{"lang":"html-compact","code":"<html>\n  <body>\n    <table border=\"1\">\n      <tr>\n        <td>Aluno</td>\n        <td>AV1</td>\n        <td>AV2</td>\n        <td>Média</td>\n        <td>AVR</td>\n        <td>Nota Final</td>\n        <td>Situação</td>\n      <tr>\n        <td>Ana</td>\n        <td>4</td>\n        <td>1</td>\n        <td>5</td>\n        <td>4</td>\n        <td>4</td>\n        <td style=\"background-color: ‹red›;\">Reprovado</td>\n      </tr>\n    </table>\n  </body>\n</html>","reason":"Falta fechar a primeira linha com </tr> antes de iniciar a segunda."}],"hints":["Conte as linhas e as colunas do quadro.","Cada linha é uma tag tr; cada célula é uma td dentro da linha.","A tabela precisa de duas tags tr, cada uma com sete células, e todas as tags devem fechar."],"e":"Uma tabela HTML é formada por table, linhas tr e células td. O exemplo possui duas linhas e sete células em cada linha. A célula \"Reprovado\" é pintada de vermelho com o estilo background-color: red no próprio td.","m":"table > tr > td. Conte o número de células para confirmar as colunas.","clues":["duas linhas","sete colunas","Aluno, AV1, AV2","Reprovado em vermelho"],"clueReason":"Essas quantidades determinam a estrutura: duas linhas, com sete células em cada uma.","modelLang":"html-compact","modelCode":"<html>\n  <body>\n    <table border=\"1\">\n      <tr>\n        <td>Aluno</td>\n        <td>AV1</td>\n        <td>AV2</td>\n        <td>Média</td>\n        <td>AVR</td>\n        <td>Nota Final</td>\n        <td>Situação</td>\n      </tr>\n      <tr>\n        <td>Ana</td>\n        <td>4</td>\n        <td>1</td>\n        <td>5</td>\n        <td>4</td>\n        <td>4</td>\n        <td style=\"background-color: ‹red›;\">Reprovado</td>\n      </tr>\n    </table>\n  </body>\n</html>","modelText":"As duas linhas usam apenas td: a primeira com os títulos das colunas e a segunda com os valores de Ana. Cada linha fica dentro de tr, e ambas ficam dentro de table. A célula Reprovado recebe style=\"background-color: red;\" para ficar com fundo vermelho.","practice":"Prática para a prova final: desenhe o quadro no caderno e reescreva à mão todo o HTML. Conte novamente as duas linhas e as sete células de cada linha."},{"id":"disc-css-box-table","t":"css","topic":"CSS: seletores de elemento e classe","kind":"discursive","origin":"adaptada","pdf":"ADF — 2CH","sourceQuestion":"Q2","difficulty":"médio","s":"O HTML possui um bloco Pedido e uma tabela. O resultado visual mostra o **bloco verde** com **200px por 200px**, as células azuis e a célula Reprovado com fundo vermelho.","q":"Qual conjunto de regras CSS deve ser escrito no arquivo css.css?","k":["html","<div>Pedido</div>\n<table>\n  <tr><td>Aluno</td><td>Nota</td><td>Situação</td></tr>\n  <tr><td>Ana</td><td>4</td><td class=\"reprovado\">Reprovado</td></tr>\n</table>"],"v":"<div style=\"background:green;color:white;width:100px;height:100px;padding:8px;margin-bottom:8px\">Pedido</div><table style=\"border-collapse:collapse;font:12px Arial\"><tr><td style=\"background:blue;color:white;padding:5px;border:1px solid white\">Aluno</td><td style=\"background:blue;color:white;padding:5px;border:1px solid white\">Nota</td><td style=\"background:blue;color:white;padding:5px;border:1px solid white\">Situação</td></tr><tr><td style=\"background:blue;color:white;padding:5px;border:1px solid white\">Ana</td><td style=\"background:blue;color:white;padding:5px;border:1px solid white\">4</td><td style=\"background:red;color:white;padding:5px;border:1px solid white\">Reprovado</td></tr></table>","correct":{"lang":"css","code":"div {\n  background-color: green;\n  width: 200px;\n  height: 200px;\n}\ntd {\n  background-color: blue;\n}\n.reprovado {\n  background-color: red;\n}"},"wrong":[{"lang":"css","code":"div { color: green; width: 200px; height: 200px; }\ntd { color: blue; }\n.reprovado { color: red; }","reason":"color muda a cor do texto, mas o resultado pede cores de fundo."},{"lang":"css","code":"div { background-color: green; width: 200px; height: 200px; }\ntd { background-color: blue; }\nreprovado { background-color: red; }","reason":"Falta o ponto antes de reprovado; sem ele o seletor procura uma tag."},{"lang":"css","code":"div { background-color: green; width: 200px; height: 200px; }\n.td { background-color: blue; }\n#reprovado { background-color: red; }","reason":".td é uma classe que não existe no HTML; #reprovado procura id, mas o HTML usa class."},{"lang":"css","code":"div { background-color: green; width: 200px; height: 200px; }\ntd { background-color: red; }\n.reprovado { background-color: blue; }","reason":"As cores da tabela estão invertidas: a regra geral deve ser azul e a classe deve ser vermelha."}],"hints":["Identifique quais elementos recebem a regra geral e qual recebe uma exceção.","div e td são seletores de tag; reprovado é uma classe e precisa de ponto.","A propriedade exigida é background-color, e a classe deve sobrescrever a regra td."],"e":"div define o bloco verde e suas dimensões; td colore todas as células de azul; .reprovado seleciona a célula marcada e deixa seu fundo vermelho.","m":"Elemento = tag; classe = .nome; fundo = background-color.","clues":["bloco verde","200px por 200px","classe reprovado","fundo vermelho"],"clueReason":"Cada pista visual aponta para um seletor e para a propriedade de dimensões ou fundo.","modelLang":"css","modelCode":"div {\n  background-color: green;\n  width: 200px;\n  height: 200px;\n}\ntd {\n  background-color: blue;\n}\n.reprovado {\n  background-color: red;\n}","modelText":"O seletor div aplica o estilo ao bloco Pedido. O seletor td aplica fundo azul a todas as células. A classe .reprovado, com ponto, aplica fundo vermelho somente à célula com class=\"reprovado\".","practice":"Prática para a prova final: pegue seu caderno e reescreva à mão as três regras CSS; depois anote ao lado qual elemento cada seletor atinge. Não esqueça o ponto da classe."},{"id":"disc-js-click-code","t":"js","topic":"JavaScript: eventos e addEventListener","kind":"discursive","origin":"adaptada","pdf":"ADF — AV2 Dia 2; ADF — AV2 Sábado","sourceQuestion":"AV2 Dia 2, Q5; AV2 Sábado, Q4","difficulty":"médio","s":"Uma página possui um botão com id btn. Ao ocorrer o **clique** do usuário, o JavaScript deve registrar e executar uma função que mostra “Você clicou!”.","q":"Qual código ilustra corretamente a relação entre o evento click e a função JavaScript?","k":["html","<button id=\"btn\">Clique aqui</button>"],"v":"<button class=\"m-b\">Clique aqui</button><div class=\"m-ok\">Você clicou!</div>","correct":{"lang":"js","code":"document.getElementById(\"btn\").addEventListener(\"click\", function () {\n  alert(\"Você clicou!\");\n});"},"wrong":[{"lang":"js","code":"document.getElementById(\"btn\").addEventListener(\"load\", function () {\n  alert(\"Você clicou!\");\n});","reason":"load está relacionado ao carregamento, não ao clique do botão."},{"lang":"js","code":"document.getElementById(\"btn\").addEventListener(\"click\", alert(\"Você clicou!\"));","reason":"A chamada alert é executada imediatamente; addEventListener deve receber uma função para executar quando o evento ocorrer."},{"lang":"js","code":"document.getElementById(\"btn\").addEventListener(\"submit\", function () {\n  alert(\"Você clicou!\");\n});","reason":"submit é associado ao envio de formulários, não ao clique simples descrito."},{"lang":"js","code":"document.getElementById(\"btn\").addEventListener(\"keydown\", function () {\n  alert(\"Você clicou!\");\n});","reason":"keydown dispara quando uma tecla é pressionada, não quando o botão é clicado."}],"hints":["Observe a palavra que descreve a ação do usuário.","A ação clicar corresponde ao evento click.","O segundo argumento de addEventListener deve ser uma função, não o resultado de uma chamada imediata."],"e":"addEventListener registra uma função para o evento click. Quando o botão é clicado, o navegador dispara o evento e executa o código da função.","m":"click = clique; addEventListener registra a função que reage ao evento.","clues":["clique","registrar","executar uma função"],"clueReason":"As palavras descrevem o gatilho (click), o registro do ouvinte e a ação realizada quando ele acontece.","modelLang":"js","modelCode":"document.getElementById(\"btn\").addEventListener(\"click\", function () {\n  alert(\"Você clicou!\");\n});","modelText":"O evento é uma ocorrência detectada pelo navegador. Neste caso, click é disparado quando o usuário clica no botão. O JavaScript registra uma função por meio de addEventListener; quando o evento acontece, essa função executa alert(\"Você clicou!\").","practice":"Prática para a prova final: reescreva no caderno o código completo e, logo abaixo, explique com suas palavras o que é evento, o que é handler e cite click, keydown, mouseover, change e submit."}];
const NEW_QUESTIONS=[{"id":"new-html-table-colspan","t":"html","topic":"HTML: tabelas e colspan","origin":"inédita","difficulty":"médio","s":"Observe a prévia da tabela. Na primeira linha, o cabeçalho **Notas** ocupa visualmente o espaço das duas colunas seguintes. O código mostra a célula que inicia essa linha.","v":"<div style=\"overflow-x:auto\"><table style=\"border-collapse:collapse;min-width:210px;font-size:12px\"><tr><th colspan=\"2\" style=\"border:1px solid #64748b;background:#dbeafe;padding:7px\">Notas</th></tr><tr><td style=\"border:1px solid #64748b;padding:7px\">Ana</td><td style=\"border:1px solid #64748b;padding:7px\">8,5</td></tr><tr><td style=\"border:1px solid #64748b;padding:7px\">João</td><td style=\"border:1px solid #64748b;padding:7px\">7,0</td></tr></table></div>","k":["html","<tr>\n  <th colspan=\"2\">Notas</th>\n</tr>"],"q":"Qual atributo faz a célula de cabeçalho ocupar duas colunas?","correct":{"lang":"html","code":"<th colspan=\"2\">Notas</th>"},"wrong":[{"lang":"html","code":"<th rowspan=\"2\">Notas</th>","reason":"rowspan faz uma célula ocupar mais de uma linha, não mais de uma coluna."},{"lang":"html","code":"<th col=\"2\">Notas</th>","reason":"col não é o atributo HTML usado para mesclar colunas."},{"lang":"html","code":"<td colspan=\"1\">Notas</td>","reason":"O atributo colspan está relacionado a colunas, mas o valor 1 não faz a célula ocupar duas colunas e a estrutura pede um cabeçalho th."},{"lang":"html","code":"<th columns=\"2\">Notas</th>","reason":"columns não é o atributo HTML para ampliar uma célula horizontalmente."}],"hints":["Observe se a célula cresce na horizontal ou na vertical.","O prefixo col em colspan indica a extensão por colunas.","Use o atributo colspan com o número 2; rowspan seria usado para linhas."],"e":"O atributo colspan define quantas colunas uma célula ocupa. Com colspan=\"2\", o cabeçalho Notas se estende pelas duas colunas da tabela.","m":"colspan = colunas; rowspan = linhas.","clues":["ocupa visualmente","duas colunas","cabeçalho"],"clueReason":"A direção horizontal e a quantidade de colunas definem o atributo que precisa ser usado."},{"id":"new-css-margin-padding","t":"css","topic":"CSS: margin e padding","origin":"inédita","difficulty":"fácil","s":"Compare as caixas A e B no miniquadro. Ambas possuem uma borda. Na caixa A, o espaço aparece **entre o texto e a borda**; na caixa B, o espaço aparece **fora da borda**, separando-a do fundo externo.","v":"<div style=\"display:flex;gap:8px;align-items:stretch;flex-wrap:wrap\"><div style=\"flex:1;min-width:90px;background:#dbeafe;padding:5px;border-radius:4px\"><b style=\"font-size:11px\">Caixa A</b><div style=\"border:2px solid #2563eb;background:#fff;padding:14px;text-align:center\">Texto</div></div><div style=\"flex:1;min-width:90px;background:#dbeafe;padding:5px;border-radius:4px\"><b style=\"font-size:11px\">Caixa B</b><div style=\"border:2px solid #2563eb;background:#fff;margin:14px;text-align:center\">Texto</div></div></div>","k":["css",".caixa-a { padding: 14px; }\n.caixa-b { margin: 14px; }"],"q":"Qual interpretação relaciona corretamente a propriedade e o espaço mostrado em cada caixa?","correct":{"text":"A utiliza padding para criar espaço interno; B utiliza margin para criar espaço externo."},"wrong":[{"text":"A utiliza margin para criar espaço interno; B utiliza padding para criar espaço externo.","reason":"As propriedades foram invertidas: padding cria espaço interno e margin cria espaço externo."},{"text":"As duas utilizam border-radius, que controla o espaço entre texto e borda.","reason":"border-radius arredonda os cantos e não controla os espaços internos ou externos."},{"text":"A utiliza width e B utiliza height para criar os espaços apresentados.","reason":"width e height definem dimensões; não representam os espaçamentos indicados."},{"text":"A utiliza border e B utiliza color para afastar o texto da borda.","reason":"border define a borda e color define a cor do texto; nenhuma das duas cria o espaçamento descrito."}],"hints":["Observe de que lado da borda o espaço aparece.","O espaço dentro da caixa é diferente do espaço que separa caixas vizinhas.","Padding é interno; margin é externo. Border-radius e color têm outras funções."],"e":"A caixa A usa padding, que cria espaço entre o conteúdo e a borda. A caixa B usa margin, que cria espaço fora da borda, separando o elemento do que está ao redor.","m":"padding = espaço por dentro; margin = espaço por fora.","clues":["entre o texto e a borda","fora da borda"],"clueReason":"As expressões localizam o espaço em relação à borda e permitem distinguir padding de margin."},{"id":"new-js-change-event","t":"js","topic":"JavaScript: evento change","origin":"inédita","difficulty":"médio","s":"Uma página possui uma lista de seleção. O desenvolvedor quer executar uma função **quando o valor selecionado mudar**, e não apenas quando a pessoa clicar no campo.","k":["html","<select id=\"curso\">\n  <option>HTML</option>\n  <option>CSS</option>\n</select>"],"q":"Qual registro de evento atende ao comportamento descrito?","correct":{"lang":"js","code":"document.getElementById(\"curso\").addEventListener(\"change\", function () {\n  console.log(\"Opção alterada\");\n});"},"wrong":[{"lang":"js","code":"document.getElementById(\"curso\").addEventListener(\"click\", function () {\n  console.log(\"Opção alterada\");\n});","reason":"click reage ao clique; a questão pede especificamente a mudança do valor selecionado."},{"lang":"js","code":"document.getElementById(\"curso\").addEventListener(\"load\", function () {\n  console.log(\"Opção alterada\");\n});","reason":"load está relacionado ao carregamento de recursos ou da página, não à alteração da seleção."},{"lang":"js","code":"document.getElementById(\"curso\").addEventListener(\"submit\", function () {\n  console.log(\"Opção alterada\");\n});","reason":"submit é usado para o envio de um formulário."},{"lang":"js","code":"document.getElementById(\"curso\").change(function () {\n  console.log(\"Opção alterada\");\n});","reason":"A propriedade change não é chamada dessa forma; addEventListener registra o evento e a função correspondente."}],"hints":["Releia a ação exata que deve disparar a função.","O enunciado destaca a alteração do valor, não apenas o clique.","Use addEventListener e o evento change para detectar a mudança da seleção."],"e":"O evento change é disparado quando o valor de um campo de formulário é alterado. addEventListener registra a função que será executada nesse momento.","m":"change = valor mudou; click = houve clique.","clues":["valor selecionado mudar","não apenas quando clicar"],"clueReason":"A distinção entre alteração de valor e clique simples aponta para o evento change."},{"id":"new-php-concat","t":"php","topic":"PHP: concatenação e echo","origin":"inédita","difficulty":"fácil","s":"Considere a variável <code>$nome</code> com o valor “Ana”. O programa deve exibir a frase **Olá, Ana!** usando <code>echo</code> e concatenação de texto.","q":"Qual trecho PHP realiza corretamente essa saída?","correct":{"lang":"php","code":"<?php\n$nome = \"Ana\";\necho \"Olá, \" . $nome . \"!\";\n?>"},"wrong":[{"lang":"php","code":"<?php\n$nome = \"Ana\";\necho \"Olá, \" + $nome + \"!\";\n?>","reason":"Em PHP, o ponto (.) é usado para concatenar strings; o sinal + é usado para operações numéricas."},{"lang":"php","code":"<?php\nnome = \"Ana\";\necho \"Olá, \" . nome . \"!\";\n?>","reason":"Variáveis PHP começam com o símbolo $."},{"lang":"php","code":"<?php\n$nome = \"Ana\"\necho \"Olá, \" . $nome . \"!\";\n?>","reason":"Falta o ponto e vírgula ao final da atribuição da variável."},{"lang":"php","code":"<?php\n$nome = \"Ana\";\necho \"Olá, \" $nome \"!\";\n?>","reason":"Os fragmentos de texto e a variável precisam ser concatenados com o operador ponto (.)."}],"hints":["Observe qual operador une partes de texto em PHP.","Não confunda o operador de concatenação com o operador de soma.","Use ponto (.) entre a string inicial, a variável e a string final; lembre-se do cifrão e do ponto e vírgula."],"e":"O código atribui Ana à variável $nome e usa o operador ponto (.) para unir as partes do texto na instrução echo.","m":"Concatenação em PHP = ponto (.). Variáveis começam com $ e comandos terminam com ;.","clues":["echo","concatenação","Olá, Ana!"],"clueReason":"O enunciado nomeia a operação e a instrução PHP que devem ser usadas."},{"id":"new-angular-ngif","t":"ang","topic":"Angular: diretiva ngIf","origin":"inédita","difficulty":"médio","s":"Em um componente Angular, a variável <code>nota</code> contém a nota do estudante. A mensagem “Aprovado” deve **aparecer somente quando a nota for maior ou igual a 7**.","q":"Qual trecho de template realiza corretamente essa condição?","correct":{"lang":"html","code":"<p *ngIf=\"nota >= 7\">Aprovado</p>"},"wrong":[{"lang":"html","code":"<p ngClass=\"nota >= 7\">Aprovado</p>","reason":"ngClass altera classes CSS; não controla a existência do elemento conforme a condição."},{"lang":"html","code":"<p *ngFor=\"nota >= 7\">Aprovado</p>","reason":"ngFor repete elementos a partir de uma coleção; não é a diretiva condicional descrita."},{"lang":"html","code":"<p *ngIf=\"nota > 7\">Aprovado</p>","reason":"O operador > exclui a nota 7, mas o enunciado pede maior ou igual a 7."},{"lang":"html","code":"<p *ngIf=\"nota = 7\">Aprovado</p>","reason":"A condição precisa comparar com >=; um único = não representa maior ou igual."}],"hints":["A mensagem deve existir ou não conforme uma condição.","A diretiva estrutural condicional do Angular é ngIf.","Confira os dois detalhes: o asterisco antes de ngIf e o operador >= para incluir a nota 7."],"e":"*ngIf é uma diretiva estrutural que exibe o elemento quando a condição é verdadeira. O operador >= inclui notas iguais a 7 e maiores que 7.","m":"*ngIf = condição; *ngFor = repetição; ngClass = classe CSS.","clues":["aparecer somente quando","maior ou igual a 7"],"clueReason":"A mensagem depende de uma condição booleana, e o limite inclui o valor 7."},{"id":"new-react-usestate-onclick","t":"rea","topic":"React: useState e onClick","origin":"inédita","difficulty":"médio","s":"Um componente React deve iniciar um contador em zero. Ao clicar no botão, o valor exibido precisa aumentar em uma unidade, usando **estado do componente**.","k":["jsx","function Contador() {\n  // O componente deve mostrar o valor de contador\n  return <button>Adicionar</button>;\n}"],"q":"Qual implementação usa corretamente useState e onClick para atualizar o contador?","correct":{"lang":"jsx","code":"function Contador() {\n  const [contador, setContador] = useState(0);\n  return <button onClick={() => setContador(contador + 1)}>\n    {contador}\n  </button>;\n}"},"wrong":[{"lang":"jsx","code":"function Contador() {\n  let contador = 0;\n  return <button onClick={contador++}>\n    {contador}\n  </button>;\n}","reason":"A variável local não representa o estado React, e a expressão é executada durante a renderização em vez de registrar uma função."},{"lang":"jsx","code":"function Contador() {\n  const [contador, setContador] = useState(0);\n  return <button onClick={setContador(contador + 1)}>\n    {contador}\n  </button>;\n}","reason":"A chamada de setContador acontece imediatamente durante a renderização; onClick deve receber uma função."},{"lang":"jsx","code":"function Contador() {\n  const [contador, setContador] = useState(0);\n  return <button onclick={() => setContador(contador + 1)}>\n    {contador}\n  </button>;\n}","reason":"Em JSX, o evento é escrito com camelCase: onClick, com C maiúsculo."},{"lang":"jsx","code":"function Contador() {\n  const [contador] = useState(0);\n  return <button onClick={() => contador = contador + 1}>\n    {contador}\n  </button>;\n}","reason":"O estado não deve ser alterado diretamente; use a função setter retornada por useState."}],"hints":["Observe a expressão “estado do componente”.","useState fornece o valor atual e uma função setter para atualizá-lo.","onClick deve receber uma função; essa função chama o setter. Não altere o estado diretamente."],"e":"useState cria o estado inicial contador=0 e fornece setContador. O onClick recebe uma função que executa setContador(contador + 1), atualizando o valor na tela.","m":"useState = estado + setter; onClick recebe uma função, escrita em camelCase.","clues":["estado do componente","ao clicar","aumentar em uma unidade"],"clueReason":"As expressões identificam o uso de estado reativo e um manipulador de clique."}];


// ===== Emuladores interativos (só onde há exemplo visual com sentido pedagógico) =====
const EMU_NOTICE="<b>INTERAÇÃO DISPONÍVEL:</b> clique nos elementos e teste o comportamento da simulação antes de responder.";
const EMU={
  "base-028":'<div class="emu-box" data-emu="hover" tabindex="0" role="img" aria-label="Caixa. Passe o mouse por cima para testar"></div>',
  "base-005":'<div class="emu-row" data-emu="click"><button class="m-b" type="button">Enviar</button> <span class="m-ok" hidden>Enviado!</span> <button class="emu-reset" type="button" hidden>↺ reiniciar</button></div>',
  "disc-js-click-code":'<div class="emu-row" data-emu="click"><button class="m-b" type="button">Clique aqui</button> <span class="m-ok" hidden>Você clicou!</span> <button class="emu-reset" type="button" hidden>↺ reiniciar</button></div>',
  "disc-js-events":'<div class="emu-row" data-emu="click"><button class="m-b" type="button">Enviar</button> <span class="m-ok" hidden>Mensagem exibida após o evento</span> <button class="emu-reset" type="button" hidden>↺ reiniciar</button></div>',
  "base-037":'<div class="emu-row" data-emu="counter" data-start="0" data-where="inside"><button class="m-b" type="button">0</button> <button class="emu-reset" type="button" hidden>↺ reiniciar</button></div>',
  "new-react-usestate-onclick":'<div class="emu-row" data-emu="counter" data-start="0" data-where="beside"><button class="m-b" type="button">Adicionar</button> <span class="emu-val">Valor exibido: <b class="emu-n">0</b></span> <button class="emu-reset" type="button" hidden>↺ reiniciar</button></div>',
  "base-035":'<div class="emu-row" data-emu="toggle"><label class="emu-lbl"><input type="checkbox" checked> logado = <b class="emu-state">true</b></label><div class="emu-out"></div></div>',
  "new-angular-ngif":'<div class="emu-row" data-emu="nota"><label class="emu-lbl">nota = <b class="emu-v">6</b> <input type="range" min="0" max="10" step="1" value="6" aria-label="Valor da variável nota"></label><div class="emu-out"></div></div>',
  "new-js-change-event":'<div class="emu-row" data-emu="select"><select class="emu-sel" aria-label="Lista de seleção"><option>HTML</option><option>CSS</option></select> <span class="m-ok" hidden>Opção alterada</span></div>'
};
function emuInit(root){
  root.querySelectorAll("[data-emu]").forEach(el=>{
    const k=el.dataset.emu,rs=el.querySelector(".emu-reset");
    if(k==="hover"){
      const on=()=>el.classList.add("on"),off=()=>el.classList.remove("on");
      el.addEventListener("mouseover",on);el.addEventListener("mouseout",off);
      el.addEventListener("focus",on);el.addEventListener("blur",off);
      el.addEventListener("touchstart",on,{passive:true});el.addEventListener("touchend",()=>setTimeout(off,700));
    }else if(k==="click"){
      const b=el.querySelector("button.m-b"),m=el.querySelector(".m-ok");
      b.addEventListener("click",()=>{m.hidden=false;rs.hidden=false});
      rs.addEventListener("click",()=>{m.hidden=true;rs.hidden=true;b.focus()});
    }else if(k==="counter"){
      const b=el.querySelector("button.m-b"),nEl=el.querySelector(".emu-n"),st=+el.dataset.start||0;let n=st;
      const draw=()=>{if(el.dataset.where==="inside")b.textContent=n;else nEl.textContent=n};
      b.addEventListener("click",()=>{n++;draw();rs.hidden=false});
      rs.addEventListener("click",()=>{n=st;draw();rs.hidden=true;b.focus()});
    }else if(k==="toggle"){
      const c=el.querySelector("input"),st=el.querySelector(".emu-state"),out=el.querySelector(".emu-out");
      const up=()=>{st.textContent=c.checked;out.innerHTML=c.checked?'<p style="margin:6px 0 0">Bem-vindo</p>':'<span class="emu-none">(nenhum elemento na tela)</span>'};
      c.addEventListener("change",up);up();
    }else if(k==="nota"){
      const r=el.querySelector("input"),v=el.querySelector(".emu-v"),out=el.querySelector(".emu-out");
      const up=()=>{v.textContent=r.value;out.innerHTML=+r.value>=7?'<span class="m-ok">Aprovado</span>':'<span class="emu-none">(nenhum elemento na tela)</span>'};
      r.addEventListener("input",up);up();
    }else if(k==="select"){
      const sl=el.querySelector("select"),m=el.querySelector(".m-ok");
      sl.addEventListener("change",()=>{m.hidden=false});
    }
  });
}
function optionHTML(o){if(o.code)return FO(K(o.lang||'html',o.code));const content=o.html!==undefined?o.html:o.text;return typeof content==='string'?formatEmbeddedCode(content):content}
function buildQuestion(d){
  const source=[d.correct,...d.wrong];
  // Se o código correto vem em várias linhas (uma declaração por linha), as alternativas CSS compactas
  // ganham o mesmo layout (só espaços/quebras, sem mudar tokens), para a forma do bloco não entregar a resposta.
  const cssOpen=/\{[ \t]*\n/,expCss=!!(d.correct&&d.correct.lang==="css"&&cssOpen.test(d.correct.code||""));
  const lay=o=>expCss&&o.lang==="css"&&o.code&&!cssOpen.test(o.code)?{...o,code:formatCSS(o.code)}:o;
  const baseOptions=source.map((o,k)=>({id:d.id+'-option-'+String(k+1),html:optionHTML(lay(o)),reason:k?(d.wrong[k-1].reason||'A alternativa não corresponde ao enunciado.') : ''}));
  const q={...d,o:baseOptions.map(o=>o.html),x:baseOptions.map(o=>o.reason),a:0,baseOptions,correctOptionId:baseOptions[0].id,n:null};
  q.kind=d.kind||'normal';q.hints=d.hints||[d.h||'Observe as palavras-chave.',d.h||'Associe a pista ao conceito.',d.m||'Elimine as alternativas incompatíveis.'];
  q.clues=d.clues||[];q.topic=d.topic||TOP[d.t]?.n||d.t;
  q.type=q.kind==='discursive'?'discursiva adaptada':'objetiva normal';
  return q;
}
const Q=RAW_QUESTIONS.concat(PDF_QUESTIONS.map(buildQuestion),NEW_QUESTIONS.map(buildQuestion),DISCURSIVE_QUESTIONS.map(buildQuestion));
const QO=Q.slice();
let shuffle=true;

function sourceGroupLabels(q){
  if(Array.isArray(q.sourceGroups))return q.sourceGroups;
  const pdf=String(q.pdf||"").toLowerCase(),groups=[];
  if(/av2\s*sábado|av2\s*sabado/.test(pdf))groups.push("AV2 (DIA 1)");
  if(/av2\s*dia\s*2/.test(pdf))groups.push("AV2 (DIA 2)");
  if(/2ch/.test(pdf))groups.push("AV2 (2ª CH)");
  return groups;
}
function sourceBadges(q){
  const badges=[];
  if(q.origin==="variante")badges.push('<span class="source-badge variant" title="Questão reformulada a partir de conteúdos das avaliações, não uma transcrição literal.">VARIANTE INSPIRADA</span>');
  else if(q.origin==="inédita")badges.push('<span class="source-badge new">NOVA / INÉDITA</span>');
  const cls={"AV2 (DIA 1)":"day1","AV2 (DIA 2)":"day2","AV2 (2ª CH)":"ch"};
  sourceGroupLabels(q).forEach(label=>{
    if(cls[label])badges.push(`<span class="source-badge ${cls[label]}">${label}</span>`);
  });
  return badges.join("");
}
function originDescription(q){
  if(q.origin==="variante")return "variante inspirada";
  if(q.origin==="inédita")return "nova / inédita";
  if(q.origin==="original")return "questão original da avaliação";
  if(q.origin==="adaptada")return "discursiva adaptada";
  return q.origin||"banco anterior";
}

const md=s=>formatEmbeddedCode(s).replace(/\*\*(.+?)\*\*/g,"<mark>$1</mark>");
const sents=s=>(s.match(/[^.!?]+(?:[.!?]+|$)\s*/g)||[s]).map(x=>x.trim()).filter(Boolean);

const AUDIO_FILES={crash:"sounds/crash.mp3",glitch:"sounds/glitch.mp3",music:"sounds/music.mp3",correct:"sounds/correct.mp3",fail:"sounds/fail.mp3",title:"sounds/title.mp3"}; // arquivos de som (pasta sounds/)
/* ===== Áudio via Web Audio API (funciona no Android, sem arquivos externos) ===== */
/* Volume do usuário (0–1) — controle visível só no desktop; guarda a escolha no navegador. */
let userVol=1;
try{const v=parseFloat(localStorage.getItem("adf-volume"));if(v>=0&&v<=1)userVol=v}catch(e){}
function setUserVol(v,save){
  userVol=Math.min(1,Math.max(0,v));
  if(master)master.gain.value=.6*userVol;
  document.querySelectorAll(".volr").forEach(r=>{r.value=Math.round(userVol*100)});
  if(save){try{localStorage.setItem("adf-volume",String(userVol))}catch(e){}}
}
let AC=null,master=null,mbus=null,timer=null,track=null,step=0,nextT=0;
function ensureAudio(){
  if(!AC){
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;
    try{AC=document.documentElement.classList.contains("lite")?new C({sampleRate:22050,latencyHint:"playback"}):new C()}catch(e){AC=new C()}
    master=AC.createGain();master.gain.value=.6*userVol;master.connect(AC.destination);
    mbus=AC.createGain();mbus.gain.value=document.documentElement.classList.contains("lite")?.8:1;mbus.connect(master);
  }
  if(AC.state!=="running"){const r=AC.resume();r&&r.then&&r.then(()=>{startTitle()},()=>{})}
  return true;
}
// "destrava" o áudio no primeiro toque (exigência do Android/Chrome)
["touchstart","touchend","pointerdown","pointerup","mousedown","click","keydown"].forEach(ev=>document.addEventListener(ev,()=>{
  if(ensureAudio()){decodeAll();const b=AC.createBuffer(1,1,22050),s=AC.createBufferSource();s.buffer=b;s.connect(AC.destination);s.start(0);startTitle()}
},{passive:true}));
document.addEventListener("visibilitychange",()=>{
  if(!AC)return;
  if(document.hidden)AC.suspend();else if(sound){AC.resume();setTimeout(syncMusic,150)}
});
const hz=n=>440*Math.pow(2,(n-69)/12);
function tone(f,when,dur,type,vol,dest){
  const o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(0,when);
  g.gain.linearRampToValueAtTime(vol,when+.015);
  g.gain.exponentialRampToValueAtTime(.0001,when+dur);
  o.connect(g);g.connect(dest||master);o.start(when);o.stop(when+dur+.05);
}
// Música calma de foco (durante a questão) e música tensa: 20_sec dos 30 s até 10 s, depois 10_sec nos últimos 10 s
const TR={
  q:{bpm:92,notes:[60,64,67,72,67,64,62,65,69,74,69,65,59,62,67,71,67,62,60,64,67,72,76,72,67,64,62,67,71,67,64,62],bass:[48,48,45,45,43,43,48,48]},
  c:{bpm:150,notes:[57,60,64,57,60,64,57,60,56,59,64,56,59,64,56,59],bass:[45,45,45,45,44,44,44,44]}
};
function sched(){
  if(!AC||!track)return;
  const T0=TR[track],sp=60/T0.bpm/2;
  while(nextT<AC.currentTime+.3){
    const n=T0.notes[step%T0.notes.length];
    if(track==="q"){
      tone(hz(n),nextT,sp*1.6,"triangle",.16);
      if(step%4===0)tone(hz(T0.bass[(step/4)%T0.bass.length|0]),nextT,sp*3.6,"sine",.22);
    }else{
      tone(hz(n),nextT,sp*.9,"square",.07);
      tone(hz(T0.bass[(step/2)%T0.bass.length|0]),nextT,sp*.9,"sawtooth",.09);
      if(step%2===0)tone(1800,nextT,.03,"square",.04);
    }
    nextT+=sp;step++;
  }
}
const BUF={},KEY={m:"music",ok:"correct",no:"fail"};
let src=null,wantMusic=false,decoding=false,srcT0=0,srcOff=0,qStart=0;
// segundos já decorridos da questão (relógio real, é a referência de tudo)
const elapsed=()=>Math.min(T,(performance.now()-qStart)/1000);
function gameOn(){return !$("game").classList.contains("hidden")}
// Gera uma faixa instrumental curta quando um áudio embutido estiver ausente ou inválido.
// O buffer é música real (kick, caixa, chimbal e baixo), não silêncio, e pode ser analisado pelo AnalyserNode.
function makeFallbackBuffer(kind){
  if(!AC)return null;
  const sr=AC.sampleRate,duration=8,bpm=kind==="title"?96:92;
  const buffer=AC.createBuffer(1,Math.ceil(sr*duration),sr),data=buffer.getChannelData(0);
  const beat=60/bpm;
  function add(start,span,fn){
    const a=Math.max(0,Math.floor(start*sr)),b=Math.min(data.length,Math.ceil((start+span)*sr));
    for(let j=a;j<b;j++){const t=(j-a)/sr;data[j]+=fn(t)}
  }
  for(let t=0,n=0;t<duration;t+=beat,n++){
    // bum grave em cada tempo
    add(t,.24,x=>{const env=Math.exp(-x*18),f=92-48*Math.min(1,x/.18);return Math.sin(2*Math.PI*f*x)*env*.48});
    // caixa nos tempos 2 e 4
    if(n%4===1||n%4===3)add(t,.16,x=>{const env=Math.exp(-x*24),noise=(Math.random()*2-1);return (noise*.55+Math.sin(2*Math.PI*185*x)*.25)*env*.22});
    // chimbal em subdivisões
    for(const off of [0,beat/2])add(t+off,.045,x=>(Math.random()*2-1)*Math.exp(-x*85)*.055);
    // baixo tonal discreto
    add(t,.34,x=>Math.sin(2*Math.PI*(kind==="title"?55:49)*x)*Math.exp(-x*5)*.10);
  }
  for(let j=0;j<data.length;j++)data[j]=Math.max(-.92,Math.min(.92,data[j]));
  return buffer;
}
function decodeAll(){
  if(decoding||!AC)return;decoding=true;
  const dec=n=>new Promise(res=>{
    let settled=false;
    const finish=buf=>{
      if(settled)return;settled=true;
      if(buf)BUF[n]=buf;
      else if(n==="music"||n==="title")BUF[n]=makeFallbackBuffer(n);
      if(n==="music"&&wantMusic&&sound&&!locked&&gameOn())startMusic(elapsed());
      if(n==="title")startTitle();
      res();
    };
    try{
      const url=AUDIO_FILES[n];
      if(!url){finish(null);return}
      fetch(url).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(ab=>{
        const p=AC.decodeAudioData(ab,finish,()=>finish(null));
        if(p&&p.then)p.then(finish,()=>finish(null));
      }).catch(()=>finish(null));
    }catch(e){finish(null)}
  });
  // Decodifica uma faixa por vez para evitar picos de memória em celulares.
  dec("title").then(()=>{
    let chain=Promise.resolve();
    ["glitch","music","correct","fail","crash"].forEach(n=>{chain=chain.then(()=>new Promise(r=>setTimeout(r,250))).then(()=>dec(n))});
  }).catch(()=>{decoding=false});
}
// toca a faixa a partir do segundo "off", alinhada ao relógio da questão
function startMusic(off){
  wantMusic=true;
  if(!ensureAudio())return;
  decodeAll();
  if(src){try{src.stop()}catch(e){}try{src.disconnect()}catch(e){}src=null}
  const buf=BUF.music;
  if(!buf)return; // ainda decodificando: começa assim que ficar pronto, já no ponto certo
  if(off>=buf.duration-.05)return;
  src=AC.createBufferSource();src.buffer=buf;src.loop=false;src.connect(mbus||master);
  srcOff=Math.max(0,off);srcT0=AC.currentTime;
  src.start(0,srcOff);
}
// música da tela de título: toca em loop enquanto a tela inicial estiver visível
let tsrc=null,tT0=0,bt=0;
function onTitle(){return !$("start").classList.contains("hidden")}
function hint(){const t=$("tapHint");if(t)t.classList.toggle("hidden",!!tsrc||!sound)}
// ===== Batida sincronizada com a BATERIA da música de título =====
// Os tempos abaixo (segundos dentro da faixa, ~128,3 BPM, 1ª batida em ~14,82 s, o ataque que surge após o silêncio do grave em 14,80 s) foram medidos no próprio áudio, no ataque do
// bumbo/bateria — e não no grave sustentado do baixo. Sem analisador ao vivo: não existe atraso de detecção (antes: 120–150 ms).
const BEAT_TIMES=[14.82,15.153,15.621,16.089,16.558,17.025,17.495,17.963,18.43,18.9,19.368,19.837,20.303,20.773,21.241,21.711,22.18,22.648,23.116,23.585,24.051,24.521,24.99,25.457,25.926,26.395,26.863,27.32,27.799,28.268,28.735,29.202,29.672,30.173,30.607,31.078,31.545,32.011,32.479,32.948,33.417,33.884,34.352,34.795,35.288,35.745,36.224,36.692,37.157,37.628,38.095,38.56,39.029,39.531,39.964,40.464,40.898,41.367,41.833,42.299,42.767,43.236,43.701,44.17,44.636,45.1,45.569,46.034,46.501,46.969,47.435,47.932,48.367,48.834,49.291,49.744,50.229,50.698,51.186,51.631,52.093,52.56,53.028,53.496,53.957,54.424,54.889,55.358,55.82,56.289,56.754,57.222,57.683,58.154,58.618,59.058,59.549,60.02,60.484,60.952,61.415,61.883,62.348,62.816,63.279,63.745,64.214,64.679,65.141,65.643,66.075,66.54,67.003,67.466,67.943,68.384,68.861];
const BEAT_STR=[0.9,1.0,1.0,0.67,0.9,0.89,0.95,0.69,0.78,0.99,0.98,0.72,0.8,0.99,0.78,0.54,0.61,0.9,0.75,0.92,0.68,0.97,0.87,0.94,0.59,0.95,0.63,0.51,0.65,0.53,0.71,0.56,0.67,0.57,0.74,0.76,0.72,0.91,0.62,0.91,0.77,0.84,0.58,0.52,0.79,0.53,0.7,0.63,0.67,0.8,0.98,0.85,0.96,0.6,0.97,0.59,0.82,0.87,0.81,0.73,0.86,0.73,0.7,0.85,0.83,0.68,0.76,0.89,0.82,0.88,0.77,0.56,0.81,0.89,0.55,0.5,0.58,0.61,0.49,0.47,0.93,0.93,0.57,0.51,0.86,0.83,0.92,0.66,0.84,0.88,0.71,0.6,0.64,0.79,0.54,0.5,0.55,0.75,0.78,0.64,0.66,0.94,0.96,0.62,0.65,0.74,0.46,0.47,0.48,0.48,0.49,0.56,0.52,0.69,0.45,0.46,0.45];
const BEAT_LOOP=70.176;   // duração da faixa (usa a duração real do buffer quando já decodificado)
const BEAT_VIBE_LEAD=.04; // vibra ~40 ms antes: o motor do celular leva esse tempo para começar a mexer
const BEAT_VIS_LEAD=.016; // desenha ~1 quadro antes para o clarão aparecer junto com o som
const BEAT_MISS=.12;      // batida que passou há mais de 120 ms (aba travada etc.) é ignorada, nunca disparada atrasada
let beatRaf=0,beatPulse=0,beatEnabled=true,beatLastFrame=0,beatPN=-1,beatVN=-1;
const beatLen=()=>(BUF&&BUF.title&&BUF.title.duration)||BEAT_LOOP;
// tempo absoluto (s desde o início da música) da n-ésima batida, contando as voltas do loop
function beatAbs(n){const N=BEAT_TIMES.length;return Math.floor(n/N)*beatLen()+BEAT_TIMES[n%N]}
// posição (s) do que está sendo OUVIDO agora (descontando a latência de saída do aparelho)
function beatPos(){
  let heard=null;
  try{if(AC.getOutputTimestamp){const o=AC.getOutputTimestamp();if(o&&o.contextTime>0)heard=o.contextTime}}catch(e){}
  if(heard===null)heard=AC.currentTime-(AC.outputLatency||0);
  return heard-tT0;
}
// escolhe a primeira batida que ainda não passou (chamado ao iniciar e ao voltar do segundo plano)
function alignBeat(){
  if(!tsrc||!AC)return;
  const pos=beatPos();let n=0;
  while(beatAbs(n)<pos-BEAT_MISS&&n<1e6)n++;
  beatPN=beatVN=n;
}
function beatStop(){
  if(beatRaf){cancelAnimationFrame(beatRaf);beatRaf=0}
  const el=document.querySelector("#start .brandlogo");
  if(el){el.style.transform="";el.style.filter="";el.style.willChange=""}
  beatPulse=0;beatLastFrame=0;beatPN=beatVN=-1;
  try{if(navigator.vibrate)navigator.vibrate(0)}catch(e){}
}
function beatImpact(strength){
  beatPulse=Math.max(beatPulse,Math.min(1,.5+strength*.5));
}
function beatVibe(strength){
  if(!beatEnabled||typeof navigator==="undefined"||typeof navigator.vibrate!=="function")return;
  try{navigator.vibrate(Math.round(45+Math.max(0,Math.min(1,strength))*40))}catch(e){}
}
function beatFrame(){
  beatRaf=0;
  if(!tsrc||!AC||!onTitle()){beatStop();return}
  const now=performance.now();
  const dt=beatLastFrame?Math.min(.08,(now-beatLastFrame)/1000):.016;
  beatLastFrame=now;
  if(AC.state==="running"&&beatPN>=0){
    const pos=beatPos(),N=BEAT_TIMES.length;
    // vibração (um pouco adiantada)
    while(pos-beatAbs(beatVN)>BEAT_MISS)beatVN++;
    if(pos+BEAT_VIBE_LEAD>=beatAbs(beatVN)){beatVibe(BEAT_STR[beatVN%N]);beatVN++}
    // pulso visual
    while(pos-beatAbs(beatPN)>BEAT_MISS)beatPN++;
    if(pos+BEAT_VIS_LEAD>=beatAbs(beatPN)){beatImpact(BEAT_STR[beatPN%N]);beatPN++}
  }
  beatPulse*=Math.exp(-dt/.115);
  const logo=document.querySelector("#start .brandlogo");
  if(logo){
    const scale=1+beatPulse*.135;
    const glow=beatPulse*18;
    logo.style.transform=`scale(${scale.toFixed(4)})`;
    logo.style.filter=`drop-shadow(0 3px 5px #0002) drop-shadow(0 0 ${glow.toFixed(1)}px rgba(35,190,170,${(.12+beatPulse*.62).toFixed(2)}))`;
  }
  beatRaf=requestAnimationFrame(beatFrame);
}
function logoBeatStart(){
  beatStop();
  alignBeat();
  beatRaf=requestAnimationFrame(beatFrame);
}
function logoBeatStop(){beatStop()}
function setBassEnabled(on){
  beatEnabled=!!on;
  const b=document.getElementById("bassToggle");
  if(b)b.textContent=beatEnabled?"📳 Vibração: ligada":"📳 Vibração: desligada";
  if(!beatEnabled){try{if(navigator.vibrate)navigator.vibrate(0)}catch(e){}}
}
function startTitle(){
  if(tsrc||!sound||!onTitle()||!AC||!BUF.title)return;
  ensureAudio();
  const x=AC.createBufferSource();x.buffer=BUF.title;x.loop=true;
  x.connect(mbus||master);
  x.start(0);tsrc=x;tT0=AC.currentTime;
  hint();logoBeatStart();
}
function stopTitle(){
  if(tsrc){try{tsrc.stop()}catch(e){}try{tsrc.disconnect()}catch(e){}tsrc=null}
  hint();logoBeatStop();
}
function bootTitle(){try{if(ensureAudio()){decodeAll();AC.onstatechange=()=>{if(AC.state==="running")startTitle()}}}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&tsrc)setTimeout(alignBeat,250)});
function syncSndBtns(){document.querySelectorAll(".sndbtn").forEach(b=>b.textContent=sound?"🔊 Música: on":"🔇 Música: off");$("snd").textContent=sound?"🔊":"🔇"}
// corrige desvio entre áudio e relógio (aba em segundo plano, travadas, etc.)
function syncMusic(){
  if(!sound||locked||!wantMusic||!AC||AC.state!=="running")return;
  const e=elapsed();
  if(!src){if(BUF.music&&e<BUF.music.duration-.05)startMusic(e);return}
  if(Math.abs((srcOff+AC.currentTime-srcT0)-e)>.25)startMusic(e);
}
function stopAudio(){clearInterval(timer);timer=null;track=null;wantMusic=false;if(src){try{src.stop()}catch(e){}try{src.disconnect()}catch(e){}src=null}}
let sfxSrc=null;
function stopSfx(){gsStop();if(sfxSrc){try{sfxSrc.stop()}catch(e){}try{sfxSrc.disconnect()}catch(e){}sfxSrc=null}}
function sfx(k){
  if(!sound||!ensureAudio())return;
  decodeAll();
  const b=BUF[KEY[k]];
  stopSfx();
  if(b){const x=AC.createBufferSource();x.buffer=b;x.connect(master);x.start(0);sfxSrc=x;return}
  const w=AC.currentTime+.02;
  if(k==="ok"){[72,76,79,84].forEach((n,j)=>tone(hz(n),w+j*.09,.28,"triangle",.28))}
  else{[55,52,49].forEach((n,j)=>tone(hz(n),w+j*.16,.3,"sawtooth",.2))}
}
function play(){stopAudio();if(sound)startMusic(elapsed())}
function buzz(){
  try{
    if(!("vibrate" in navigator))return "nosupport";
    return navigator.vibrate(500)?"ok":"blocked";
  }catch(e){return "blocked"}
}
// Dois pulsos mais perceptíveis, mas ainda mais curtos que a vibração de erro.
// A API do navegador não permite definir a força; ela depende do aparelho.
function buzzCorrect(){
  try{
    if(!("vibrate" in navigator))return "nosupport";
    return navigator.vibrate([100,45,130])?"ok":"blocked";
  }catch(e){return "blocked"}
}


function fmt(s){return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}

/* chuva de código (tela de título) */
const MX={on:false,raf:0,cols:[],fs:18,ch:20,last:0,ctx:null,
 G:'<>/{}();=$?:.*#@&[]"+-_0123456789htmlcssjavascriptphpangularreact',
 PD:{bg:"#050d0b",n:"#5ef0d8",m:"#1fae9b",t:"#137d70",h:"#eafffb",glow:"#2fe0c6"},
 PL:{bg:"#e8f5f2",n:"#0a5f54",m:"#137d70",t:"#4fb0a3",h:"#032b26",glow:"rgba(19,125,112,.55)"},
 g(){return this.G[Math.floor(Math.random()*this.G.length)]},
 init(){this.c=$("mx");this.ctx=this.c.getContext("2d");this.size()},
 size(){const c=this.c,lite=document.documentElement.classList.contains("lite"),d=this.d=Math.min(devicePixelRatio||1,2);
  this.fs=lite?18:16;this.ch=Math.round(this.fs*1.15);c.width=Math.round(innerWidth*d);c.height=Math.round(innerHeight*d);
  const n=Math.ceil(innerWidth/this.fs);this.cols=Array.from({length:n},(_,k)=>this.cols[k]||this.col(true));this.cols.length=n;
  this.ctx.font=`700 ${this.fs*d}px Consolas,"Courier New",monospace`;this.ctx.textBaseline="top";this.ctx.textAlign="center"},
 col(first){const rows=Math.ceil(innerHeight/this.ch),len=16+Math.floor(Math.random()*20);
  return{y:first?-len+Math.random()*(rows+len):-len-Math.random()*rows*.12,v:9+Math.random()*13,len,a:Array.from({length:rows+len+2},()=>this.g())}},
 draw(dt){const x=this.ctx,d=this.d,fs=this.fs,ch=this.ch,H=innerHeight,P=document.documentElement.dataset.theme==="dark"?this.PD:this.PL;
  x.globalAlpha=1;x.fillStyle=P.bg;x.fillRect(0,0,this.c.width,this.c.height);
  this.cols.forEach((o,k)=>{
   o.y+=o.v*dt;const hy=Math.floor(o.y),cx=(k*fs+fs/2)*d;
   if(Math.random()<.5)o.a[Math.floor(Math.random()*o.a.length)]=this.g();
   for(let t=o.len;t>=1;t--){
    const r=hy-t;if(r<0||r*ch>H)continue;
    const f=1-t/o.len;x.globalAlpha=Math.pow(f,1.5)*.95;
    x.fillStyle=t<=3?P.n:t<=o.len*.45?P.m:P.t;
    x.fillText(o.a[r%o.a.length],cx,r*ch*d)}
   if(hy>=0&&hy*ch<=H){x.globalAlpha=1;x.fillStyle=P.h;x.shadowColor=P.glow;x.shadowBlur=10*d;
    x.fillText(o.a[hy%o.a.length],cx,hy*ch*d);x.shadowBlur=0}
   if((hy-o.len)*ch>H)this.cols[k]=this.col(false)});
  x.globalAlpha=1},
 loop(t){if(!MX.on)return;MX.raf=requestAnimationFrame(MX.loop);const lite=document.documentElement.classList.contains("lite"),gap=lite?40:16;
  if(t-MX.last<gap)return;const dt=Math.min((t-MX.last)/1000,.1);MX.last=t;MX.draw(dt)},
 start(){if(!this.c)this.init();if(this.on)return;this.on=true;document.body.classList.add("mxon");this.size();this.last=performance.now();
  if(matchMedia("(prefers-reduced-motion:reduce)").matches){for(let k=0;k<30;k++)this.draw(.2);return}
  this.raf=requestAnimationFrame(this.loop)},
 stop(){this.on=false;cancelAnimationFrame(this.raf);document.body.classList.remove("mxon")}};
addEventListener("resize",()=>{if(MX.on)MX.size()});
function show(id){id==="start"?MX.start():MX.stop();["start","game","end"].forEach(x=>$(x).classList.toggle("hidden",x!==id));const av=$("aviso-independencia");if(av)av.style.display=id==="start"?"":"none"}
function toast(m){const e=$("toast");e.textContent=m;e.classList.remove("show");void e.offsetWidth;e.classList.add("show")}
function flash(k){const f=$("flash");f.className="";void f.offsetWidth;f.className="fl-"+k}
// Anti-confete: chuva de gotas ao errar (ou ao estourar o tempo)
let rainRAF=0;
function stopRain(){
  cancelAnimationFrame(rainRAF);rainRAF=0;
  const c=document.getElementById("rain");
  if(c)c.remove();
}
function rain(){
  if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  stopRain();
  const lite=document.documentElement.classList.contains("lite");
  const dark=document.documentElement.dataset.theme==="dark";
  const c=document.createElement("canvas");c.id="rain";c.setAttribute("aria-hidden","true");
  document.body.appendChild(c);
  const dpr=Math.min(window.devicePixelRatio||1,2),W=innerWidth,H=innerHeight;
  c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);
  const x=c.getContext("2d");x.scale(dpr,dpr);
  const N=lite?70:170,DUR=2800,SPAWN=1900,SLANT=.16;
  const drop=first=>({
    x:Math.random()*(W+120)-60,
    y:first?-Math.random()*H*.9:-30-Math.random()*60,
    len:14+Math.random()*20,
    v:950+Math.random()*650,
    w:1+Math.random()*1.3,
    a:.4+Math.random()*.45
  });
  const drops=Array.from({length:N},()=>drop(true));
  const rip=[];
  const rgb=dark?"175,205,235":"60,100,145";
  const tint=dark?"10,18,30":"55,71,89";
  const t0=performance.now();let last=t0;
  (function frame(now){
    const dt=Math.min(.05,(now-last)/1000),el=now-t0;last=now;
    if(el>=DUR){stopRain();return}
    // sobe suave, segura e some no final
    const env=Math.min(1,el/250)*Math.min(1,(DUR-el)/700);
    x.clearRect(0,0,W,H);
    // céu fechado: leve tom cinza-azulado sobre a tela
    x.fillStyle="rgba("+tint+","+(.2*env).toFixed(3)+")";
    x.fillRect(0,0,W,H);
    x.lineCap="round";
    for(const d of drops){
      d.y+=d.v*dt;d.x-=d.v*dt*SLANT;
      if(d.y-d.len>H){
        if(!lite&&el<SPAWN&&rip.length<26)rip.push({x:d.x,y:H-3-Math.random()*8,r:1,a:d.a});
        if(el<SPAWN)Object.assign(d,drop(false));else d.y=H+9999;
      }
      if(d.y<-d.len||d.y>H+d.len)continue;
      x.strokeStyle="rgba("+rgb+","+(d.a*env).toFixed(3)+")";
      x.lineWidth=d.w;
      x.beginPath();x.moveTo(d.x,d.y);x.lineTo(d.x+d.len*SLANT,d.y-d.len);x.stroke();
    }
    // respingos no chão
    for(let k=rip.length-1;k>=0;k--){
      const r=rip[k];r.r+=dt*46;r.a-=dt*1.5;
      if(r.a<=0){rip.splice(k,1);continue}
      x.strokeStyle="rgba("+rgb+","+(r.a*env*.8).toFixed(3)+")";x.lineWidth=1;
      x.beginPath();x.ellipse(r.x,r.y,r.r,r.r*.32,0,0,Math.PI*2);x.stroke();
    }
    rainRAF=requestAnimationFrame(frame);
  })(t0);
}
function boom(o){if(window.confetti){if(document.documentElement.classList.contains("lite")&&o.particleCount)o=Object.assign({},o,{particleCount:Math.ceil(o.particleCount*.25),ticks:90});confetti(Object.assign({disableForReducedMotion:true},o))}}
// Celebração tátil e visual: cada pulso acompanha uma nova explosão de confetes.
function celebrateCorrect(origin){
  buzzCorrect();
  // Primeiro impacto: explosão principal no local da resposta.
  boom({particleCount:105,spread:78,startVelocity:48,decay:.91,scalar:1.08,origin});
  // Segundo impacto (após a pausa da vibração): dois jatos laterais.
  setTimeout(()=>{
    boom({particleCount:58,angle:60,spread:62,startVelocity:44,origin:{x:.02,y:.72}});
    boom({particleCount:58,angle:120,spread:62,startVelocity:44,origin:{x:.98,y:.72}});
  },145);
  // Chuva final de confetes para dar sensação de comemoração.
  setTimeout(()=>boom({particleCount:90,angle:270,spread:125,startVelocity:34,gravity:.9,origin:{x:.5,y:.02}}),300);
}
function chime(){if(!sound||!ensureAudio())return;const w=AC.currentTime+.01;[84,88].forEach((n,j)=>tone(hz(n),w+j*.08,.18,"sine",.14))}
function segs(){[...$("seg").children].forEach((s,n)=>{s.className=n<log.length?(log[n].ok?"ok":"no"):(n===i&&!locked?"cur":"")})}

function assertionParts(s){
  const re=/\s*(\*\*[IVX]+\.\*\*|(?<![A-Za-z0-9])(?:I|II|III|IV|V)\.)\s*/g;
  const matches=[...s.matchAll(re)];
  if(matches.length<2)return null;
  const first=matches[0].index;
  const intro=s.slice(0,first).trim();
  const out=[];
  for(let n=0;n<matches.length;n++){
    const start=matches[n].index+matches[n][0].length;
    const end=n+1<matches.length?matches[n+1].index:s.length;
    const label=matches[n][1].replace(/\*/g,'');
    const body=s.slice(start,end).trim().replace(/[;.]\s*$/,'');
    out.push({label,body});
  }
  return {intro,items:out};
}
function caseHTML(s){
  const d=k=>`animation-delay:${(k*.07).toFixed(2)}s`;
  const parts=assertionParts(s);
  if(parts){
    const intro=parts.intro?`<span class="snt" style="display:block;${d(0)}">${md(parts.intro)}</span>`:'';
    return intro+`<div class="assertion-list">${parts.items.map((x,k)=>`<div class="assertion-line snt" style="${d(k+1)}"><b>${x.label}</b> ${md(x.body)}</div>`).join('')}</div>`;
  }
  const a=s.split("\n").map(x=>x.replace(/^-/,""));
  return `<span class="snt" style="display:block;${d(0)}">${md(a[0])}</span>`+(a.length>1?`<ul class="bl">${a.slice(1).map((x,k)=>`<li class="snt" style="${d(k+1)}">${md(x)}</li>`).join("")}</ul>`:"");
}
function flat(s){const parts=assertionParts(s);if(parts)return `${md(parts.intro)}<div class="assertion-list">${parts.items.map(x=>`<div class="assertion-line"><b>${x.label}</b> ${md(x.body)}</div>`).join('')}</div>`;return md(s.split("\n").map(x=>x.replace(/^- /,"")).join(" \u2022 "))}
let _was=0;
function fireSet(a){
  const c=$("stc"),l=streak>=8?4:streak>=5?3:streak>=3?2:streak>=1?1:0;
  c.dataset.lvl=l;c.classList.remove("pop","out");void c.offsetWidth;
  if(a==="up")c.classList.add("pop");
  else if(a>0){c.classList.add("out");setTimeout(()=>c.classList.remove("out"),1200)}
}

const PICK=a=>a[Math.floor(Math.random()*a.length)],RI=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const PHPGEN=[
()=>{const[v,l,ok,no]=PICK([["nota",6,"Aprovado","Reprovado"],["idade",18,"Maior de idade","Menor de idade"],["temperatura",30,"Está quente","Está agradável"],["estoque",10,"Estoque suficiente","Estoque baixo"]]),x=l+PICK([-3,-2,2,3,4]);
 return{s:`Guarde o valor <b>${x}</b> na variável <code>$${v}</code>. Se ela for <b>maior ou igual a ${l}</b>, exiba <b>"${ok}"</b>; caso contrário, exiba <b>"${no}"</b>.`,c:`<?php\n$${v} = ${x};\nif ($${v} >= ${l}) {\n  echo "${ok}";\n} else {\n  echo "${no}";\n}\n?>`}},
()=>{const n=RI(3,7),t=PICK(["Item","Aluno","Produto","Linha"]);
 return{s:`Use um <b>for</b> para exibir <b>"${t} 1"</b> até <b>"${t} ${n}"</b>, cada um seguido de <code>&lt;br&gt;</code>.`,c:`<?php\nfor ($i = 1; $i <= ${n}; $i++) {\n  echo "${t} " . $i . "<br>";\n}\n?>`}},
()=>{const nm=PICK(["Pedro","Marina","Lucas","Bia"]),t=RI(10,90);
 return{s:`Guarde <b>"${nm}"</b> em <code>$nome</code> e <b>${t}</b> em <code>$total</code>. Exiba: <b>Olá, ${nm}! Total: ${t}</b>`,c:`<?php\n$nome = "${nm}";\n$total = ${t};\necho "Olá, " . $nome . "! Total: " . $total;\n?>`}},
()=>{const n=RI(3,6);
 return{s:`Use um <b>while</b> para contar de <b>${n} até 1</b>, exibindo cada número seguido de <code>&lt;br&gt;</code>.`,c:`<?php\n$n = ${n};\nwhile ($n >= 1) {\n  echo $n . "<br>";\n  $n--;\n}\n?>`}},
()=>{const l=PICK([["frutas","maçã","uva","pera"],["cores","azul","verde","rosa"],["cursos","HTML","CSS","PHP"]]);
 return{s:`Crie o array <code>$${l[0]}</code> com <b>"${l[1]}", "${l[2]}" e "${l[3]}"</b> e use um <b>foreach</b> para exibir cada item seguido de <code>&lt;br&gt;</code>.`,c:`<?php\n$${l[0]} = ["${l[1]}", "${l[2]}", "${l[3]}"];\nforeach ($${l[0]} as $item) {\n  echo $item . "<br>";\n}\n?>`}},
()=>{const a=RI(2,9),b=RI(2,9);
 return{s:`Crie a função <code>soma($a, $b)</code> que <b>retorna a soma</b> dos dois valores e exiba o resultado de <b>soma(${a}, ${b})</b>.`,c:`<?php\nfunction soma($a, $b) {\n  return $a + $b;\n}\necho soma(${a}, ${b});\n?>`}}
];
let genN=0,genLast=-1;
document.addEventListener("click",e=>{
  const g=e.target.closest("#genPhp"),sg=e.target.closest(".showGab");
  if(sg){const b=sg.nextElementSibling;b.classList.toggle("hidden");sg.textContent=b.classList.contains("hidden")?"👁 Ver gabarito":"🙈 Esconder gabarito";return}
  if(!g)return;
  let k;do{k=Math.floor(Math.random()*PHPGEN.length)}while(k===genLast&&PHPGEN.length>1);genLast=k;genN++;
  const x=PHPGEN[k]();
  $("phpGen").innerHTML=`<div class="genq"><p class="lbl">Exercício extra ${genN} · PHP discursivo</p><p>${x.s}</p><div class="notebook">✍️ <b>Escreva no caderno</b> o código completo, com <code>&lt;?php</code> e <code>?&gt;</code>, linha por linha. Só depois veja o gabarito.</div><button class="btn ghost showGab" type="button">👁 Ver gabarito</button><div class="hidden gab">${CODE("php",x.c,"span")}</div></div>`;
  g.textContent="🔁 Gerar outro exercício de PHP";
});
function render(){
  ddStop();$("ring").classList.remove("stop");
  const q=Q[i],tp=TOP[q.t];locked=false;hinted=false;lvl=0;
  const c=$("qcard");c.classList.remove("locked","glow-ok","glow-no","warn","crit");
  c.style.animation="none";void c.offsetWidth;c.style.animation="";
  stopRain();const fl=$("flash");fl.className="";void fl.offsetWidth;
  $("qtag").innerHTML=`<span class="qb">${i+1}ª Questão</span><span class="tag">Tema: ${q.topic||tp.n}</span>${q.kind==="discursive"?'<span class="disc-badge">DISCURSIVA ADAPTADA</span>':''}${sourceBadges(q)}`;
  $("qn").textContent=`${i+1} de ${Q.length}`;
  $("scn").innerHTML=caseHTML(q.s);
  const emuH=EMU[q.id];
  $("vis").innerHTML=(emuH?`<div class="emu-note" role="note">${EMU_NOTICE}</div><div class="mp emu"><span class="mpl">Miniquadro · simulação interativa</span>${emuH}</div>`:(q.v?`<div class="mp"><span class="mpl">Miniquadro · resultado visual</span>${q.v}</div>`:""))+(q.k?CODE(q.k[0],q.k[1]):"");
  if(emuH)emuInit($("vis"));
  $("ask").innerHTML=md(q.q);
  $("opts").innerHTML=q.o.map((o,k)=>`<button class="o" data-k="${k}" data-option-id="${q.optionOrder[k].id}" type="button"><b>${L[k]}</b><span>${o}</span></button>`).join("");
  $("hintbox").classList.add("hidden");$("hintbox").textContent="";
  const hb=$("hintBtn");hb.classList.remove("used","hidden");hb.querySelector("span").textContent="Dica (1/3)";
  $("fb").innerHTML="";$("next").classList.add("hidden");
  $("sc").textContent=score;$("st").textContent=streak;fireSet();
  segs();stopSfx();t=T;qStart=performance.now();tick();startBar();clearInterval(iv);
  iv=setInterval(()=>{const nt=Math.max(0,T-Math.floor((performance.now()-qStart)/1000));if(nt!==t){t=nt;tick();if(t<=0){answer(null);return}}syncMusic()},200);
  play();
}
function clueReviewHTML(q){
  const clues=q.clues||[];
  if(!clues.length)return '<div class="clue-review"><b>Pistas do enunciado:</b><p>Não havia uma expressão isolada que precisasse de grifo. A interpretação depende do conjunto das informações e do código apresentado.</p></div>';
  return `<div class="clue-review"><b>Pistas grifadas no enunciado:</b><p>${clues.map(x=>`<mark>${x}</mark>`).join(' · ')}</p><p><b>Por que ajudam:</b> ${q.clueReason||q.hints?.[0]||'Elas delimitam o conceito e a condição que o enunciado pede para interpretar.'}</p><p><b>Raciocínio esperado:</b> relacione cada pista à função da tag, propriedade, linguagem ou estrutura citada, sem escolher pela aparência da alternativa.</p></div>`;
}
function escapePlain(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function modelFeedback(q){
  if(q.kind!=="discursive")return "";
  const model=q.modelCode?CODE(q.modelLang||"html",q.modelCode,"span"):"";
  return `<div class="rewrite"><h4>✍️ Modelo de resposta discursiva esperada</h4>${q.modelText?`<p class="model-text">${escapePlain(q.modelText)}</p>`:""}${model}<div class="practice-callout"><b>Prática para a prova final:</b> ${escapePlain(q.practice||'Pegue seu caderno e reescreva à mão a resposta completa acima, sem depender das alternativas.')}</div></div>`;
}
function startBar(){
  const f=$("rfill");f.style.transition="none";f.style.strokeDashoffset="0";
  void f.getBoundingClientRect();f.style.transition=`stroke-dashoffset ${T}s ${document.documentElement.classList.contains("lite")?"steps("+T+",end)":"linear"}`;f.style.strokeDashoffset=CIRC;
}
function freezeBar(){
  const f=$("rfill");f.style.strokeDashoffset=getComputedStyle(f).strokeDashoffset;f.style.transition="none";
}
/* ===== Relógio Glitch Matrix: chuva de código + glitch a cada segundo ===== */
const GL={cx:null,cols:null,raf:0,last:0,boost:0,S:48};
const GCH="ｱｲｳｴｵｶｷｸｹｺｻｼｽﾊﾋﾌﾎﾏﾐﾑ01234569<>/#$%&";
const grc=()=>GCH[Math.random()*GCH.length|0];
const gReduce=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
const gLite=()=>document.documentElement.classList.contains("lite");
function glInit(){
  if(GL.cx)return true;
  const cv=$("clkrain");if(!cv||!cv.getContext)return false;
  const d=Math.min(2,window.devicePixelRatio||1);cv.width=cv.height=GL.S*d;
  GL.cx=cv.getContext("2d");GL.cx.scale(d,d);GL.cx.textAlign="center";GL.cx.textBaseline="middle";
  GL.cols=Array.from({length:8},(_,k)=>({x:k*6+3,y:-Math.random()*GL.S,v:.6+Math.random()*.8,n:4+(Math.random()*5|0),c:Array.from({length:8},grc)}));
  return true;
}
function glLoop(ts){
  GL.raf=0;
  const ring=$("ring");
  if(!ring||$("game").classList.contains("hidden")){GL.last=0;return}
  if(ring.classList.contains("dead")){GL.last=0;return} // relógio quebrado: o desenho passa a ser do ddLoop
  if(GL.last&&ts-GL.last<(gLite()?50:28)){GL.raf=requestAnimationFrame(glLoop);return}
  const dt=GL.last?Math.min(64,ts-GL.last):16;GL.last=ts;
  const amb=!gLite()&&!ring.classList.contains("stop")?.2:0;
  GL.boost=Math.max(0,GL.boost-dt/700);
  const k=Math.max(amb,GL.boost),x=GL.cx,S=GL.S;
  x.clearRect(0,0,S,S);
  if(k<=.01){GL.last=0;return}
  const dk=document.documentElement.dataset.theme==="dark",cr=ring.classList.contains("crit"),lw=ring.classList.contains("low");
  const rgb=dk?(cr?"255,82,82":lw?"255,213,79":"0,255,156"):(cr?"198,40,40":lw?"178,106,0":"19,125,112"),hd=dk?"220,255,240":cr?"140,20,20":lw?"120,70,0":"8,80,70";
  x.font="bold 8px Consolas,monospace";
  for(const c of GL.cols){
    c.y+=c.v*(40+190*k)*dt/1000;
    if(c.y-c.n*8>S){c.y=-Math.random()*20;c.v=.6+Math.random()*.8;c.n=4+(Math.random()*5|0)}
    if(Math.random()<.35)c.c[Math.random()*8|0]=grc();
    for(let j=0;j<c.n;j++){
      const cy=c.y-j*8;if(cy<-8||cy>S+8)continue;
      const a=(1-j/c.n)*(.25+.75*k);
      x.fillStyle=j?`rgba(${rgb},${a.toFixed(2)})`:`rgba(${hd},${Math.min(1,a+.2).toFixed(2)})`;
      x.fillText(c.c[j],c.x,cy);
    }
  }
  GL.raf=requestAnimationFrame(glLoop);
}
function glStart(){if(!GL.raf&&!gReduce()&&glInit()){GL.last=0;GL.raf=requestAnimationFrame(glLoop)}}
/* ===== Relógio quebrado: ao responder ou quando o tempo zera, artefatos de glitch (blocos, barras, riscos) sobre o relógio, que segue legível ===== */
const DD={raf:0,last:0,t0:0};
const DPAL=["#ff00ff","#00ffff","#ffff00","#ff1744","#00e676","#2979ff","#ffffff","#000000","#c6ff00","#d500f9"];
const DBAR=["#1a237e","#ff3df2","#3d5afe","#ffeb3b","#4cff7a","#9e9e9e","#ff1744","#00e5ff"];
function ddDraw(k,flash){ // k = intensidade (0..1); flash = quadro branco da "pancada" inicial
  const x=GL.cx,S=GL.S,P=a=>a[Math.random()*a.length|0],R=(a,b)=>a+Math.random()*(b-a);
  x.clearRect(0,0,S,S);
  if(flash){x.globalAlpha=.9;x.fillStyle="#fff";x.fillRect(0,0,S,S)}
  const n=Math.round(2+11*k);
  for(let i=0;i<n;i++){ // blocos de ruído saturado, estilo pixel-sort (poupa o miolo, onde fica o número)
    const y=R(0,S),mid=Math.abs(y-S/2)<7;if(mid&&Math.random()<.6)continue;
    const w=R(4,28),h=Math.random()<.7?R(1,3):R(3,8),px=R(-3,S-w+3);
    x.globalAlpha=mid?.5:.9;x.fillStyle=P(DPAL);x.fillRect(px|0,y|0,w|0,h|0);
    if(Math.random()<.4){x.fillStyle=P(DPAL);for(let j=0;j<5;j++)x.fillRect((px+w+j*2+R(0,3))|0,(y+R(-1,h))|0,1,1)} // pixels soltos
  }
  const m=Math.round(1+3*k);
  for(let i=0;i<m;i++){ // barras finas coloridas, quadradinhos e pontilhados (estilo "decal" glitch)
    const y=R(2,S-3),w=R(8,34),px=R(-4,S-w+4);
    x.globalAlpha=.85;x.fillStyle=P(DBAR);x.fillRect(px|0,y|0,w|0,Math.random()<.7?1:2);
    x.fillStyle=P(DBAR);x.fillRect((px+R(0,w))|0,(y-1)|0,2,3);
    if(Math.random()<.5){x.fillStyle=P(DBAR);for(let j=0;j<6;j++)x.fillRect((px-10+j*3)|0,(y+2)|0,1,1)}
  }
  if(k>.5)for(let i=0;i<3;i++){ // riscos verticais alternando cores
    const px=R(0,S),y=R(0,S-12),hh=R(6,20),c1=P(DPAL),c2=P(DPAL);
    for(let j=0;j<hh;j+=2){x.fillStyle=j&2?c1:c2;x.fillRect(px|0,(y+j)|0,1,2)}
  }
  x.globalAlpha=.5;x.fillStyle="#000";for(let i=0;i<1+Math.round(2*k);i++)x.fillRect(0,R(0,S)|0,S,1); // linhas de rasgo
  x.globalAlpha=1;
}
function ddLoop(ts){
  DD.raf=0;
  const ring=$("ring");
  if(!ring.classList.contains("dead")||$("game").classList.contains("hidden")||!GL.cx)return;
  if(DD.last&&ts-DD.last<(gLite()?160:105)){DD.raf=requestAnimationFrame(ddLoop);return}
  DD.last=ts;
  const age=performance.now()-DD.t0;
  if(age<700)ddDraw(1-age/1400,age<110);              // pancada inicial: forte e decaindo
  else{const r=Math.random();                          // depois: instável, com quadros limpos, leves e rajadas
    if(r<.3)GL.cx.clearRect(0,0,GL.S,GL.S);else ddDraw(r<.88?.3:.85,false)}
  DD.raf=requestAnimationFrame(ddLoop);
}
/* ===== Relógio quebrado, camada extra: faixas, tiles corrompidos (estilo MissingNo), distorção e dígitos que falham ===== */
const BK={raf:0,last:0,cx:null,W:47,H:33,txt:"",burst:0,next:0,on:false,t0:0};
const BKC=["#ff2bd6","#00e5ff","#ff1744","#ffe600","#2b3cff","#18ff6d","#ffffff","#14183f","#8b90a8"];
const BKT=["#6f648f","#f0b090","#000000","#ffffff"]; // paleta dos tiles corrompidos (lilás, pêssego, preto, branco)
const BKG="█▓▒░▌▐▄▀01<>/#$%&";
const bkr=(a,b)=>a+Math.random()*(b-a);
const bkp=a=>(a||BKC)[Math.random()*(a||BKC).length|0];
function bkInit(){
  if(BK.cx)return true;
  const cv=$("clkbug");if(!cv||!cv.getContext)return false;
  cv.width=BK.W;cv.height=BK.H;BK.cx=cv.getContext("2d");return true;
}
function bkDraw(k){ // k: 0..1 = intensidade
  const x=BK.cx,W=BK.W,H=BK.H;x.clearRect(0,0,W,H);
  const bars=1+Math.round(k*7);
  for(let n=0;n<bars;n++){ // faixas horizontais de cor, com blocos e traços soltos
    const h=1+(Math.random()*(k>.5?3:2)|0),w=6+(Math.random()*(14+26*k)|0);
    const x0=Math.random()*(W-w)|0,y0=Math.random()*(H-h)|0;
    x.fillStyle=bkp();x.fillRect(x0,y0,w,h);
    if(Math.random()<.55){
      x.fillStyle=bkp();x.fillRect(Math.max(0,x0-(2+Math.random()*6|0)),y0,2+(Math.random()*3|0),h+(Math.random()<.4?1:0));
      x.fillStyle=bkp();x.fillRect(Math.min(W-1,x0+w+(1+Math.random()*3|0)),y0,1+(Math.random()*4|0),1);
    }
  }
  if(Math.random()<.25+k*.6){ // aglomerado de pixels corrompidos
    const bw=5+(Math.random()*10|0),bh=3+(Math.random()*5|0),bx=Math.random()*(W-bw)|0,by=Math.random()*(H-bh)|0;
    for(let a=0;a<bw;a++)for(let b=0;b<bh;b++)if(Math.random()<.7){x.fillStyle=bkp();x.fillRect(bx+a,by+b,1,1)}
  }
  if(Math.random()<.15+k*.55){ // tiles 2x2 embaralhados, como na imagem do MissingNo
    const c=2,tw=3+(Math.random()*5|0),th=3+(Math.random()*4|0),tx=(Math.random()*(W/c-tw)|0)*c,ty=(Math.random()*(H/c-th)|0)*c;
    for(let a=0;a<tw;a++)for(let b=0;b<th;b++)if(Math.random()<.85){x.fillStyle=bkp(BKT);x.fillRect(tx+a*c,ty+b*c,c,c)}
  }
}
function bkText(burst){
  const el=$("tt");if(el._g||el._b)return; // não atropela o embaralhar do glitch normal
  let v=BK.txt;
  if(burst&&Math.random()<.6){ // 1 ou 2 caracteres falham por instantes
    const a=v.split("");a[Math.random()*a.length|0]=BKG[Math.random()*BKG.length|0];
    if(Math.random()<.4)a[Math.random()*a.length|0]=BKG[Math.random()*BKG.length|0];v=a.join("");
  }
  if(el.textContent!==v){el.textContent=v;el.dataset.t=v}
}
function bkLoop(ts){
  BK.raf=0;
  const ring=$("ring");
  if(!BK.on||!ring||$("game").classList.contains("hidden"))return;
  if(ts-BK.last<(gLite()?130:70)){BK.raf=requestAnimationFrame(bkLoop);return}
  BK.last=ts;
  if(ts>=BK.next){BK.burst=ts+bkr(140,420);BK.next=ts+bkr(650,1500);if(BK.t1)bkSnd();BK.t1=1} // rajadas curtas entre calmarias; a 1ª rajada fica por conta do crash
  const b=ts<BK.burst;
  bkDraw(b?bkr(.55,1):bkr(.05,.22));bkText(b);
  if(ring.classList.contains("bkf")){
    $("bkdisp").setAttribute("scale",(b?bkr(6,12):bkr(1,3)).toFixed(1));
    $("bkturb").setAttribute("seed",Math.random()*60|0);
  }
  BK.raf=requestAnimationFrame(bkLoop);
}
/* Som do relógio quebrado: "crash" (005.wav) quando ele quebra + tique de glitch a cada rajada visual, como nos segundos.
   O volume dos tiques cai aos poucos enquanto o relógio fica parado (mínimo = BK_VMIN). */
const BK_VOL=.18,BK_VMIN=.3,BK_CRASH=.2;
function bkCrash(){
  if(!BK.on||!gsReady()||!BUF.crash)return;
  const x=AC.createBufferSource(),g=AC.createGain();
  x.buffer=BUF.crash;g.gain.value=BK_CRASH;x.connect(g);g.connect(gsBus());
  x.onended=()=>{try{x.disconnect();g.disconnect()}catch(e){}GS.cur=GS.cur.filter(s=>s!==x)};
  GS.cur.push(x);x.start(AC.currentTime+.005);
}
function bkSnd(){ // tique de glitch no início de cada rajada, com um micro-glitch logo depois
  if(!gsReady())return;
  const f=Math.max(BK_VMIN,1-(performance.now()-BK.t0)/20000);
  gsPlay(gsPick("t",["m","h"],["s","m","h"]),.94+Math.random()*.2,BK_VOL*f,(Math.random()*2-1)*.6);
  if(Math.random()<.5)setTimeout(()=>{if(BK.on)gsPlay(gsPick("u",["s","m"],["s","m","h"]),1+(Math.random()-.5)*.2,BK_VOL*.8*f,(Math.random()*2-1)*.8)},110+Math.random()*120);
}
function bkStart(){
  const ring=$("ring");if(!ring||!bkInit())return;
  BK.txt=fmt(t);ring.classList.add("broken");
  const calm=gReduce();
  ring.classList.toggle("bkf",!calm&&!gLite());
  BK.on=true;BK.next=0;BK.burst=0;BK.last=0;BK.t0=performance.now();BK.t1=0;
  setTimeout(bkCrash,90); // depois do som de acerto/erro, que corta os sons anteriores
  if(calm){bkDraw(.5);return}
  if(!BK.raf)BK.raf=requestAnimationFrame(bkLoop);
}
function bkStop(){
  BK.on=false;if(BK.raf){cancelAnimationFrame(BK.raf);BK.raf=0}
  const ring=$("ring");if(ring)ring.classList.remove("broken","bkf");
  if(BK.cx)BK.cx.clearRect(0,0,BK.W,BK.H);
}
function ddStart(){
  $("ring").classList.add("dead");$("tt").classList.add("dead");bkStart();
  if(!glInit())return;
  DD.t0=performance.now();DD.last=0;
  if(gReduce()){ddDraw(.35,false);return} // movimento reduzido: um quadro estático
  if(!DD.raf)DD.raf=requestAnimationFrame(ddLoop);
}
function ddStop(){
  bkStop();
  if(DD.raf){cancelAnimationFrame(DD.raf);DD.raf=0}
  $("ring").classList.remove("dead");$("tt").classList.remove("dead");
  if(GL.cx)GL.cx.clearRect(0,0,GL.S,GL.S);
}
/* ===== Tique do relógio glitch: um som diferente a cada segundo, sincronizado com o efeito visual =====
   Fatias do "glitch-effect_88bpm.wav" (cortadas nos ataques, algumas invertidas) normalizadas e reunidas num sprite MP3.
   Cada segundo sorteia uma fatia que não saiu há pouco (só repete quando acabam as alternativas) e varia tom e posição no estéreo.
   Volume baixo na maior parte da questão (discreto, não atrapalha a leitura) e sobe aos poucos: últimos 30 s e depois últimos 10 s.
   Intensidade: normal = fatias suaves/médias · últimos 30 s = médias/fortes · últimos 10 s = fortes, com tom subindo a cada segundo.
   A cada início de questão toca uma fatia forte e grave ("boot" do relógio); o "bug" no meio do segundo ganha um micro-glitch próprio. */
const GS_VOL=.85; // volume geral do tique (a música fica em 1): suba/desça aqui se quiser
const GS_CUT=[["t","m",0,0.15,0.4],["t","s",0,0.7,0.38],["t","s",0,1.23,0.4],["t","s",0,1.78,0.4],["t","s",0,2.33,0.45],["t","m",0,2.93,0.3],["t","h",0,3.38,0.38],["t","h",0,3.91,0.29],["t","m",0,4.35,0.4],["t","m",0,4.9,0.4],["t","h",0,5.45,0.4],["t","s",0,6.0,0.3],["t","m",1,6.45,0.4],["t","s",1,7.0,0.4],["t","h",1,7.55,0.38],["t","m",1,8.08,0.4],["t","h",1,8.63,0.4],["t","h",1,9.18,0.4],["u","h",0,9.73,0.12],["u","m",0,10.0,0.118],["u","s",0,10.268,0.118],["u","m",0,10.536,0.105],["u","m",0,10.791,0.118],["u","m",0,11.059,0.113],["u","s",0,11.322,0.12],["u","m",0,11.592,0.116],["u","m",0,11.858,0.112],["u","m",1,12.12,0.118],["u","m",1,12.388,0.118],["u","s",1,12.6561,0.12]]; // [tipo t=tique/u=micro, classe s/m/h, invertida, início no sprite (s), duração (s)]
const GS={rec:{t:[],u:[]},cur:[],bus:null};
function gsBus(){if(!GS.bus||GS.bus.context!==AC){GS.bus=AC.createGain();GS.bus.gain.value=GS_VOL;GS.bus.connect(master)}return GS.bus}
function gsStop(){GS.cur.forEach(x=>{try{x.stop()}catch(e){}});GS.cur=[]}
function gsPick(kind,want,any){
  const pool=[];GS_CUT.forEach((c,k)=>{if(c[0]===kind&&any.includes(c[1]))pool.push(k)});
  const rec=GS.rec[kind];
  let cand=pool.filter(k=>want.includes(GS_CUT[k][1])&&!rec.includes(k));
  if(!cand.length)cand=pool.filter(k=>!rec.includes(k));
  if(!cand.length)cand=pool.filter(k=>k!==rec[rec.length-1]);
  const k=cand[Math.random()*cand.length|0];
  rec.push(k);while(rec.length>Math.max(3,Math.floor(pool.length*.6)))rec.shift();
  return k;
}
function gsPlay(k,rate,vol,pan){
  const b=BUF.glitch;if(!b)return;
  const c=GS_CUT[k],x=AC.createBufferSource(),g=AC.createGain();
  x.buffer=b;x.playbackRate.value=rate;g.gain.value=vol;x.connect(g);
  let out=g;
  if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;g.connect(p);out=p}
  out.connect(gsBus());
  x.onended=()=>{try{x.disconnect();g.disconnect();out.disconnect()}catch(e){}GS.cur=GS.cur.filter(s=>s!==x)};
  GS.cur.push(x);
  x.start(AC.currentTime+.005,c[3],c[4]+.03);
}
function gsReady(){return sound&&!document.hidden&&BUF.glitch&&ensureAudio()&&AC.state==="running"}
function gsTick(){
  if(t<=0||!gsReady())return;
  let k,rate,vol;
  if(t>=T){k=gsPick("t",["h"],["h","m"]);rate=.9;vol=.45}                                   // início da questão
  else if(t<=10){k=gsPick("t",["h"],["h","m"]);rate=1+(10-t)*.035+(Math.random()-.5)*.06;vol=.85+(10-t)*.025} // reta final: mais forte e mais agudo
  else if(t<=W){k=gsPick("t",["m","h"],["s","m","h"]);rate=1+(Math.random()-.5)*.1;vol=.5+(W-t)/(W-10)*.25}
  else{k=gsPick("t",["s","m"],["s","m","h"]);rate=.94+Math.random()*.14;vol=.38}
  gsPlay(k,rate,vol,(Math.random()*2-1)*.6);
}
function gsBlip(){ // micro-glitch sincronizado com o "bug" visual no meio do segundo
  if(!gsReady())return;
  const crit=t<=10;
  gsPlay(gsPick("u",crit?["h","m"]:["s","m"],["s","m","h"]),(crit?1.1:1)+(Math.random()-.5)*.2,crit?.7:(t<=W?.42:.28),(Math.random()*2-1)*.8);
}
function glitchTime(txt){
  const el=$("tt"),ring=$("ring");
  const set=v=>{el.textContent=v;el.dataset.t=v};
  clearInterval(el._g);clearInterval(el._b);clearTimeout(el._m);clearTimeout(el._e);
  ring.setAttribute("aria-label","Tempo restante: "+txt);
  if(gReduce()){set(txt);return}
  const crit=t<=10,low=t<=W,n=txt.length,step=2;let f=0;
  gsTick(); // som do tique no mesmo instante em que o glitch visual começa
  ring.classList.remove("gl");el.classList.remove("gl","gm");void el.offsetWidth;ring.classList.add("gl");el.classList.add("gl");
  GL.boost=1;glStart();
  el._g=setInterval(()=>{ // resolve da esquerda p/ direita, o ":" chega um passo antes
    f++;const done=Math.floor(f/step);
    set(txt.split("").map((c,k)=>k<done||(c===":"&&k<done+1)?c:grc()).join(""));
    if(done>=n){clearInterval(el._g);el._g=0;set(txt)}
  },crit?55:50);
  el._e=setTimeout(()=>{ring.classList.remove("gl");el.classList.remove("gl")},crit?560:480);
  // "bug" aleatório no meio do segundo: 1 ou 2 dígitos corrompem por instantes
  if(Math.random()<(crit?.9:low?.55:.35))el._m=setTimeout(()=>{
    if(ring.classList.contains("stop")||el._g)return;
    let c=0;el.classList.add("gm");GL.boost=Math.max(GL.boost,.6);glStart();gsBlip();
    el._b=setInterval(()=>{
      if(c++>=3){clearInterval(el._b);el._b=0;set(txt);el.classList.remove("gm");return}
      const a=txt.split("");a[Math.random()*n|0]=grc();if(Math.random()<.5)a[Math.random()*n|0]=grc();set(a.join(""));
    },55);
  },650+Math.random()*(crit?150:250));
}
function tick(){
  const r=$("ring");r.classList.toggle("low",t<=W&&t>10);r.classList.toggle("crit",t<=10);
  glitchTime(fmt(t));
  const qc=$("qcard");qc.classList.toggle("warn",!locked&&t<=W&&t>10);qc.classList.toggle("crit",!locked&&t<=10);
}

const COMBO={3:"🔥 3 seguidas!",5:"⚡ 5 seguidas! Imparável!",8:"🚀 8 seguidas! Lenda!",12:"👑 12 seguidas! Mestre!",18:"🌟 18 seguidas! Perfeição!"};

function answer(selectedOptionId){
  if(locked)return;
  locked=true;clearInterval(iv);freezeBar();stopAudio();$("ring").classList.add("stop");ddStart();
  const q=Q[i],selectedIndex=selectedOptionId? q.optionOrder.findIndex(o=>o.id===selectedOptionId):-1;
  const correctIndex=q.optionOrder.findIndex(o=>o.id===q.correctOptionId);
  const ok=!!selectedOptionId&&selectedOptionId===q.correctOptionId;
  const btns=[...document.querySelectorAll(".o")];
  $("qcard").classList.remove("warn","crit");$("qcard").classList.add("locked",ok?"glow-ok":"glow-no");
  $("hintBtn").classList.add("hidden");
  if(correctIndex>=0)btns[correctIndex].classList.add("ok");
  if(!ok&&selectedIndex>=0)btns[selectedIndex].classList.add("no");
  sfx(ok?sok:sno);
  if(ok){
    score++;streak++;best=Math.max(best,streak);$("sc").textContent=score;
    const r=btns[selectedIndex].getBoundingClientRect();celebrateCorrect({x:(r.left+r.width/2)/innerWidth,y:r.top/innerHeight});
    flash("ok");if(COMBO[streak])toast(COMBO[streak]);
  }else{_was=streak;streak=0;buzz();flash("no");rain()}
  $("st").textContent=streak;fireSet(ok?"up":_was);
  const correctLetter=correctIndex>=0?L[correctIndex]:"?";
  const title=ok?"✅ Correto!":!selectedOptionId?`⏰ Tempo esgotado. A resposta certa é ${correctLetter}.`:`❌ Incorreto. A resposta certa é ${correctLetter}.`;
  $("fb").innerHTML=`<div class="fb ${ok?"ok":"no"}"><h4>${title}</h4>${why(q)}</div>${modelFeedback(q)}`;
  log.push({selectedOptionId:selectedOptionId||null,correctOptionId:q.correctOptionId,selectedIndex,correctIndex,ok,hint:hinted,t:q.t});segs();
  $("next").textContent=i===Q.length-1?"Ver resultado":"Continuar";
  $("next").classList.remove("hidden");$("next").focus({preventScroll:true});
  setTimeout(()=>$("fb").scrollIntoView({behavior:document.documentElement.classList.contains("lite")?"auto":"smooth",block:"nearest"}),200);
}

function finish(){
  stopRain();stopAudio();clearInterval(iv);show("end");
  const n=Q.length,p=Math.round(score/n*100);
  const rk=p>=90?["🏆","Mestre Front-End"]:p>=75?["🥇","Dev Sênior"]:p>=60?["🥈","Dev Pleno"]:p>=40?["🥉","Estagiário"]:["📚","Bora estudar"];
  $("rkE").textContent=rk[0];$("rkN").textContent=rk[1];
  $("pct").textContent=p+"%";$("fin").textContent=`${score} de ${n} questões`;
  $("finsub").textContent=p>=80?"Excelente. Você domina o conteúdo.":p>=60?"Bom resultado. Revise os pontos errados abaixo.":"Vale reforçar a base. Leia os comentários de cada questão.";
  const f=$("sfill");f.style.transition="none";f.style.strokeDashoffset=CR;void f.getBoundingClientRect();
  f.style.transition="stroke-dashoffset 1.4s cubic-bezier(.4,0,.2,1)";f.style.strokeDashoffset=CR*(1-p/100);
  $("s1").textContent=best;$("s2").textContent=hints;$("s3").textContent=fmt(Math.round((Date.now()-t0)/1000));
  const tl={};Q.forEach((q,m)=>{const o=tl[q.t]=tl[q.t]||{a:0,n:0};o.n++;if(log[m]&&log[m].ok)o.a++});
  $("tops").innerHTML=Object.keys(tl).map(key=>{const o=tl[key],tp=TOP[key],pc=Math.round(o.a/o.n*100);return `<div class="trow"><span>${tp.n}</span><div class="tb"><i data-w="${pc}" style="background:var(--g)"></i></div><em>${o.a}/${o.n}</em></div>`}).join("");
  requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll(".tb i").forEach(e=>e.style.width=e.dataset.w+"%")));
  if(p>=60)boom({particleCount:160,spread:100,origin:{y:.3}});
  $("rev").innerHTML=Q.map((q,m)=>{
    const r=log[m]||{selectedOptionId:null,selectedIndex:-1,correctIndex:q.a,ok:false,hint:false},tp=TOP[q.t];
    const selectedIndex=r.selectedOptionId?q.optionOrder.findIndex(o=>o.id===r.selectedOptionId):-1;
    const correctIndex=q.optionOrder.findIndex(o=>o.id===r.correctOptionId)||0;
    const selected=selectedIndex<0?"sem resposta":`${L[selectedIndex]}) ${q.o[selectedIndex]}`;
    const correct=`${L[correctIndex]}) ${q.o[correctIndex]}`;
    const groups=sourceGroupLabels(q);
    const meta=`<small class="source-meta">ID: ${q.id} · Tipo: ${q.type||'objetiva normal'} · Origem: ${originDescription(q)} · Dificuldade: ${q.difficulty||'não classificada'}${groups.length?` · Provas de referência: ${groups.join(' / ')}`:''}${q.sourceQuestion?` · Referência específica: ${q.sourceQuestion}`:q.pdf?` · Referência: ${q.pdf}`:''}</small>`;
    return `<div class="card rv ${r.ok?"ok":"no"}"><span class="tag">${tp.n} · ${q.topic||tp.n}</span>${q.kind==="discursive"?'<span class="disc-badge">DISCURSIVA ADAPTADA</span>':''}${sourceBadges(q)}${r.hint?` <span class="used-note">💡 dica usada</span>`:""}
      <p class="stem"><span style="color:var(--mu)">${m+1}.</span> ${flat(q.s)}<br><b>${md(q.q)}</b></p>
      ${q.v?`<div class="mp"><span class="mpl">Miniquadro · resultado visual</span>${q.v}</div>`:""}${q.k?CODE(q.k[0],q.k[1]):""}
      <p style="color:${r.ok?"var(--g)":"var(--no)"}">Sua resposta: ${selected}</p>${r.ok?"":`<p style="color:var(--g)">Correta nesta tentativa: ${correct}</p>`}
      ${why(q)}${modelFeedback(q)}${meta}</div>`;
  }).join("");
  scrollTo(0,0);
}

function secureRandomInt(max){
  if(max<=1)return 0;
  try{
    if(window.crypto&&typeof window.crypto.getRandomValues==='function'){
      const range=0x100000000,limit=Math.floor(range/max)*max,buf=new Uint32Array(1);let value;
      do{window.crypto.getRandomValues(buf);value=buf[0]}while(value>=limit);
      return value%max;
    }
  }catch(e){}
  return Math.floor(Math.random()*max);
}
function fyShuffle(list){
  const a=list.slice();
  for(let n=a.length-1;n>0;n--){const j=secureRandomInt(n+1);[a[n],a[j]]=[a[j],a[n]]}
  return a;
}
function buildAttempt(base){
  const q={...base};
  q.optionOrder=fyShuffle(base.baseOptions.map(o=>({...o})));
  q.correctOptionId=base.correctOptionId;
  q.a=q.optionOrder.findIndex(o=>o.id===q.correctOptionId);
  q.o=q.optionOrder.map(o=>o.html);
  q.x=q.optionOrder.map(o=>o.reason);
  return q;
}
function pickOne(list){return list.length?list[secureRandomInt(list.length)]:null}
function chooseNormalQuestions(){
  const pool=QO.filter(q=>q.kind!=='discursive'),chosen=[],counts={};
  Object.keys(TOP).forEach(t=>{
    const item=pickOne(fyShuffle(pool.filter(q=>q.t===t)));
    if(item&&!chosen.some(x=>x.id===item.id)){chosen.push(item);counts[t]=1}
  });
  while(chosen.length<10){
    const remaining=pool.filter(q=>!chosen.some(x=>x.id===q.id));if(!remaining.length)break;
    const min=Math.min(...Object.keys(TOP).map(t=>counts[t]||0));
    const balanced=remaining.filter(q=>(counts[q.t]||0)===min);
    const item=pickOne(balanced.length?balanced:remaining);
    chosen.push(item);counts[item.t]=(counts[item.t]||0)+1;
  }
  return chosen;
}
function chooseDiscursiveQuestions(){
  const pool=QO.filter(q=>q.kind==='discursive'),groups={};
  pool.forEach(q=>(groups[q.t]||(groups[q.t]=[])).push(q));
  const subjects=fyShuffle(Object.keys(groups));
  const chosen=[];
  for(const subject of subjects){if(chosen.length>=2)break;const item=pickOne(fyShuffle(groups[subject]));if(item)chosen.push(item)}
  if(chosen.length<2){const rest=fyShuffle(pool.filter(q=>!chosen.some(x=>x.id===q.id)));while(chosen.length<2&&rest.length)chosen.push(rest.pop())}
  return chosen;
}
function applyOrder(){
  const selected=[...chooseNormalQuestions(),...chooseDiscursiveQuestions()];
  let ordered=fyShuffle(selected),signature=ordered.map(q=>q.id).join('|');
  try{
    const previous=localStorage.getItem('adf-last-question-sequence')||'';
    for(let tries=0;signature===previous&&tries<8;tries++){ordered=fyShuffle(selected);signature=ordered.map(q=>q.id).join('|')}
    localStorage.setItem('adf-last-question-sequence',signature);
  }catch(e){}
  Q.splice(0,Q.length,...ordered.map(buildAttempt));
}

function startRun(){
  stopTitle();applyOrder();i=0;score=0;streak=0;best=0;hints=0;log=[];t0=Date.now();
  $("seg").innerHTML=Q.map(()=>"<i></i>").join("");
  show("game");render();scrollTo(0,0);
}

$("topics").innerHTML=Object.values(TOP).map(tp=>`<span class="tag" style="--c:${tp.c}">${tp.e} ${tp.n}</span>`).join("");
document.querySelectorAll(".shuf").forEach(b=>{b.textContent="Embaralhamento: automático";b.disabled=true;b.title="Questões e alternativas são sempre embaralhadas ao iniciar uma sessão.";});
$("go").onclick=startRun;MX.start();

$("bassToggle").onclick=()=>setBassEnabled(!bassEnabled);
$("again").onclick=startRun;
$("opts").onclick=e=>{const b=e.target.closest(".o");if(b)answer(b.dataset.optionId)};
$("hintBtn").onclick=()=>{
  if(locked||lvl>=3)return;
  const b=$("hintBtn"),h=$("hintbox"),q=Q[i];
  if(!hinted){hinted=true;hints++}
  lvl++;chime();
  const fallback=[q.h||"Leia novamente o trecho grifado.",q.e||"Associe a pista ao conceito estudado.",q.m||"Elimine as alternativas que contradizem o enunciado."];
  const text=(q.hints&&q.hints[lvl-1])||fallback[lvl-1];
  let extra="";
  if(lvl===3){
    const wrong=q.optionOrder.map((o,k)=>k).filter(k=>q.optionOrder[k].id!==q.correctOptionId);
    const remove=fyShuffle(wrong).slice(0,2);const bs=document.querySelectorAll(".o");remove.forEach(k=>bs[k].classList.add("elim"));
    extra="<p><b>Raciocínio:</b> elimine opções que não respeitam a função, a sintaxe ou a condição descrita no enunciado.</p>";
  }
  const levelNames=["Atenção à leitura","Interpretação","Raciocínio"];
  h.innerHTML=`<p><b>💡 Nível ${lvl} — ${levelNames[lvl-1]}:</b> ${text}</p>${extra}`;h.classList.remove("hidden");
  b.querySelector("span").textContent=lvl<3?`Mais uma dica (${lvl}/3)`:`Dicas esgotadas (3/3)`;
  if(lvl>=3)b.classList.add("used");
};
$("next").onclick=()=>{stopSfx();i++;i>=Q.length?finish():render()};
document.querySelectorAll(".volr").forEach(r=>{r.oninput=()=>setUserVol(r.value/100,true);r.onchange=()=>r.blur()});
setUserVol(userVol,false);
$("snd").onclick=$("sndStart").onclick=()=>{
  sound=!sound;syncSndBtns();
  if(!sound){stopAudio();stopSfx();stopTitle()}
  else if(!locked&&!$("game").classList.contains("hidden"))play();
  else if(onTitle()){ensureAudio();decodeAll();startTitle()}
};
document.addEventListener("keydown",e=>{
  if(e.target&&e.target.closest&&e.target.closest("input,select,textarea,[contenteditable]"))return;
  const playing=!$("game").classList.contains("hidden");
  const k=L.indexOf(e.key.toUpperCase());
  if(k>=0&&!locked&&playing)answer(Q[i].optionOrder[k].id);
  else if(e.key.toUpperCase()==="H"&&!locked&&playing)$("hintBtn").click();
  else if(e.key==="Enter"&&locked&&!$("next").classList.contains("hidden"))$("next").click();
});
