import { useState } from 'react';
import { Target, Plus, Play, Pause, Trash2, Users, MessageSquare, CalendarCheck, X, Check } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { getStatusColor, formatDate, generateId } from '../lib/utils';
import type { Campaign, CampaignStatus, SequenceStep } from '../types';

const DEFAULT_SEQUENCE: SequenceStep[] = [
  { id: '1', order: 1, type: 'connection_request', delayDays: 0, subject: '', message: "Hi {{firstName}}, I came across your profile and was impressed by your work at {{company}}. I'd love to connect and explore potential synergies.", isActive: true },
  { id: '2', order: 2, type: 'message', delayDays: 2, subject: '', message: "Thanks for connecting, {{firstName}}! I noticed you're in {{industry}} — I'm working on something that might interest you. Would you be open to a quick 15-min chat this week?", isActive: true },
  { id: '3', order: 3, type: 'follow_up', delayDays: 5, subject: '', message: "Hi {{firstName}}, just following up on my previous message. I know things get busy — would love to find a time that works for you. Happy to work around your schedule.", isActive: true },
];

function NewCampaignModal({ onClose, onSave }: { onClose: () => void; onSave: (c: any) => void }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [industry, setIndustry] = useState('');
  const [dailyLimit, setDailyLimit] = useState(25);

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: 12, padding: 28, width: 480, boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>New Campaign</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} color="#9ca3af" /></button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[
            { label: 'Campaign Name *', value: name, set: setName, placeholder: 'e.g. UK SaaS Founders Outreach' },
            { label: 'Description', value: description, set: setDescription, placeholder: 'What is this campaign about?' },
            { label: 'Target Audience', value: targetAudience, set: setTargetAudience, placeholder: 'e.g. CTOs at Series A startups' },
            { label: 'Industry', value: industry, set: setIndustry, placeholder: 'e.g. SaaS, Fintech' },
          ].map(f => (
            <div key={f.label}>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 4 }}>{f.label}</label>
              <input value={f.value} onChange={e => f.set(e.target.value)} placeholder={f.placeholder}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
            </div>
          ))}
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 4 }}>Daily Limit</label>
            <input type="number" value={dailyLimit} onChange={e => setDailyLimit(Number(e.target.value))} min={1} max={100}
              style={{ width: 100, padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13, outline: 'none' }} />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
          <button onClick={onClose} style={{ padding: '8px 16px', borderRadius: 6, border: '1px solid var(--border)', background: 'white', fontSize: 13, cursor: 'pointer' }}>Cancel</button>
          <button onClick={() => { if (name) onSave({ name, description, targetAudience, industry, dailyLimit, status: 'draft', sequence: DEFAULT_SEQUENCE.map(s => ({ ...s, id: generateId() })) }); }}
            disabled={!name} style={{ padding: '8px 16px', borderRadius: 6, border: 'none', background: name ? '#0a66c2' : '#ccc', color: 'white', fontSize: 13, fontWeight: 600, cursor: name ? 'pointer' : 'not-allowed' }}>
            Create Campaign
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Campaigns() {
  const { campaigns, addCampaign, updateCampaign, deleteCampaign, leads } = useAppStore();
  const [showNew, setShowNew] = useState(false);

  return (
    <div style={{ padding: '32px 40px', maxWidth: 1000 }}>
      {showNew && <NewCampaignModal onClose={() => setShowNew(false)} onSave={c => { addCampaign(c); setShowNew(false); }} />}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Campaigns</h1>
          <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 4 }}>{campaigns.length} campaigns</p>
        </div>
        <button onClick={() => setShowNew(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', border: 'none', borderRadius: 8, background: '#0a66c2', color: 'white', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
          <Plus size={14} /> New Campaign
        </button>
      </div>

      {campaigns.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white', border: '1px solid var(--border)', borderRadius: 10 }}>
          <Target size={40} style={{ margin: '0 auto 12px', color: 'var(--text-3)', opacity: 0.4 }} />
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>No campaigns yet</div>
          <div style={{ fontSize: 14, color: 'var(--text-2)', marginBottom: 16 }}>Create your first outreach campaign with automated sequences</div>
          <button onClick={() => setShowNew(true)} style={{ padding: '10px 20px', border: 'none', borderRadius: 8, background: '#0a66c2', color: 'white', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            <Plus size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} /> Create Campaign
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {campaigns.map(c => {
            const sc = getStatusColor(c.status);
            const campaignLeads = leads.filter(l => l.campaignId === c.id);
            return (
              <div key={c.id} style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 10, padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 16, fontWeight: 700 }}>{c.name}</span>
                      <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20, background: sc.bg, color: sc.text }}>{c.status}</span>
                    </div>
                    {c.description && <div style={{ fontSize: 13, color: 'var(--text-2)', marginTop: 4 }}>{c.description}</div>}
                    <div style={{ display: 'flex', gap: 20, marginTop: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-3)' }}><Users size={13} /> {campaignLeads.length} leads</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-3)' }}><MessageSquare size={13} /> {c.sequence.length} steps</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-3)' }}><CalendarCheck size={13} /> {formatDate(c.createdAt)}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {c.status === 'active' ? (
                      <button onClick={() => updateCampaign(c.id, { status: 'paused' })} style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid var(--border)', background: 'white', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Pause size={12} /> Pause
                      </button>
                    ) : c.status !== 'completed' ? (
                      <button onClick={() => updateCampaign(c.id, { status: 'active' })} style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: '#16a34a', color: 'white', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Play size={12} /> Start
                      </button>
                    ) : null}
                    <button onClick={() => { if (confirm(`Delete "${c.name}"?`)) deleteCampaign(c.id); }} style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #fecaca', background: '#fef2f2', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, color: '#dc2626' }}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
