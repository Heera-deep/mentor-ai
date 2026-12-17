export default function manifest() {
  return {
    name: 'MentorAI — Personalized AI Voice Learning',
    short_name: 'MentorAI',
    description: 'Create personalized AI tutors and practice real-time voice learning across languages, tech, academics, and career skills.',
    start_url: '/',
    display: 'standalone',
    background_color: '#07090b',
    theme_color: '#14b8a6',
    icons: [
      {
        src: '/icon',
        sizes: '32x32',
        type: 'image/png',
      },
    ],
  };
}