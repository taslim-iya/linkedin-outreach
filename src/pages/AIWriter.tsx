import { useState } from 'react';
import { Sparkles, Copy, RefreshCw, Loader2, Send, UserPlus, MessageSquare, Mail } from 'lucide-react';
import { useAppStore } from '../store/appStore';

const TONES = ['Professional', 'Casual', 'Friendly', 'Direct', 'Consultative', 'Curious'] as const;
const TYPES = [
  { value: 'connection_request', label: 'Connection Request', icon: UserPlus },
  { value: 'message', label: 'First Message', icon: MessageSquare },
  { value: 'follow_up', label: 'Follow-Up', icon: Send },
  { value: 'inmail', label: 'InMail', icon: Mail },
] as const;

export default function AIWriter() {
  const { settings, addToast, addTemplate } = useAppStore();
  const [type, setType] = useState('connection_request');
  const [tone, setTone] = useState('Professional');
  const [context, setContext] = useState('');
  const [recipientInfo, setRecipientInfo] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);

  const hasKey = Boolean(settings.openaiApiKey);

  const generate = async () => {
    if (!hasKey || !context.trim()) return;
    setLoading(true);
    setOutput('');

    const typeLabel = TYPES.find(t => t.value === type)?.label || type;
    const prompt = `Write a LinkedIn ${typeLabel} message.

Tone: ${tone}
Context/Goal: ${context}
${recipientInfo ? `Recipient info: ${recipientInfo}` : ''}

Requirements:
- Keep it under 300 characters for connection requests, under 500 for messages
- Be genuine, not salesy
- Use {{firstName}}, {{company}}, {{title}}, {{industry}} as placeholders where appropriate
- No generic filler — every sentence should add value
- Include a clear CTA if it's a message or follow-up
- For InMails, include a compelling subject line on the first line prefixed with "Subject: "

Return ONLY the message text, nothing else.`;

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: 'openai',
          apiKey: settings.openaiApiKey,
          model: 'gpt-4o',
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setOutput(data.content || '(no response)');
      } else {
        // Direct fallback
        const directRes = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${settings.openaiApiKey}` },
          body: JSON.stringify({
            model: 'gpt-4o',
            messages: [{ role: 'user', content: prompt }],
            max_tokens: 500,
          }),
        });
        const data = await directRes.json();
        setOutput(data.choices?.[0]?.message?.content || '(error)');
      }
    } catch (e: any) {
      setOutput('Error: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '32px 40px', maxWidth: 800 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>
          <Sparkles size={22} style={{ marginRight: 8, verticalAlign: 'middle', color: '#0a66c2' }} />
          AI Writer
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 4 }}>Generate personalised LinkedIn messages with AI</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Input */}
        <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 10, padding: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>Configure</h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Type */}
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 6 }}>Message Type</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                {TYPES.map(t => (
                  <button key={t.value} onClick={() => setType(t.value)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px',
                      border: type === t.value ? '2px solid #0a66c2' : '1px solid var(--border)',
                      borderRadius: 8, background: type === t.value ? '#e8f0fe' : 'white',
                      fontSize: 12, fontWeight: 500, cursor: 'pointer', color: type === t.value ? '#0a66c2' : 'var(--text-2)',
                    }}>
                    <t.icon size={13} /> {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tone */}
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 6 }}>Tone</label>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {TONES.map(t => (
                  <button key={t} onClick={() => setTone(t)}
                    style={{
                      padding: '5px 12px', borderRadius: 20, fontSize: 12, fontWeight: 500, cursor: 'pointer',
                      border: tone === t ? '2px solid #0a66c2' : '1px solid var(--border)',
                      background: tone === t ? '#e8f0fe' : 'white',
                      color: tone === t ? '#0a66c2' : 'var(--text-2)',
                    }}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Context */}
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 4 }}>Context / Goal *</label>
              <textarea value={context} onChange={e => setContext(e.target.value)}
                placeholder="e.g. I want to connect with SaaS founders to discuss potential partnerships for our analytics product"
                rows={3} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13, outline: 'none', resize: 'vertical', lineHeight: 1.5, boxSizing: 'border-box' }} />
            </div>

            {/* Recipient */}
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 4 }}>Recipient Info (optional)</label>
              <textarea value={recipientInfo} onChange={e => setRecipientInfo(e.target.value)}
                placeholder="e.g. CTO at a Series B fintech startup in London, previously at Goldman Sachs"
                rows={2} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13, outline: 'none', resize: 'vertical', lineHeight: 1.5, boxSizing: 'border-box' }} />
            </div>

            <button onClick={generate} disabled={loading || !hasKey || !context.trim()}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                padding: '10px', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer',
                background: loading || !hasKey || !context.trim() ? '#ccc' : '#0a66c2', color: 'white',
              }}>
              {loading ? <><Loader2 size={16} className="animate-spin" /> Generating...</> : <><Sparkles size={16} /> Generate Message</>}
            </button>

            {!hasKey && (
              <div style={{ fontSize: 12, color: 'var(--orange)', background: 'var(--orange-light)', padding: '8px 12px', borderRadius: 6 }}>
                Add your OpenAI API key in Settings to use the AI Writer
              </div>
            )}
          </div>
        </div>

        {/* Output */}
        <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 10, padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600 }}>Generated Message</h3>
            {output && (
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => { navigator.clipboard.writeText(output); addToast('Copied!', 'info'); }}
                  style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', border: '1px solid var(--border)', borderRadius: 6, background: 'white', fontSize: 11, cursor: 'pointer', color: 'var(--text-2)' }}>
                  <Copy size={12} /> Copy
                </button>
                <button onClick={generate}
                  style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', border: '1px solid var(--border)', borderRadius: 6, background: 'white', fontSize: 11, cursor: 'pointer', color: 'var(--text-2)' }}>
                  <RefreshCw size={12} /> Regenerate
                </button>
              </div>
            )}
          </div>

          {output ? (
            <>
              <div style={{
                padding: '14px 16px', background: 'var(--bg-2)', borderRadius: 8, border: '1px solid var(--border-subtle)',
                fontSize: 13, lineHeight: 1.7, color: 'var(--text)', whiteSpace: 'pre-wrap',
              }}>
                {output}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
                <button onClick={() => {
                  const vars = (output.match(/\{\{(\w+)\}\}/g) || []).map(v => v.replace(/\{\{|\}\}/g, ''));
                  addTemplate({ name: `AI: ${context.slice(0, 30)}`, type: type as any, subject: '', body: output, variables: vars });
                }}
                style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 14px', border: 'none', borderRadius: 6, background: '#0a66c2', color: 'white', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                  Save as Template
                </button>
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-3)' }}>
              <Sparkles size={32} style={{ margin: '0 auto 8px', opacity: 0.3 }} />
              <div style={{ fontSize: 13 }}>Configure your message and hit Generate</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
