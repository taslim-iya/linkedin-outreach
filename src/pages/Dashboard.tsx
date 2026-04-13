import { Users, UserPlus, MessageSquare, CalendarCheck, Target, TrendingUp, Send, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../store/appStore';
import { getStatusColor, timeAgo } from '../lib/utils';

export default function Dashboard() {
  const { leads, campaigns } = useAppStore();

  const stats = {
    totalLeads: leads.length,
    connected: leads.filter(l => ['connected', 'messaged', 'replied', 'meeting', 'converted'].includes(l.status)).length,
    replied: leads.filter(l => ['replied', 'meeting', 'converted'].includes(l.status)).length,
    meetings: leads.filter(l => ['meeting', 'converted'].includes(l.status)).length,
    connectionRate: leads.length ? Math.round((leads.filter(l => l.status !== 'new' && l.status !== 'not_interested').length / leads.length) * 100) : 0,
    replyRate: leads.length ? Math.round((leads.filter(l => ['replied', 'meeting', 'converted'].includes(l.status)).length / leads.length) * 100) : 0,
  };

  const activeCampaigns = campaigns.filter(c => c.status === 'active');
  const recentLeads = leads.slice(0, 8);

  const statCards = [
    { label: 'Total Leads', value: stats.totalLeads, icon: Users, color: '#0a66c2' },
    { label: 'Connected', value: stats.connected, icon: UserPlus, color: '#16a34a' },
    { label: 'Replied', value: stats.replied, icon: MessageSquare, color: '#7c3aed' },
    { label: 'Meetings', value: stats.meetings, icon: CalendarCheck, color: '#ea580c' },
    { label: 'Connection Rate', value: `${stats.connectionRate}%`, icon: TrendingUp, color: '#0a66c2' },
    { label: 'Reply Rate', value: `${stats.replyRate}%`, icon: Send, color: '#7c3aed' },
  ];

  return (
    <div style={{ padding: '32px 40px', maxWidth: 1100 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)' }}>Dashboard</h1>
        <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 4 }}>Your LinkedIn outreach at a glance</p>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 14, marginBottom: 28 }}>
        {statCards.map(s => (
          <div key={s.label} style={{
            background: 'white', border: '1px solid var(--border)', borderRadius: 10, padding: '18px 16px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <s.icon size={18} color={s.color} />
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)' }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Active campaigns */}
        <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 10, padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600 }}>Active Campaigns</h2>
            <Link to="/campaigns" style={{ fontSize: 12, color: 'var(--accent)', textDecoration: 'none', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 2 }}>
              View all <ArrowUpRight size={12} />
            </Link>
          </div>
          {activeCampaigns.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-3)', fontSize: 13 }}>
              <Target size={28} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
              No active campaigns
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {activeCampaigns.slice(0, 4).map(c => {
                const sc = getStatusColor(c.status);
                return (
                  <div key={c.id} style={{
                    padding: '12px 14px', borderRadius: 8, border: '1px solid var(--border-subtle)',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>
                        {c.leadsCount} leads · {c.repliedCount} replies
                      </div>
                    </div>
                    <span style={{
                      fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20,
                      background: sc.bg, color: sc.text,
                    }}>{c.status}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent leads */}
        <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 10, padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600 }}>Recent Leads</h2>
            <Link to="/leads" style={{ fontSize: 12, color: 'var(--accent)', textDecoration: 'none', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 2 }}>
              View all <ArrowUpRight size={12} />
            </Link>
          </div>
          {recentLeads.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-3)', fontSize: 13 }}>
              <Users size={28} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
              No leads yet
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {recentLeads.map(l => {
                const sc = getStatusColor(l.status);
                return (
                  <div key={l.id} style={{
                    padding: '10px 12px', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 10,
                    border: '1px solid var(--border-subtle)',
                  }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: '50%', background: 'var(--accent-light)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, fontWeight: 700, color: 'var(--accent)', flexShrink: 0,
                    }}>
                      {l.firstName.charAt(0)}{l.lastName.charAt(0)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {l.firstName} {l.lastName}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {l.title} at {l.company}
                      </div>
                    </div>
                    <span style={{
                      fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 20,
                      background: sc.bg, color: sc.text, flexShrink: 0,
                    }}>{l.status.replace('_', ' ')}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
