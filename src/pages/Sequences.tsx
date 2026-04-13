import { useState } from 'react';
import { Send, Plus, GripVertical, Trash2, Clock, MessageSquare, UserPlus, Mail } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { generateId } from '../lib/utils';
import type { SequenceStep, SequenceStepType } from '../types';

const STEP_TYPES: { value: SequenceStepType; label: string; icon: typeof Send; color: string }[] = [
  { value: 'connection_request', label: 'Connection Request', icon: UserPlus, color: '#0a66c2' },
  { value: 'message', label: 'Message', icon: MessageSquare, color: '#7c3aed' },
  { value: 'follow_up', label: 'Follow Up', icon: Send, color: '#ea580c' },
  { value: 'inmail', label: 'InMail', icon: Mail, color: '#16a34a' },
];

const VARIABLES = ['{{firstName}}', '{{lastName}}', '{{company}}', '{{title}}', '{{industry}}', '{{location}}'];

export default function Sequences() {
  const { campaigns, updateCampaign } = useAppStore();
  const [selectedCampaignId, setSelectedCampaignId] = useState(campaigns[0]?.id || '');
  const campaign = campaigns.find(c => c.id === selectedCampaignId);

  const addStep = () => {
    if (!campaign) return;
    const newStep: SequenceStep = {
      id: generateId(),
      order: campaign.sequence.length + 1,
      type: campaign.sequence.length === 0 ? 'connection_request' : 'follow_up',
      delayDays: campaign.sequence.length === 0 ? 0 : 3,
      subject: '',
      message: '',
      isActive: true,
    };
    updateCampaign(campaign.id, { sequence: [...campaign.sequence, newStep] });
  };

  const updateStep = (stepId: string, updates: Partial<SequenceStep>) => {
    if (!campaign) return;
    updateCampaign(campaign.id, {
      sequence: campaign.sequence.map(s => s.id === stepId ? { ...s, ...updates } : s),
    });
  };

  const deleteStep = (stepId: string) => {
    if (!campaign) return;
    updateCampaign(campaign.id, {
      sequence: campaign.sequence.filter(s => s.id !== stepId).map((s, i) => ({ ...s, order: i + 1 })),
    });
  };

  return (
    <div style={{ padding: '32px 40px', maxWidth: 800 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Sequences</h1>
        <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 4 }}>Build multi-step outreach sequences</p>
      </div>

      {/* Campaign selector */}
      {campaigns.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white', border: '1px solid var(--border)', borderRadius: 10 }}>
          <Send size={40} style={{ margin: '0 auto 12px', color: 'var(--text-3)', opacity: 0.4 }} />
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>No campaigns yet</div>
          <div style={{ fontSize: 14, color: 'var(--text-2)' }}>Create a campaign first to build sequences</div>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: 20 }}>
            <select value={selectedCampaignId} onChange={e => setSelectedCampaignId(e.target.value)}
              style={{ padding: '8px 14px', border: '1px solid var(--border)', borderRadius: 8, fontSize: 14, fontWeight: 500, outline: 'none', background: 'white', minWidth: 250 }}>
              {campaigns.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          {/* Steps */}
          {campaign && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {campaign.sequence.map((step, idx) => {
                const stepType = STEP_TYPES.find(t => t.value === step.type)!;
                const StepIcon = stepType.icon;
                return (
                  <div key={step.id}>
                    {/* Delay indicator */}
                    {idx > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, paddingLeft: 20 }}>
                        <div style={{ width: 2, height: 24, background: 'var(--border)' }} />
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-3)' }}>
                          <Clock size={12} />
                          Wait
                          <input type="number" value={step.delayDays} onChange={e => updateStep(step.id, { delayDays: Number(e.target.value) })} min={0} max={60}
                            style={{ width: 44, padding: '2px 6px', border: '1px solid var(--border)', borderRadius: 4, fontSize: 12, textAlign: 'center', outline: 'none' }} />
                          days
                        </div>
                      </div>
                    )}

                    {/* Step card */}
                    <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 10, padding: 18, position: 'relative' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 28, height: 28, borderRadius: 6, background: stepType.color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <StepIcon size={14} color={stepType.color} />
                          </div>
                          <select value={step.type} onChange={e => updateStep(step.id, { type: e.target.value as SequenceStepType })}
                            style={{ fontSize: 13, fontWeight: 600, border: '1px solid var(--border)', borderRadius: 6, padding: '4px 8px', outline: 'none', background: 'white' }}>
                            {STEP_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                          </select>
                          <span style={{ fontSize: 11, color: 'var(--text-3)' }}>Step {step.order}</span>
                        </div>
                        <button onClick={() => deleteStep(step.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: 0.4 }} title="Remove step">
                          <Trash2 size={14} color="var(--red)" />
                        </button>
                      </div>

                      {step.type === 'inmail' && (
                        <div style={{ marginBottom: 10 }}>
                          <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', display: 'block', marginBottom: 4 }}>Subject</label>
                          <input value={step.subject} onChange={e => updateStep(step.id, { subject: e.target.value })} placeholder="InMail subject line..."
                            style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
                        </div>
                      )}

                      <div>
                        <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', display: 'block', marginBottom: 4 }}>Message</label>
                        <textarea value={step.message} onChange={e => updateStep(step.id, { message: e.target.value })} placeholder="Write your message..."
                          rows={4} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13, outline: 'none', resize: 'vertical', lineHeight: 1.6, boxSizing: 'border-box' }} />
                      </div>

                      {/* Variables */}
                      <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                        {VARIABLES.map(v => (
                          <button key={v} onClick={() => updateStep(step.id, { message: step.message + ' ' + v })}
                            style={{ fontSize: 11, padding: '3px 8px', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--surface-2)', cursor: 'pointer', color: 'var(--accent)', fontWeight: 500 }}>
                            {v}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}

              <button onClick={addStep} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                padding: '12px', border: '2px dashed var(--border)', borderRadius: 10,
                background: 'transparent', fontSize: 13, fontWeight: 500, color: 'var(--text-2)',
                cursor: 'pointer',
              }}>
                <Plus size={14} /> Add Step
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
