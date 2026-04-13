export function generateId(): string {
  return Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function timeAgo(date: string): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return formatDate(date);
}

export function getStatusColor(status: string): { bg: string; text: string; dot: string } {
  const map: Record<string, { bg: string; text: string; dot: string }> = {
    new: { bg: '#e8f0fe', text: '#0a66c2', dot: '#0a66c2' },
    connected: { bg: '#dcfce7', text: '#166534', dot: '#16a34a' },
    messaged: { bg: '#fff7ed', text: '#9a3412', dot: '#ea580c' },
    replied: { bg: '#f3e8ff', text: '#6b21a8', dot: '#7c3aed' },
    meeting: { bg: '#fef9c3', text: '#854d0e', dot: '#ca8a04' },
    converted: { bg: '#dcfce7', text: '#166534', dot: '#16a34a' },
    not_interested: { bg: '#f3f4f6', text: '#6b7280', dot: '#9ca3af' },
    active: { bg: '#dcfce7', text: '#166534', dot: '#16a34a' },
    paused: { bg: '#fff7ed', text: '#9a3412', dot: '#ea580c' },
    completed: { bg: '#f3f4f6', text: '#6b7280', dot: '#9ca3af' },
    draft: { bg: '#e8f0fe', text: '#0a66c2', dot: '#0a66c2' },
  };
  return map[status] || { bg: '#f3f4f6', text: '#6b7280', dot: '#9ca3af' };
}
