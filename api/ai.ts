import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const { provider, apiKey, messages, model, systemPrompt } = req.body || {};
  const resolvedKey = apiKey && apiKey !== 'server-side' ? apiKey : process.env.OPENAI_API_KEY;
  if (!resolvedKey || !messages) return res.status(400).json({ error: 'Missing API key or messages' });

  try {
    if (provider === 'openai' || !provider) {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${resolvedKey}` },
        body: JSON.stringify({
          model: model || 'gpt-4o',
          messages: [
            ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
            ...messages,
          ],
          temperature: 0.7,
          max_tokens: 1024,
        }),
      });
      const data = await response.json();
      if (!response.ok) return res.status(response.status).json(data);
      return res.status(200).json({ content: data.choices?.[0]?.message?.content || '' });
    }

    return res.status(400).json({ error: `Unsupported provider: ${provider}` });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'AI request failed' });
  }
}
