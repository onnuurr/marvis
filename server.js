require('dotenv').config();
const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');

const app = express();
const port = process.env.PORT || 3000;

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const MODEL = process.env.MARVIS_MODEL || 'claude-sonnet-5';
const SYSTEM_PROMPT = 'Sen Marvis adinda yardimsever bir sohbet asistanisin. Kisa, net ve dostane cevaplar ver.';

// sessionId -> conversation history (array of {role, content})
const sessions = new Map();

app.use(express.json());
app.use(express.static('public'));

app.post('/api/chat', async (req, res) => {
  const { sessionId, message } = req.body;

  if (!sessionId || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'sessionId ve message alanlari zorunludur.' });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'Sunucuda ANTHROPIC_API_KEY tanimli degil.' });
  }

  const history = sessions.get(sessionId) || [];
  history.push({ role: 'user', content: message });

  try {
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: history,
    });

    const reply = response.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('\n');

    history.push({ role: 'assistant', content: reply });
    sessions.set(sessionId, history);

    res.json({ reply });
  } catch (err) {
    history.pop();
    console.error('Claude API hatasi:', err.message);
    res.status(502).json({ error: 'Claude API istegi basarisiz oldu.' });
  }
});

app.listen(port, () => {
  console.log(`Marvis ${port} portunda calisiyor: http://localhost:${port}`);
});
