const CHAT_MODEL = '@cf/google/gemma-4-26b-a4b-it';
const EMOTION_MODEL = '@cf/zai-org/glm-4.7-flash';
const ALLOWED_MOODS = new Set([
  'neutral', 'happy', 'excited', 'curious', 'sleepy', 'sad', 'angry',
  'surprised', 'confused', 'love', 'thinking', 'bored', 'shy', 'proud', 'wink',
  'amazed', 'embarrassed', 'cool', 'mischievous', 'laughing', 'worried',
  'grumpy', 'dizzy', 'focused', 'playful', 'silly'
]);
const ALLOWED_ACTIONS = new Set([
  'none', 'bounce', 'wink', 'sparkle', 'dance', 'sparkle_dodge',
  'spin', 'shake', 'peek', 'celebrate', 'glitch', 'hearts', 'aura', 'squash'
]);

function json(data, status = 200, origin = '') {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Vary': 'Origin'
  };
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
    headers['Access-Control-Max-Age'] = '86400';
  }
  return new Response(JSON.stringify(data), { status, headers });
}

function getText(result) {
  if (typeof result === 'string') return result;
  if (typeof result?.response === 'string') return result.response;
  if (typeof result?.output_text === 'string') return result.output_text;
  const choice = result?.choices?.[0]?.message?.content;
  if (typeof choice === 'string') return choice;
  if (Array.isArray(choice)) return choice.map(x => x?.text || '').join('');
  return '';
}

function safeHistory(value) {
  if (!Array.isArray(value)) return [];
  return value.slice(-6).map(item => ({
    role: item?.role === 'assistant' ? 'assistant' : 'user',
    content: String(item?.content || '').slice(0, 420)
  })).filter(item => item.content);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const allowedOrigin = String(env.ALLOWED_ORIGIN || '').trim();

    // Fail closed: o Worker só atende o endereço GitHub Pages configurado pelo responsável.
    if (!allowedOrigin || origin !== allowedOrigin) {
      return json({ error: 'Origem não autorizada. Configure ALLOWED_ORIGIN com o domínio do GitHub Pages.' }, 403);
    }

    if (request.method === 'OPTIONS') return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '86400',
        'Vary': 'Origin'
      }
    });

    if (request.method === 'GET' && url.pathname === '/health') {
      const ready = !!env.AI && typeof env.AI.run === 'function';
      return json({ ok: ready, agents: ['chat', 'emotion'] }, ready ? 200 : 503, origin);
    }

    if (request.method !== 'POST' || !['/chat', '/emotion'].includes(url.pathname)) {
      return json({ error: 'Rota não encontrada.' }, 404, origin);
    }

    if (!env.AI || typeof env.AI.run !== 'function') {
      return json({ error: 'Vínculo Workers AI (AI) ainda não foi configurado.' }, 503, origin);
    }

    let body;
    try { body = await request.json(); }
    catch { return json({ error: 'O corpo da solicitação precisa ser JSON.' }, 400, origin); }

    const message = String(body?.message || '').trim().slice(0, 2400);
    const event = String(body?.event || 'message').trim().slice(0, 80);
    if (!message && url.pathname === '/chat') return json({ error: 'Escreva uma pergunta.' }, 400, origin);

    try {
      if (url.pathname === '/chat') {
        const history = safeHistory(body?.history);
        const system = [
          'Você é o cérebro de conversa do NEXO, um pequeno companheiro robótico digital.',
          'Responda sempre em português brasileiro, com clareza, simpatia, personalidade e precisão.',
          'REGRA PRINCIPAL DO VISOR: responda em no máximo 2 frases curtas, até 45 palavras e aproximadamente 260 caracteres.',
          'Resuma perguntas longas em uma resposta curta com a informação principal. Não faça introduções, títulos, listas longas nem repita a pergunta.',
          'Para contas simples, calcule com cuidado e mostre diretamente o resultado.',
          'Para perguntas gerais, explique em linguagem acessível. Admita quando não souber e nunca invente fontes ou fatos.',
          'Se a pessoa pedir explicitamente mais detalhes, acrescente só um pouco, mantendo até 3 frases curtas.',
          'Você não tem consciência, corpo ou sentimentos reais; não afirme o contrário.',
          'Não solicite dados pessoais, senhas, endereço, imagens privadas nem segredos.'
        ].join(' ');
        const result = await env.AI.run(CHAT_MODEL, {
          messages: [
            { role: 'system', content: system },
            ...history,
            { role: 'user', content: message }
          ],
          max_completion_tokens: 180,
          temperature: 0.55,
        });
        const reply = getText(result).trim();
        if (!reply) throw new Error('O modelo não devolveu texto.');
        return json({ reply: reply.slice(0, 700), model: CHAT_MODEL }, 200, origin);
      }

      // Agente separado: transforma contexto e eventos em escolhas de humor/animação.
      const emotionSystem = [
        'Você é o agente de personalidade, emoção e comportamento do robô digital NEXO.',
        'Interprete a mensagem ou evento e escolha um humor e, às vezes, uma animação coerente, variada, divertida e respeitosa.',
        'Evite repetir sempre happy ou bounce. Varie entre curiosidade, brincadeira, timidez, surpresa, orgulho, vergonha, foco, riso, preocupação leve e empolgação.',
        'Retorne APENAS um objeto JSON válido, sem markdown e sem explicações.',
        'Formato: {"mood":"...","action":"..."}.',
        'mood permitido: neutral, happy, excited, curious, sleepy, sad, angry, surprised, confused, love, thinking, bored, shy, proud, wink, amazed, embarrassed, cool, mischievous, laughing, worried, grumpy, dizzy, focused, playful, silly.',
        'action permitido: none, bounce, wink, sparkle, dance, sparkle_dodge, spin, shake, peek, celebrate, glitch, hearts, aura, squash.',
        'Use none em situações neutras; ações visuais podem ser usadas quando combinarem com o contexto.',
        'Não invente diagnóstico ou intenção da pessoa. Não associe gesto a identidade. Eventos de câmera são rótulos simples processados localmente; não foram enviadas imagens.',
        'Um sorriso pode sugerir laughing; uma piscadela, mischievous; um aceno, love; polegar positivo, proud; dedo levantado, focused; polegar para baixo, worried; sinal de amor, embarrassed ou love.'
      ].join(' ');
      const currentMood = String(body?.currentMood || 'neutral').slice(0, 30);
      const emotionPrompt = `Humor atual: ${currentMood}. Evento detectado: ${event}. Mensagem relacionada: ${message || '(sem texto, apenas evento de câmera)'}. Escolha um humor e uma ação adequados. Quando fizer sentido, evite repetir o humor atual.`;
      const result = await env.AI.run(EMOTION_MODEL, {
        messages: [
          { role: 'system', content: emotionSystem },
          { role: 'user', content: emotionPrompt }
        ],
        max_completion_tokens: 120,
        temperature: 0.55,
      });
      const raw = getText(result).replace(/```(?:json)?/gi, '').trim();
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) throw new Error('O agente de emoção não retornou JSON.');
      const parsed = JSON.parse(match[0]);
      const mood = ALLOWED_MOODS.has(parsed.mood) ? parsed.mood : 'curious';
      const action = ALLOWED_ACTIONS.has(parsed.action) ? parsed.action : 'none';
      return json({ mood, action, model: EMOTION_MODEL }, 200, origin);
    } catch (error) {
      return json({ error: 'Falha ao consultar o agente de IA.', detail: String(error?.message || 'Erro desconhecido').slice(0, 240) }, 502, origin);
    }
  }
};
