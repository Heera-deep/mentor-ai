import { ImageResponse } from 'next/og';

export const alt = 'MentorAI — Personalized AI Voice Learning Platform';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 64,
          background: 'radial-gradient(circle at 50% 0%, rgba(20, 184, 166, 0.25), #07090b 62%)',
          color: '#f1f5f9',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #2dd4bf, #0d9488)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#041513',
              fontSize: 28,
              fontWeight: 800,
            }}
          >
            M
          </div>
          <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em' }}>MentorAI</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 880 }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.03em' }}>
            Personalized AI Voice Learning
          </div>
          <div style={{ fontSize: 28, color: '#94a3b8', lineHeight: 1.4 }}>
            Create bespoke AI tutors, practice real-time voice conversations, and review every session transcript.
          </div>
        </div>

        <div style={{ display: 'flex', gap: 20, fontSize: 20, color: '#2dd4bf' }}>
          <span>Languages</span>
          <span>•</span>
          <span>Technology</span>
          <span>•</span>
          <span>Career Skills</span>
          <span>•</span>
          <span>Custom Tutors</span>
        </div>
      </div>
    ),
    { ...size }
  );
}