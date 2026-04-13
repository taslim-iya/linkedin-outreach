import { BarChart3, Users, UserPlus, MessageSquare, CalendarCheck, TrendingUp, ArrowUp, ArrowDown } from 'lucide-react';
import { useAppStore } from '../store/appStore';

export default function Analytics() {
  const { leads, campaigns } = useAppStore();

  const total = leads.length;
  const connected = leads.filter(l => !['new', 'not_interested'].includes(l.status)).length;
  const messaged = leads.filter(l => ['messaged', 'replied', 'meeting', 'converted'].includes(l.status)).length;
  const replied = leads.filter(l => ['replied', 'meeting', 'converted'].includes(l.status)).length;
  const meetings = leads.filter(l => ['meeting', 'converted'].includes(l.status)).length;
  const converted = leads.filter(l => l.status === 'converted').length;

  const connectionRate = total ? Math.round((connected / total) * 100) : 0;
  const replyRate = messaged ? Math.round((replied / messaged) * 100) : 0;
  const meetingRate = replied ? Math.round((meetings / replied) * 100) : 0;
  const conversionRate = total ? Math.round((converted / total) * 100) : 0;

  const funnelSteps = [
    { label: 'Leads Added', count: total, color: '#0a66c2', width: 100 },
    { label: 'Connected', count: connected, color: '#16a34a', width: total ? (connected / total) * 100 : 0 },
    { label: 'Messaged', count: messaged, color: '#7c3aed', width: total ? (messaged / total) * 100 : 0 },
    { label: 'Replied', count: replied, color: '#ea580c', width: total ? (replied / total) * 100 : 0 },
    { label: 'Meetings', count: meetings, color: '#ca8a04', width: total ? (meetings / total) * 100 : 0 },
    { label: 'Converted', count: converted, color: '#16a34a', width: total ? (converted / total) * 100 : 0 },
  ];

  const rateCards = [
    { label: 'Connection Rate', value: connectionRate, icon: UserPlus, color: '#0a66c2', benchmark: 30 },
    { label: 'Reply Rate', value: replyRate, icon: MessageSquare, color: '#7c3aed', benchmark: 20 },
    { label: 'Meeting Rate', value: meetingRate, icon: CalendarCheck, color: '#ea580c', benchmark: 15 },
    { label: 'Conversion Rate', value: conversionRate, icon: TrendingUp, color: '#16a34a', benchmark: 5 },
  ];

  // Per-campaign breakdown
  const campaignStats = campaigns.map(c => {
    const cLeads = leads.filter(l => l.campaignId === c.id);
    return {
      ...c,
      totalLeads: cLeads.length,
      connected: cLeads.filter(l => !['new', 'not_interested'].includes(l.status)).length,
      replied: cLeads.filter(l => ['replied', 'meeting', 'converted'].includes(l.status)).length,
    };
  });

  return (
    <div style={{ padding: '32px 40px', maxWidth: 1000 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Analytics</h1>
        <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 4 }}>Track your outreach performance</p>
      </div>

      {/* Rate cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 28 }}>
        {rateCards.map(r => {
          const aboveBenchmark = r.value >= r.benchmark;
          return (
            <div key={r.label} style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 10, padding: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <r.icon size={18} color={r.color} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 2, fontSize: 11, color: aboveBenchmark ? '#16a34a' : '#dc2626' }}>
                  {aboveBenchmark ? <ArrowUp size={11} /> : <ArrowDown size={11} />}
                  vs {r.benchmark}% avg
                </div>
              </div>
              <div style={{ fontSize: 28, fontWeight: 700, color: r.color }}>{r.value}%</div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{r.label}</div>
            </div>
          );
        })}
      </div>

      {/* Funnel */}
      <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 10, padding: 24, marginBottom: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Outreach Funnel</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {funnelSteps.map(s => (
            <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ width: 90, fontSize: 12, fontWeight: 500, color: 'var(--text-2)', textAlign: 'right' }}>{s.label}</span>
              <div style={{ flex: 1, background: 'var(--surface-2)', borderRadius: 6, height: 28, position: 'relative', overflow: 'hidden' }}>
                <div style={{
                  width: `${Math.max(s.width, 2)}%`, height: '100%', background: s.color, borderRadius: 6,
                  transition: 'width 0.5s ease',
                }} />
              </div>
              <span style={{ width: 50, fontSize: 13, fontWeight: 700, color: 'var(--text)', textAlign: 'right' }}>{s.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Per-campaign */}
      {campaignStats.length > 0 && (
        <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 10, padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Campaign Breakdown</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Campaign', 'Leads', 'Connected', 'Replied', 'Connection %', 'Reply %'].map(h => (
                  <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {campaignStats.map(c => (
                <tr key={c.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '10px 12px', fontSize: 13, fontWeight: 600 }}>{c.name}</td>
                  <td style={{ padding: '10px 12px', fontSize: 13 }}>{c.totalLeads}</td>
                  <td style={{ padding: '10px 12px', fontSize: 13 }}>{c.connected}</td>
                  <td style={{ padding: '10px 12px', fontSize: 13 }}>{c.replied}</td>
                  <td style={{ padding: '10px 12px', fontSize: 13, fontWeight: 600, color: '#0a66c2' }}>
                    {c.totalLeads ? Math.round((c.connected / c.totalLeads) * 100) : 0}%
                  </td>
                  <td style={{ padding: '10px 12px', fontSize: 13, fontWeight: 600, color: '#7c3aed' }}>
                    {c.connected ? Math.round((c.replied / c.connected) * 100) : 0}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
