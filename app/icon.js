import { ImageResponse } from 'next/og';

export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 8,
          background: 'linear-gradient(135deg, #2dd4bf 0%, #0d9488 100%)',
          color: '#041513',
          fontSize: 18,
          fontWeight: 800,
        }}
      >
        M
      </div>
    ),
    { ...size }
  );
}