try{var _t=localStorage.getItem("adf-theme");if(!_t)_t=matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light";document.documentElement.dataset.theme=_t;if(_t==="dark")document.querySelector('meta[name="theme-color"]').content="#0f1412"}catch(e){}
try{var _u=navigator.userAgent;if(/Android|iPhone|iPad|iPod|Mobile/i.test(_u)||(navigator.maxTouchPoints>1&&Math.min(screen.width,screen.height)<900))document.documentElement.classList.add("lite")}catch(e){}

const $=id=>document.getElementById(id),L="ABCDE",T=120,W=30,CIRC=138.23,CR=339.29;
const aq="q",ac="c",sok="ok",sno="no";
let i=0,score=0,t=T,iv=null,sound=true,locked=false,log=[],streak=0,best=0,hints=0,hinted=false,t0=0,lvl=0;

const TOP={html:{n:"HTML",e:"",c:"#137d70"},css:{n:"CSS",e:"",c:"#137d70"},js:{n:"JavaScript",e:"",c:"#137d70"},php:{n:"PHP",e:"",c:"#137d70"},ang:{n:"Angular",e:"",c:"#137d70"},rea:{n:"React",e:"",c:"#137d70"}};
const K=(l,t)=>"@@"+l+"\n"+t;
const R=(s,...p)=>p.reduce((a,[x,y])=>a.replace(x,y),s);
const ESC=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
// Realce de sintaxe (cores do VS Code Dark+), aplicado linha por linha.
function HL(l,s){const web=l==="html"||l==="jsx";return ESC(s).replace(/(\/\/.*|\/\*[\s\S]*?\*\/)|("[^"\n]*"|'[^'\n]*')|(=&gt;|&gt;=|&lt;==?)|(&lt;\/?[\w?-]+|\/?&gt;|\?&gt;)|(\$\w+)|\b(function|if|else|for|foreach|while|echo|const|let|return|as)\b|([\w-]+)(?=\s*:\s)|([\w*\[\]().-]+)(?==)|‹([\w ]+)›/g,(m,c,s2,w,t,v,k,p,a,q)=>c?`<span class="c">${c}</span>`:s2?`<span class="s">${s2}</span>`:w?m:t?(web||/\?/.test(t)?`<span class="t">${t}</span>`:m):v?`<span class="v">${v}</span>`:k?(l==="html"?m:`<span class="k">${k}</span>`):p?(l==="css"?`<span class="p">${p}</span>`:m):a?(web?`<span class="a">${a}</span>`:m):q?`<i class="sq" style="background:${q}"></i>${q}`:m)}
// Formatadores para que exemplos compactados também apareçam como código de IDE.
// Mantêm o conteúdo e a ordem dos comandos; apenas reorganizam linhas e indentação.
function formatHTML(src){
  const tokens=src.trim().match(/<!--[\s\S]*?-->|<![^>]*>|<\/?[A-Za-z][^>]*>|[^<]+|</g)||[src];
  const voids=new Set(["area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"]);
  const stack=[],out=[];
  for(const raw of tokens){
    const token=raw.trim(); if(!token) continue;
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
const CODE=(l,t,tag)=>{tag=tag||"div";const formatted=formatCodeSource(l,t);return `<${tag} class="cb" data-l="${l}">${formatted.split("\n").map(x=>`<span class="ln"><span class="tx">${HL(l,x)}</span></span>`).join("")}</${tag}>`};
// Trechos completos escritos dentro de <code> também viram blocos multilinha;
// nomes de tags, atributos e palavras isoladas continuam como código inline.
function formatEmbeddedCode(html){
  return String(html).replace(/<code>([\s\S]*?)<\/code>/gi,(whole,raw)=>{
    const decoded=raw.replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").trim();
    let lang=null;
    if(/<\?php/i.test(decoded))lang="php";
    else if(/<\/?[A-Za-z][^>]*>/.test(decoded)&&((decoded.match(/<\/?[A-Za-z][^>]*>/g)||[]).length>1))lang="html";
    else if(/addEventListener|function\s*\(|=>|document\.|console\./.test(decoded))lang="js";
    else if(/\{[\s\S]*[:;][\s\S]*\}/.test(decoded))lang="css";
    if(!lang)return whole;
    return CODE(lang,decoded,"span");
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

const appBase = document.currentScript.src;
const questionsScript = document.createElement("script");
questionsScript.src = new URL("./questions.js", appBase).href;
questionsScript.onload = () => {
;
/* ===== Áudio via Web Audio API (funciona no Android, sem arquivos externos) ===== */
let AC=null,master=null,mbus=null,timer=null,track=null,step=0,nextT=0;
function ensureAudio(){
  if(!AC){
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;
    try{AC=document.documentElement.classList.contains("lite")?new C({sampleRate:22050,latencyHint:"playback"}):new C()}catch(e){AC=new C()}
    master=AC.createGain();master.gain.value=.6;master.connect(AC.destination);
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
      fetch(new URL(`../audio/${n}.mp3`, appBase)).then(r=>{if(!r.ok)throw new Error('Audio indisponível');return r.arrayBuffer()}).then(buffer=>{
        const p=AC.decodeAudioData(buffer.slice(0),finish,()=>finish(null));
        if(p&&p.then)p.then(finish,()=>finish(null));
      }).catch(()=>finish(null));
    }catch(e){finish(null)}
  });
  // Decodifica uma faixa por vez para evitar picos de memória em celulares.
  dec("title").then(()=>{
    let chain=Promise.resolve();
    ["music","correct","fail","glitch"].forEach(n=>{chain=chain.then(()=>new Promise(r=>setTimeout(r,250))).then(()=>dec(n))});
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
function stopSfx(){if(sfxSrc){try{sfxSrc.stop()}catch(e){}try{sfxSrc.disconnect()}catch(e){}sfxSrc=null}}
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
/* ===== Ruído glitch a cada segundo do relógio (fragmentos de 0,12 s [início, ganho], sem repetir até esgotar) ===== */
const GLITCH_SLICES=[[0.0, 1.32], [0.12, 0.78], [0.24, 1.39], [0.36, 2.0], [0.48, 2.0], [0.6, 1.52], [0.72, 1.06], [0.84, 0.61], [1.0024, 1.22], [1.1224, 0.6], [1.2424, 1.15], [1.4824, 0.6], [1.6024, 0.6], [1.7224, 1.93], [1.8424, 0.6], [1.9624, 0.79], [2.0824, 0.6], [2.2024, 0.6], [2.5985, 0.6], [2.7185, 0.6], [2.8385, 0.93], [2.9585, 0.6], [3.0785, 0.6], [3.1985, 0.6], [3.3185, 1.36], [3.5021, 0.6], [3.6221, 0.6], [3.7421, 0.6], [3.8621, 0.6], [3.9821, 0.6], [4.1021, 0.6], [4.2221, 0.6], [4.3421, 0.69], [4.5821, 0.6], [4.7021, 0.6], [4.8221, 0.6], [4.9421, 0.6], [5.4924, 1.05], [5.6124, 1.1], [5.7324, 0.68], [5.8524, 1.14], [5.9724, 0.75], [6.0924, 1.26], [6.2124, 1.42], [6.3324, 1.28], [6.6924, 1.04], [6.8124, 0.92], [6.9324, 0.79], [7.0524, 1.11], [7.4612, 1.1], [7.5812, 0.86], [7.7012, 1.39], [7.8212, 0.92], [7.9412, 1.02], [8.0612, 0.84], [8.3012, 0.75], [8.4212, 0.6], [8.5412, 0.71], [8.6612, 0.96], [8.7812, 0.6], [8.9012, 0.6], [9.0212, 0.83], [9.1412, 1.23], [9.2612, 0.8], [9.7888, 0.66], [9.9088, 0.6], [10.0288, 0.6], [10.1488, 0.89], [10.2688, 0.6], [10.3888, 0.85], [10.5088, 0.68], [10.6288, 0.6], [10.7488, 1.53], [10.8688, 0.93], [10.9888, 1.77], [11.1088, 1.43], [11.3566, 1.06], [11.4766, 1.24], [11.5966, 1.61], [11.7166, 2.0], [11.8366, 1.69], [11.9566, 1.84], [12.1966, 2.0], [12.7292, 1.14], [12.8492, 1.83], [13.0892, 1.06], [13.2092, 1.5], [13.3292, 0.88], [13.4492, 0.84], [13.5692, 1.17], [13.6892, 1.1], [13.8092, 0.87], [13.9292, 1.25], [14.0492, 2.0], [14.1692, 1.21], [14.2892, 1.7], [14.7034, 1.06], [14.8234, 1.06], [14.9434, 1.18], [15.0634, 1.22], [15.1834, 1.17], [15.3034, 1.43], [15.4234, 1.23], [15.5434, 1.49], [15.6634, 1.43], [15.7834, 1.4], [15.9034, 1.19], [16.0234, 1.81], [16.615, 2.0], [16.735, 2.0], [17.095, 1.65], [17.215, 1.76], [17.455, 2.0], [17.575, 1.48], [17.695, 2.0], [18.415, 1.89], [18.535, 1.44], [18.655, 1.48], [19.375, 1.91], [19.495, 2.0], [19.855, 1.56], [19.975, 1.06]],GLITCH_LEN=.12,GLITCH_FADE=.008;
let glPool=[],glLast=-1,glNodes=[];
function glitchPoolReset(){ // novo ciclo: embaralha o conjunto inteiro (Fisher-Yates)
  glPool=GLITCH_SLICES.slice();
  for(let k=glPool.length-1;k>0;k--){const j=Math.random()*(k+1)|0;[glPool[k],glPool[j]]=[glPool[j],glPool[k]]}
}
function glitchNext(){ // não repete enquanto houver fragmentos no ciclo; ao reembaralhar, evita repetir o último
  if(!glPool.length){glitchPoolReset();if(glPool.length>1&&glPool[glPool.length-1]===glLast){[glPool[0],glPool[glPool.length-1]]=[glPool[glPool.length-1],glPool[0]]}}
  glLast=glPool.pop();return glLast;
}
function glitchSfx(){ // chamado exatamente na troca de segundo, junto com o efeito visual
  if(!sound||!ensureAudio())return;
  decodeAll();
  const b=BUF.glitch;if(!b)return;
  const now=AC.currentTime,[off,gn]=glitchNext(),vol=Math.min(1,.7*gn);
  const x=AC.createBufferSource(),g=AC.createGain();
  x.buffer=b;x.connect(g);g.connect(master);
  g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(vol,now+GLITCH_FADE);
  g.gain.setValueAtTime(vol,now+GLITCH_LEN-GLITCH_FADE);g.gain.linearRampToValueAtTime(0,now+GLITCH_LEN);
  x.start(now,off,GLITCH_LEN);
  glNodes.push(x);x.onended=()=>{glNodes=glNodes.filter(n=>n!==x)};
}
function glitchStop(){glNodes.forEach(n=>{try{n.stop()}catch(e){}});glNodes=[]}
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
  $("ring").classList.remove("stop");
  const q=Q[i],tp=TOP[q.t];locked=false;hinted=false;lvl=0;
  const c=$("qcard");c.classList.remove("locked","glow-ok","glow-no","warn","crit");
  c.style.animation="none";void c.offsetWidth;c.style.animation="";
  stopRain();const fl=$("flash");fl.className="";void fl.offsetWidth;
  $("qtag").innerHTML=`<span class="qb">${i+1}ª Questão</span><span class="tag">Tema: ${q.topic||tp.n}</span>${q.kind==="discursive"?'<span class="disc-badge">DISCURSIVA ADAPTADA</span>':''}`;
  $("qn").textContent=`${i+1} de ${Q.length}`;
  $("scn").innerHTML=caseHTML(q.s);
  $("vis").innerHTML=(q.v?`<div class="mp"><span class="mpl">Miniquadro · resultado visual</span>${q.v}</div>`:"")+(q.k?CODE(q.k[0],q.k[1]):"");
  $("ask").innerHTML=md(q.q);
  $("opts").innerHTML=q.o.map((o,k)=>`<button class="o" data-k="${k}" data-option-id="${q.optionOrder[k].id}" type="button"><b>${L[k]}</b><span>${o}</span></button>`).join("");
  $("hintbox").classList.add("hidden");$("hintbox").textContent="";
  const hb=$("hintBtn");hb.classList.remove("used","hidden");hb.querySelector("span").textContent="Dica (1/3)";
  $("fb").innerHTML="";$("next").classList.add("hidden");
  $("sc").textContent=score;$("st").textContent=streak;fireSet();
  segs();stopSfx();glitchStop();glitchPoolReset();glLast=-1;t=T;qStart=performance.now();tick();startBar();clearInterval(iv);
  iv=setInterval(()=>{const nt=Math.max(0,T-Math.floor((performance.now()-qStart)/1000));if(nt!==t){t=nt;tick();glitchSfx();if(t<=0){answer(null);return}}syncMusic()},200);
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
function glitchTime(txt){
  const el=$("tt"),ring=$("ring");
  const set=v=>{el.textContent=v;el.dataset.t=v};
  clearInterval(el._g);clearInterval(el._b);clearTimeout(el._m);clearTimeout(el._e);
  ring.setAttribute("aria-label","Tempo restante: "+txt);
  if(gReduce()){set(txt);return}
  const crit=t<=10,low=t<=W,n=txt.length,step=2;let f=0;
  if(crit){ // últimos 10 s: mostra o tempo exato na hora; só um "pulo" curto marca a troca do segundo
    el.classList.remove("gl","gm");set(txt);
    el.classList.remove("pop");void el.offsetWidth;el.classList.add("pop");
    ring.classList.remove("gl");void ring.offsetWidth;ring.classList.add("gl");
    GL.boost=.3;glStart();
    el._e=setTimeout(()=>{ring.classList.remove("gl");el.classList.remove("pop")},260);
    return;
  }
  el.classList.remove("pop");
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
    let c=0;el.classList.add("gm");GL.boost=Math.max(GL.boost,.6);glStart();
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
  locked=true;clearInterval(iv);freezeBar();stopAudio();glitchStop();$("ring").classList.add("stop");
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
    const meta=`<small class="source-meta">ID: ${q.id} · Tipo: ${q.type||'objetiva normal'} · Origem: ${q.origin||'banco anterior'} · Dificuldade: ${q.difficulty||'não classificada'}${q.pdf?` · Referência: ${q.pdf}${q.sourceQuestion?` (${q.sourceQuestion})`:''}`:''}</small>`;
    return `<div class="card rv ${r.ok?"ok":"no"}"><span class="tag">${tp.n} · ${q.topic||tp.n}</span>${q.kind==="discursive"?'<span class="disc-badge">DISCURSIVA ADAPTADA</span>':''}${r.hint?` <span class="used-note">💡 dica usada</span>`:""}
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
$("snd").onclick=$("sndStart").onclick=()=>{
  sound=!sound;syncSndBtns();
  if(!sound){stopAudio();stopSfx();stopTitle()}
  else if(!locked&&!$("game").classList.contains("hidden"))play();
  else if(onTitle()){ensureAudio();decodeAll();startTitle()}
};
document.addEventListener("keydown",e=>{
  const playing=!$("game").classList.contains("hidden");
  const k=L.indexOf(e.key.toUpperCase());
  if(k>=0&&!locked&&playing)answer(Q[i].optionOrder[k].id);
  else if(e.key.toUpperCase()==="H"&&!locked&&playing)$("hintBtn").click();
  else if(e.key==="Enter"&&locked&&!$("next").classList.contains("hidden"))$("next").click();
});


bootTitle();


(function(){var d=document.documentElement;
d.setAttribute("data-ios","27");
var ua=navigator.userAgent;if(/Chrome\//.test(ua)&&!/Firefox|FxiOS|CriOS/.test(ua))d.classList.add("refract");
document.getElementById("nq").textContent="12"})();


(function(){
  var root=document.documentElement,sw=document.querySelectorAll(".tsw");
  function sync(){var d=root.dataset.theme==="dark";sw.forEach(function(b){b.setAttribute("aria-checked",d)});
    var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=d?"#0f1412":"#eceff1"}
  sw.forEach(function(b){b.addEventListener("click",function(){
    root.dataset.theme=root.dataset.theme==="dark"?"light":"dark";
    try{localStorage.setItem("adf-theme",root.dataset.theme)}catch(e){}
    sync();
    if(typeof MX!=="undefined"&&MX.on&&matchMedia("(prefers-reduced-motion:reduce)").matches)MX.draw(0)})});
  sync();
})();

};
document.head.appendChild(questionsScript);
