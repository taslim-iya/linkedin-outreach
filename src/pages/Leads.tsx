import { useState, useRef } from 'react';
import {
  Users, Plus, Search, Filter, Upload, Download, Trash2, Tag, ExternalLink,
  MoreHorizontal, CheckSquare, Square, ChevronDown, X, Pencil
} from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { getStatusColor, timeAgo, generateId } from '../lib/utils';
import type { Lead, LeadStatus } from '../types';

const STATUS_OPTIONS: LeadStatus[] = ['new', 'connected', 'messaged', 'replied', 'meeting', 'converted', 'not_interested'];

function AddLeadModal({ onClose, onSave }: { onClose: () => void; onSave: (lead: Partial<Lead>) => void }) {
  const [form, setForm] = useState({ firstName: '', lastName: '', title: '', company: '', headline: '', linkedinUrl: '', email: '', phone: '', location: '', industry: '', notes: '' });
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: 12, padding: 28, width: 520, maxHeight: '80vh', overflow: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Add Lead</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} color="#9ca3af" /></button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {[
            ['firstName', 'First Name *'], ['lastName', 'Last Name *'], ['title', 'Job Title'], ['company', 'Company'],
            ['linkedinUrl', 'LinkedIn URL'], ['email', 'Email'], ['phone', 'Phone'], ['location', 'Location'],
            ['industry', 'Industry'],
          ].map(([key, label]) => (
            <div key={key} style={key === 'linkedinUrl' ? { gridColumn: '1/3' } : {}}>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 4 }}>{label}</label>
              <input value={(form as any)[key]} onChange={e => set(key, e.target.value)} placeholder={label.replace(' *', '')}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
            </div>
          ))}
          <div style={{ gridColumn: '1/3' }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 4 }}>Headline</label>
            <input value={form.headline} onChange={e => set('headline', e.target.value)} placeholder="LinkedIn headline"
              style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
          </div>
          <div style={{ gridColumn: '1/3' }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 4 }}>Notes</label>
            <textarea value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Any notes..." rows={2}
              style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13, outline: 'none', resize: 'vertical', boxSizing: 'border-box' }} />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
          <button onClick={onClose} style={{ padding: '8px 16px', borderRadius: 6, border: '1px solid var(--border)', background: 'white', fontSize: 13, cursor: 'pointer' }}>Cancel</button>
          <button onClick={() => { if (form.firstName && form.lastName) onSave(form); }} disabled={!form.firstName || !form.lastName}
            style={{ padding: '8px 16px', borderRadius: 6, border: 'none', background: form.firstName && form.lastName ? '#0a66c2' : '#ccc', color: 'white', fontSize: 13, fontWeight: 600, cursor: form.firstName && form.lastName ? 'pointer' : 'not-allowed' }}>
            Add Lead
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Leads() {
  const { leads, addLead, addLeads, updateLead, deleteLead, bulkUpdateLeads, campaigns, addToast } = useAppStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'all'>('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [showAdd, setShowAdd] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = leads.filter(l => {
    if (statusFilter !== 'all' && l.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return [l.firstName, l.lastName, l.company, l.title, l.headline, l.email].some(f => f?.toLowerCase().includes(q));
    }
    return true;
  });

  const toggleSelect = (id: string) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };

  const selectAll = () => {
    if (selected.size === filtered.length) setSelected(new Set());
    else setSelected(new Set(filtered.map(l => l.id)));
  };

  const handleCSVImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const lines = text.split('\n').filter(Boolean);
      if (lines.length < 2) return;
      const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/['"]/g, ''));
      const newLeads = lines.slice(1).map(line => {
        const vals = line.split(',').map(v => v.trim().replace(/^["']|["']$/g, ''));
        const obj: any = {};
        headers.forEach((h, i) => { obj[h] = vals[i] || ''; });
        return {
          firstName: obj['first name'] || obj['firstname'] || obj['first_name'] || '',
          lastName: obj['last name'] || obj['lastname'] || obj['last_name'] || '',
          title: obj['title'] || obj['job title'] || obj['position'] || '',
          company: obj['company'] || obj['company name'] || '',
          headline: obj['headline'] || '',
          linkedinUrl: obj['linkedin url'] || obj['linkedin'] || obj['profile url'] || '',
          email: obj['email'] || '',
          phone: obj['phone'] || '',
          location: obj['location'] || '',
          industry: obj['industry'] || '',
          connectionDegree: '2nd' as const,
          tags: [] as string[],
          notes: '',
          campaignId: '',
          lastContactedAt: '',
          repliedAt: '',
        };
      }).filter(l => l.firstName && l.lastName);
      if (newLeads.length) addLeads(newLeads);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const exportCSV = () => {
    const headers = ['First Name', 'Last Name', 'Title', 'Company', 'Email', 'LinkedIn URL', 'Status', 'Location', 'Industry'];
    const rows = filtered.map(l => [l.firstName, l.lastName, l.title, l.company, l.email, l.linkedinUrl, l.status, l.location, l.industry].map(v => `"${v}"`).join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'linkedin-leads.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ padding: '32px 40px' }}>
      {showAdd && <AddLeadModal onClose={() => setShowAdd(false)} onSave={(data) => {
        addLead({ ...data, connectionDegree: '2nd', tags: [], campaignId: '', lastContactedAt: '', repliedAt: '' } as any);
        setShowAdd(false);
      }} />}
      <input ref={fileRef} type="file" accept=".csv" onChange={handleCSVImport} style={{ display: 'none' }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Leads</h1>
          <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 4 }}>{leads.length} total leads</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => fileRef.current?.click()} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', border: '1px solid var(--border)', borderRadius: 8, background: 'white', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
            <Upload size={14} /> Import CSV
          </button>
          <button onClick={exportCSV} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', border: '1px solid var(--border)', borderRadius: 8, background: 'white', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
            <Download size={14} /> Export
          </button>
          <button onClick={() => setShowAdd(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', border: 'none', borderRadius: 8, background: '#0a66c2', color: 'white', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            <Plus size={14} /> Add Lead
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
          <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search leads..."
            style={{ width: '100%', padding: '8px 12px 8px 32px', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)}
          style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13, outline: 'none', background: 'white' }}>
          <option value="all">All statuses</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
      </div>

      {/* Bulk actions */}
      {selected.size > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'var(--accent-light)', borderRadius: 8, marginBottom: 12, fontSize: 13 }}>
          <span style={{ fontWeight: 600, color: 'var(--accent)' }}>{selected.size} selected</span>
          <select onChange={e => { if (e.target.value) { bulkUpdateLeads([...selected], { status: e.target.value as LeadStatus }); setSelected(new Set()); } }} defaultValue=""
            style={{ padding: '4px 8px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12 }}>
            <option value="" disabled>Change status...</option>
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
          <button onClick={() => { [...selected].forEach(id => deleteLead(id)); setSelected(new Set()); }}
            style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 6, border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', fontSize: 12, cursor: 'pointer' }}>
            <Trash2 size={12} /> Delete
          </button>
        </div>
      )}

      {/* Table */}
      <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--bg-2)', borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '10px 14px', textAlign: 'left', width: 36 }}>
                <button onClick={selectAll} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
                  {selected.size === filtered.length && filtered.length > 0 ? <CheckSquare size={15} color="var(--accent)" /> : <Square size={15} color="var(--text-3)" />}
                </button>
              </th>
              {['Name', 'Title', 'Company', 'Status', 'Added'].map(h => (
                <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
              ))}
              <th style={{ width: 40 }}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: '40px 14px', textAlign: 'center', color: 'var(--text-3)', fontSize: 13 }}>
                {leads.length === 0 ? 'No leads yet — add one or import a CSV' : 'No leads match your filters'}
              </td></tr>
            ) : (
              filtered.map(l => {
                const sc = getStatusColor(l.status);
                return (
                  <tr key={l.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '10px 14px' }}>
                      <button onClick={() => toggleSelect(l.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
                        {selected.has(l.id) ? <CheckSquare size={15} color="var(--accent)" /> : <Square size={15} color="var(--text-3)" />}
                      </button>
                    </td>
                    <td style={{ padding: '10px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: 'var(--accent)', flexShrink: 0 }}>
                          {l.firstName.charAt(0)}{l.lastName.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>{l.firstName} {l.lastName}</div>
                          {l.linkedinUrl && (
                            <a href={l.linkedinUrl} target="_blank" rel="noopener" style={{ fontSize: 11, color: 'var(--accent)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 2 }}>
                              Profile <ExternalLink size={9} />
                            </a>
                          )}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '10px 14px', fontSize: 13, color: 'var(--text-2)' }}>{l.title || '—'}</td>
                    <td style={{ padding: '10px 14px', fontSize: 13, color: 'var(--text-2)' }}>{l.company || '—'}</td>
                    <td style={{ padding: '10px 14px' }}>
                      <select value={l.status} onChange={e => updateLead(l.id, { status: e.target.value as LeadStatus })}
                        style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20, border: 'none', background: sc.bg, color: sc.text, cursor: 'pointer', outline: 'none' }}>
                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                      </select>
                    </td>
                    <td style={{ padding: '10px 14px', fontSize: 12, color: 'var(--text-3)' }}>{timeAgo(l.createdAt)}</td>
                    <td style={{ padding: '10px 14px' }}>
                      <button onClick={() => deleteLead(l.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: 0.4 }} title="Delete">
                        <Trash2 size={14} color="var(--red)" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
