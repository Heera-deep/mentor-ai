import { formatClock, formatDateTime, formatDuration } from './formatters';

export function buildTranscriptText(session, messages = []) {
  const lines = [
    'MentorAI Learning Session Transcript',
    '====================================',
    `Tutor: ${session?.tutor_name_snapshot || 'AI Tutor'}`,
    `Category: ${session?.category_snapshot || 'General'}`,
    `Started: ${formatDateTime(session?.started_at)}`,
    `Duration: ${formatDuration(session?.duration_seconds || 0)}`,
    `Status: ${session?.status || 'completed'}`,
    '',
  ];

  if (session?.summary_status === 'available' && session?.summary) {
    lines.push('Session Summary', '---------------', session.summary, '');
  }

  lines.push('Transcript', '----------');
  if (!messages.length) {
    lines.push('No transcript messages recorded for this session.');
  } else {
    for (const msg of messages) {
      const speaker = msg.role === 'assistant' ? (session?.tutor_name_snapshot || 'MentorAI') : 'You';
      const ts = typeof msg.time_in_call_secs === 'number' ? `[${formatClock(msg.time_in_call_secs)}] ` : '';
      lines.push(`${ts}${speaker}: ${msg.content}`);
    }
  }
  return lines.join('\n');
}

export function downloadTranscriptFile(session, messages = []) {
  const content = buildTranscriptText(session, messages);
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const safeName = String(session?.tutor_name_snapshot || 'mentorai-session')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName || 'session'}-${String(session?.id || '').slice(0, 8)}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}