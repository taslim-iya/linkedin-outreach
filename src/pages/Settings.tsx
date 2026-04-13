import { useState } from 'react';
import { Settings as SettingsIcon, Key, Clock, User, Shield, Save, Download, Upload, Trash2 } from 'lucide-react';
import { useAppStore } from '../store/appStore';

export default function Settings() {
  const { settings, updateSettings, leads, campaigns, templates, addToast } = useAppStore();
  const [saved, setSaved] = useState(false);

  const save = (updates: Partial<typeof settings>) => {
    updateSettings(updates);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const exportData = () => {
    const data = { leads, campaigns, templates, settings, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'linkedreach-backup.json'; a.click();
    URL.revokeObjectURL(url);
    addToast('Data exported', 'success');
  };

  const sections = [
    {
      title: 'API Keys', icon: Key, fields: [
        { key: 'openaiApiKey', label: 'OpenAI API Key', type: 'password', placeholder: 'sk-...' },
        { key: 'linkedinCookie', label: 'LinkedIn Session Cookie', type: 'password', placeholder: 'li_at=...' },
      ],
    },
    {
      title: 'Your Profile', icon: User, fields: [
        { key: 'senderName', label: 'Your Name', type: 'text', placeholder: 'Taslim Ahmed' },
        { key: 'senderTitle', label: 'Your Title', type: 'text', placeholder: 'Founder & CEO' },
        { key: 'senderCompany', label: 'Your Company', type: 'text', placeholder: 'Acme Corp' },
        { key: 'senderLinkedinUrl', label: 'Your LinkedIn URL', type: 'text', placeholder: 'https://linkedin.com/in/...' },
      ],
    },
    {
      title: 'Daily Limits', icon: Shield, fields: [
        { key: 'dailyConnectionLimit', label: 'Connection Requests / Day', type: 'number', placeholder: '25' },
        { key: 'dailyMessageLimit', label: 'Messages / Day', type: 'number', placeholder: '50' },
        { key: 'dailyInmailLimit', label: 'InMails / Day', type: 'number', placeholder: '10' },
      ],
    },
    {
      title: 'Working Hours', icon: Clock, fields: [
        { key: 'workingHoursStart', label: 'Start Time', type: 'time', placeholder: '09:00' },
        { key: 'workingHoursEnd', label: 'End Time', type: 'time', placeholder: '18:00' },
        { key: 'timezone', label: 'Timezone', type: 'text', placeholder: 'Europe/London' },
      ],
    },
  ];

  return (
    <div style={{ padding: '32px 40px', maxWidth: 700 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Settings</h1>
          <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 4 }}>Configure your outreach preferences</p>
        </div>
        {saved && (
          <span style={{ fontSize: 12, color: '#16a34a', background: '#dcfce7', padding: '4px 12px', borderRadius: 20, fontWeight: 600 }}>
            ✓ Saved
          </span>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {sections.map(section => (
          <div key={section.title} style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 10, padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <section.icon size={16} color="var(--accent)" />
              <h3 style={{ fontSize: 15, fontWeight: 600 }}>{section.title}</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {section.fields.map(f => (
                <div key={f.key}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 4 }}>{f.label}</label>
                  <input
                    type={f.type}
                    value={(settings as any)[f.key] || ''}
                    onChange={e => save({ [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value })}
                    placeholder={f.placeholder}
                    style={{
                      width: f.type === 'number' ? 120 : '100%',
                      padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6,
                      fontSize: 13, outline: 'none', background: 'white', color: 'var(--text)',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Data management */}
        <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 10, padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Data Management</h3>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={exportData} style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px',
              border: '1px solid var(--border)', borderRadius: 8, background: 'white',
              fontSize: 13, fontWeight: 500, cursor: 'pointer',
            }}>
              <Download size={14} /> Export All Data
            </button>
            <button onClick={() => {
              if (confirm('This will clear all data. Are you sure?')) {
                localStorage.removeItem('linkedin-outreach-store');
                window.location.reload();
              }
            }} style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px',
              border: '1px solid #fecaca', borderRadius: 8, background: '#fef2f2',
              fontSize: 13, fontWeight: 500, cursor: 'pointer', color: '#dc2626',
            }}>
              <Trash2 size={14} /> Reset All Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
