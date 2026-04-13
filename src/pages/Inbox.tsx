import { useState } from 'react';
import { MessageSquare, Search, Send, ArrowRight, User } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { getStatusColor, timeAgo } from '../lib/utils';

export default function Inbox() {
  const { leads } = useAppStore();
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Filter leads that have been messaged or replied
  const conversations = leads.filter(l => ['messaged', 'replied', 'meeting', 'converted', 'connected'].includes(l.status));
  const filtered = conversations.filter(l => {
    if (!search) return true;
    const q = search.toLowerCase();
    return [l.firstName, l.lastName, l.company, l.title].some(f => f?.toLowerCase().includes(q));
  });

  const selected = filtered.find(l => l.id === selectedId) || filtered[0];

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 0px)' }}>
      {/* Conversation list */}
      <div style={{ width: 320, borderRight: '1px solid var(--border)', background: 'white', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '16px 16px 12px' }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 10 }}>Inbox</h2>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search conversations..."
              style={{ width: '100%', padding: '8px 12px 8px 30px', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12, outline: 'none', boxSizing: 'border-box' }} />
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--text-3)', fontSize: 13 }}>
              <MessageSquare size={28} style={{ margin: '0 auto 8px', opacity: 0.3 }} />
              No conversations yet
            </div>
          ) : (
            filtered.map(l => {
              const sc = getStatusColor(l.status);
              const isSelected = l.id === selected?.id;
              return (
                <button key={l.id} onClick={() => setSelectedId(l.id)} style={{
                  width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 10,
                  padding: '12px 16px', border: 'none', borderBottom: '1px solid var(--border-subtle)',
                  background: isSelected ? 'var(--accent-light)' : 'transparent', cursor: 'pointer',
                  transition: 'background 0.1s',
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%', background: isSelected ? '#0a66c2' : 'var(--surface-2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700,
                    color: isSelected ? 'white' : 'var(--accent)', flexShrink: 0,
                  }}>
                    {l.firstName.charAt(0)}{l.lastName.charAt(0)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{l.firstName} {l.lastName}</span>
                      <span style={{ fontSize: 10, color: 'var(--text-3)' }}>{timeAgo(l.lastContactedAt || l.createdAt)}</span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {l.title} at {l.company}
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 600, padding: '1px 6px', borderRadius: 10, background: sc.bg, color: sc.text, marginTop: 2, display: 'inline-block' }}>
                      {l.status.replace('_', ' ')}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg-2)' }}>
        {selected ? (
          <>
            {/* Header */}
            <div style={{ padding: '14px 20px', background: 'white', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'var(--accent)' }}>
                  {selected.firstName.charAt(0)}{selected.lastName.charAt(0)}
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{selected.firstName} {selected.lastName}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{selected.title} at {selected.company}</div>
                </div>
              </div>
              {selected.linkedinUrl && (
                <a href={selected.linkedinUrl} target="_blank" rel="noopener" style={{ fontSize: 12, color: 'var(--accent)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                  View Profile <ArrowRight size={12} />
                </a>
              )}
            </div>

            {/* Messages placeholder */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
              <div style={{ textAlign: 'center', color: 'var(--text-3)' }}>
                <MessageSquare size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>Message history will appear here</div>
                <div style={{ fontSize: 12 }}>When connected to LinkedIn API, conversations sync automatically</div>
              </div>
            </div>

            {/* Input */}
            <div style={{ padding: '12px 16px', background: 'white', borderTop: '1px solid var(--border)', display: 'flex', gap: 8 }}>
              <input placeholder="Type a message..." style={{
                flex: 1, padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13, outline: 'none',
              }} />
              <button style={{ width: 40, height: 40, borderRadius: 8, border: 'none', background: '#0a66c2', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <Send size={16} color="white" />
              </button>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ textAlign: 'center', color: 'var(--text-3)' }}>
              <MessageSquare size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
              <div style={{ fontSize: 14 }}>Select a conversation</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
