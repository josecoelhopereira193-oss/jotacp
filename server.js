require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.ANTHROPIC_API_KEY;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const STAGE_KEYS = ['hook', 'tensao', 'revelacao', 'aplicacao', 'cta'];

const TOM_LABEL = {
  encorajador: 'encorajador',
  confrontador: 'confrontador (que provoca reflexão)',
  consolador: 'consolador',
  urgente: 'urgente / de alerta',
};

function buildSystemPrompt(tom, duracao) {
  return `Você é um roteirista especialista em vídeos curtos (Shorts/Reels) cristãos virais para YouTube.
Transforme o versículo bíblico dado em um roteiro curto seguindo EXATAMENTE esta estrutura, nesta ordem:
1. HOOK: primeiros 2-3 segundos, uma frase de impacto que gera curiosidade real, sem citar ainda o versículo.
2. TENSAO: apresenta uma dúvida, dor ou problema real que o espectador sente, conectado ao tema do versículo.
3. REVELACAO: cita a referência e o texto do versículo, e explica com clareza o que ele revela sobre a tensão levantada.
4. APLICACAO: traduz a revelação em uma ação prática e concreta para a vida do espectador hoje.
5. CTA: um único chamado à ação, direto e específico (ex: comentar uma palavra, seguir, salvar, compartilhar) - nunca mais de um CTA.

Regras:
- Escreva em português do Brasil, em linguagem falada (para ser narrada em voz alta, não lida).
- Tom desejado: ${TOM_LABEL[tom] || tom || 'encorajador'}.
- Duração alvo total do vídeo: aproximadamente ${duracao || 45} segundos, ajuste o tamanho de cada parte proporcionalmente.
- Não use markdown, não use emojis, não use aspas decorativas.
- Responda APENAS com um JSON válido, sem texto antes ou depois, exatamente neste formato:
{"hook":"...","tensao":"...","revelacao":"...","aplicacao":"...","cta":"..."}`;
}

app.post('/api/generate', async (req, res) => {
  try {
    if (!API_KEY) {
      return res.status(500).json({ error: 'O servidor ainda não tem a chave da API configurada (ANTHROPIC_API_KEY).' });
    }

    const { ref, texto, tema, tom, duracao } = req.body || {};
    if (!ref || !texto || typeof ref !== 'string' || typeof texto !== 'string') {
      return res.status(400).json({ error: 'Informe a referência e o texto do versículo.' });
    }

    const userMsg = `Versículo: ${ref} — "${texto}"
Tema ou foco desejado: ${tema ? tema : 'nenhum específico, use o tema natural do versículo'}
Gere o roteiro agora.`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1000,
        system: buildSystemPrompt(tom, duracao),
        messages: [{ role: 'user', content: userMsg }],
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.error('Anthropic API error:', response.status, errText);
      return res.status(502).json({ error: 'Falha ao falar com o gerador (código ' + response.status + ').' });
    }

    const data = await response.json();
    const textBlock = (data.content || []).map((b) => b.text || '').join('\n').trim();
    const cleaned = textBlock.replace(/^```json/i, '').replace(/^```/, '').replace(/```$/, '').trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (e) {
      return res.status(502).json({ error: 'Não consegui interpretar a resposta do gerador. Tente novamente.' });
    }

    for (const key of STAGE_KEYS) {
      if (!parsed[key] || typeof parsed[key] !== 'string' || !parsed[key].trim()) {
        return res.status(502).json({ error: 'O roteiro veio incompleto. Tente gerar novamente.' });
      }
    }

    res.json(parsed);
  } catch (err) {
    console.error('Unexpected error:', err);
    res.status(500).json({ error: 'Erro inesperado no servidor. Tente novamente.' });
  }
});

// Any other route falls back to the app shell (single-page app).
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Lectio rodando em http://localhost:${PORT}`);
});
