import { useState } from 'react';
import { FileText, Plus, Copy, Trash2, X, Check, Star, UserPlus, MessageSquare, Send, Mail } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { formatDate, generateId } from '../lib/utils';
import type { SequenceStepType } from '../types';

const TYPE_CONFIG = {
  connection_request: { label: 'Connection Request', icon: UserPlus, color: '#0a66c2' },
  message: { label: 'Message', icon: MessageSquare, color: '#7c3aed' },
  follow_up: { label: 'Follow Up', icon: Send, color: '#ea580c' },
  inmail: { label: 'InMail', icon: Mail, color: '#16a34a' },
};

const STARTER_TEMPLATES = [
  { name: 'Warm Connection', type: 'connection_request' as const, subject: '', body: "Hi {{firstName}}, I noticed we're both in {{industry}} and share some connections. I'd love to connect and learn more about your work at {{company}}.", variables: ['firstName', 'industry', 'company'] },
  { name: 'Value-First Opener', type: 'message' as const, subject: '', body: "Hi {{firstName}}, thanks for connecting! I recently published a piece on [topic relevant to {{industry}}] that I thought might be useful for someone in your role at {{company}}. Happy to share if you're interested.", variables: ['firstName', 'industry', 'company'] },
  { name: 'Gentle Follow-Up', type: 'follow_up' as const, subject: '', body: "Hi {{firstName}}, just bumping this up in case it got buried. Would love to find 15 minutes to chat about how we might help {{company}} with [specific value prop]. What does your schedule look like this week?", variables: ['firstName', 'company'] },
  { name: 'InMail Introduction', type: 'inmail' as const, subject: 'Quick question about {{company}}', body: "Hi {{firstName}},\n\nI've been following {{company}}'s growth in {{industry}} — impressive trajectory.\n\nI'm reaching out because [specific reason]. Would you be open to a 15-minute conversation?\n\nBest regards", variables: ['firstName', 'company', 'industry'] },
  { name: 'Referral Request', type: 'message' as const, subject: '', body: "Hi {{firstName}}, I noticed you're connected to [person name] at [company]. I'd love an intro if you think it's appropriate — I've been working on something that could help their team with [problem]. No pressure at all.", variables: ['firstName'] },
  { name: 'Post-Event Follow-Up', type: 'follow_up' as const, subject: '', body: "Hi {{firstName}}, great meeting you at [event]. I really enjoyed our conversation about [topic]. Would love to continue it over a coffee — virtual or in person. Free this week?", variables: ['firstName'] },
];

export default function Templates() {
  const { templates, addTemplate, deleteTemplate, addToast } = useAppStore();
  const [showNew, setShowNew] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<SequenceStepType>('connection_request');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  const handleSave = () => {
    if (!name || !body) return;
    const vars = (body.match(/\{\{(\w+)\}\}/g) || []).map(v => v.replace(/\{\{|\}\}/g, ''));
    addTemplate({ name, type, subject, body, variables: vars });
    setShowNew(false);
    setName(''); setType('connection_request'); setSubject(''); setBody('');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    addToast('Template copied to clipboard', 'info');
  };

  const addStarter = (t: typeof STARTER_TEMPLATES[0]) => {
    addTemplate({ ...t });
  };

  return (
    <div style={{ padding: '32px 40px', maxWidth: 900 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Templates</h1>
          <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 4 }}>{templates.length} saved templates</p>
        </div>
        <button onClick={() => setShowNew(!showNew)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', border: 'none', borderRadius: 8, background: '#0a66c2', color: 'white', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
          <Plus size={14} /> New Template
        </button>
      </div>

      {/* New template form */}
      {showNew && (
        <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 10, padding: 20, marginBottom: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 4 }}>Name *</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Template name"
                style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 4 }}>Type</label>
              <select value={type} onChange={e => setType(e.target.value as SequenceStepType)}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13, outline: 'none', background: 'white', boxSizing: 'border-box' }}>
                {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
          </div>
          {type === 'inmail' && (
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 4 }}>Subject</label>
              <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="InMail subject..."
                style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
            </div>
          )}
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 4 }}>Body *</label>
            <textarea value={body} onChange={e => setBody(e.target.value)} placeholder="Write your template... Use {{firstName}}, {{company}} etc."
              rows={5} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13, outline: 'none', resize: 'vertical', lineHeight: 1.6, boxSizing: 'border-box' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button onClick={() => setShowNew(false)} style={{ padding: '8px 16px', borderRadius: 6, border: '1px solid var(--border)', background: 'white', fontSize: 13, cursor: 'pointer' }}>Cancel</button>
            <button onClick={handleSave} disabled={!name || !body}
              style={{ padding: '8px 16px', borderRadius: 6, border: 'none', background: name && body ? '#0a66c2' : '#ccc', color: 'white', fontSize: 13, fontWeight: 600, cursor: name && body ? 'pointer' : 'not-allowed' }}>
              <Check size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} /> Save
            </button>
          </div>
        </div>
      )}

      {/* Starter templates */}
      {templates.length === 0 && (
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-2)', marginBottom: 10 }}>
            <Star size={14} style={{ marginRight: 4, verticalAlign: 'middle', color: '#f59e0b' }} />
            Starter Templates — click to add
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
            {STARTER_TEMPLATES.map((t, i) => {
              const cfg = TYPE_CONFIG[t.type];
              const Icon = cfg.icon;
              return (
                <button key={i} onClick={() => addStarter(t)} style={{
                  textAlign: 'left', background: 'white', border: '1px solid var(--border)', borderRadius: 8, padding: 14, cursor: 'pointer',
                  transition: 'border-color 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = '#0a66c2'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    <Icon size={13} color={cfg.color} />
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{t.name}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {t.body}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Saved templates */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {templates.map(t => {
          const cfg = TYPE_CONFIG[t.type];
          const Icon = cfg.icon;
          return (
            <div key={t.id} style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 10, padding: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Icon size={14} color={cfg.color} />
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{t.name}</span>
                  <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 12, background: cfg.color + '15', color: cfg.color, fontWeight: 500 }}>{cfg.label}</span>
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button onClick={() => copyToClipboard(t.body)} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 6, padding: '4px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 3, fontSize: 11, color: 'var(--text-2)' }}>
                    <Copy size={12} /> Copy
                  </button>
                  <button onClick={() => deleteTemplate(t.id)} style={{ background: 'none', border: '1px solid #fecaca', borderRadius: 6, padding: '4px 8px', cursor: 'pointer' }}>
                    <Trash2 size={12} color="#dc2626" />
                  </button>
                </div>
              </div>
              {t.subject && <div style={{ fontSize: 12, color: 'var(--text-2)', marginBottom: 4 }}>Subject: {t.subject}</div>}
              <div style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{t.body}</div>
              {t.variables.length > 0 && (
                <div style={{ display: 'flex', gap: 4, marginTop: 8 }}>
                  {t.variables.map(v => <span key={v} style={{ fontSize: 10, padding: '2px 6px', borderRadius: 10, background: 'var(--accent-light)', color: 'var(--accent)', fontWeight: 500 }}>{`{{${v}}}`}</span>)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
