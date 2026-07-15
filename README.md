# Lectio — app PWA

Gera roteiros de Shorts cristãos (Hook → Tensão → Revelação → Aplicação → CTA) a partir de um versículo.

Este pacote já vem pronto como PWA: ícone próprio, tela cheia ao abrir, funciona offline (a parte visual) e é
instalável no celular sem passar por loja de aplicativos. A geração do roteiro passa por um servidor próprio,
que é o único lugar onde a chave da API fica guardada — ela nunca fica exposta no celular do usuário.

## O que tem aqui

```
lectio-app/
├── server.js          → servidor que guarda a chave da API e fala com a Claude API
├── package.json
├── .env.example        → modelo do arquivo de variáveis (a chave vai aqui)
└── public/
    ├── index.html       → o app em si
    ├── manifest.json     → nome, ícone e cor do app quando instalado
    ├── sw.js              → deixa o app abrir rápido/offline
    └── icons/               → ícones já gerados
```

## Passo 1 — Pegar sua chave da API da Anthropic

1. Acesse **console.anthropic.com** e crie (ou copie) uma **API key**.
2. Guarde essa chave, você vai colar ela na hospedagem — nunca dentro do código.

## Passo 2 — Subir o código pro GitHub

1. Crie um repositório novo (pode ser privado) no GitHub.
2. Suba esta pasta `lectio-app` inteira pra ele (pelo site do GitHub, "Add file → Upload files" funciona
   sem precisar usar linha de comando).

## Passo 3 — Hospedar (recomendado: Render, tem plano gratuito)

1. Crie uma conta em **render.com** e conecte sua conta do GitHub.
2. Clique em **New → Web Service** e escolha o repositório que você subiu.
3. Configure:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Em **Environment Variables**, adicione:
   - `ANTHROPIC_API_KEY` → cole a chave do Passo 1.
5. Clique em **Create Web Service**. Em alguns minutos você recebe uma URL tipo
   `https://lectio-xxxx.onrender.com` — esse é o endereço do seu app.

*(Alternativas equivalentes: Railway.app ou Fly.io — o processo é parecido: conectar o repositório,
apontar o comando de start, e adicionar a variável `ANTHROPIC_API_KEY`.)*

## Passo 4 — Instalar no celular

1. Abra a URL do app (do Passo 3) no navegador do celular.
2. **Android (Chrome):** toca no menu (⋮) → "Adicionar à tela inicial" ou aparece um banner de instalação
   automático.
3. **iPhone (Safari):** toca no ícone de compartilhar (□↑) → "Adicionar à Tela de Início".
4. O ícone do Lectio aparece na tela como qualquer outro app, abre em tela cheia, sem barra de navegador.

## Testar localmente antes de publicar (opcional, exige Node.js instalado)

```bash
cd lectio-app
cp .env.example .env
# edite o .env e cole sua chave real
npm install
npm start
```

Depois abra `http://localhost:3000` no navegador.

## Segurança

- A chave da API **nunca** deve entrar no `index.html` nem em nenhum arquivo dentro de `public/` — esses
  arquivos vão parar no celular do usuário e ficariam visíveis. Ela vive só em `server.js`, lida da variável
  de ambiente `ANTHROPIC_API_KEY`.
- Se quiser evitar que qualquer pessoa gaste sua cota de API usando o link, dá pra adicionar uma senha simples
  ou um limite de uso por dia no `server.js` — posso te ajudar a montar isso se precisar.
