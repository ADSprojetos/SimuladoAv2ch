# Simulado Front-End

Simulado interativo de Front-End (HTML, CSS, JavaScript, PHP, Angular e React) com cronômetro glitch, música, dicas e resultado final.

## Estrutura

```
simulado-frontend/
├── index.html          página principal
├── css/
│   └── style.css       todo o visual (claro/escuro, relógio glitch, relógio quebrado)
├── js/
│   ├── early.js        tema claro/escuro e modo leve (roda antes da página)
│   ├── confetti.js     biblioteca canvas-confetti
│   ├── app.js          o jogo: questões, áudio, relógio, resultado
│   ├── boot.js         inicia a música de título
│   ├── liquid-glass.js efeito de vidro (iOS)
│   └── theme-toggle.js botão de modo claro/escuro
├── assets/
│   └── logo.png        logo
└── sounds/
    ├── title.mp3  music.mp3  correct.mp3  fail.mp3
    ├── glitch.mp3      fatias do tique do relógio
    └── crash.mp3       som de quando o relógio quebra
```

## Publicar no GitHub Pages

1. Coloque o conteúdo desta pasta na raiz do repositório (o `index.html` precisa ficar na raiz, ou numa pasta `docs/`).
2. No GitHub: **Settings → Pages → Build and deployment**, escolha **Deploy from a branch**, a branch `main` e a pasta `/ (root)` (ou `/docs`).
3. Aguarde um minuto. O site fica em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

## Testar no computador

Os sons são carregados com `fetch`, que o navegador bloqueia ao abrir o `index.html` com duplo clique (`file://`). Nesse caso a página funciona, mas sem os sons embutidos. Para testar com som, rode um servidor local dentro da pasta:

```
python -m http.server 8000
```

e abra http://localhost:8000.
