import { Inter, Geist_Mono } from 'next/font/google';
import { Toaster } from 'sonner';
import { ThemeProvider } from '@/contexts/ThemeContext';
import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export const metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: 'MentorAI — Personalized AI Voice Learning Platform',
    template: '%s | MentorAI',
  },
  description:
    'Create personalized AI voice tutors aligned to your goals, practice natural real-time voice conversations, and revisit full learning transcripts.',
  keywords: [
    'AI voice tutor',
    'personalized learning',
    'conversational AI',
    'language practice',
    'interview coach',
    'MentorAI',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: 'MentorAI',
    title: 'MentorAI — Personalized AI Voice Learning Platform',
    description:
      'Create personalized AI tutors and practice real-time voice conversations tailored to your pace and goals.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MentorAI — Personalized AI Voice Learning Platform',
    description:
      'Personalized AI voice tutors with live voice interaction and full conversation history.',
  },
};

export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#07090b' },
    { media: '(prefers-color-scheme: light)', color: '#f8fafc' },
  ],
  width: 'device-width',
  initialScale: 1,
};

const themeScript = `(function(){try{var k='mentorai-theme';var t=localStorage.getItem(k)||'dark';var r=(t==='system')?(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):(t==='light'?'light':'dark');var d=document.documentElement;d.classList.toggle('dark',r==='dark');d.dataset.theme=r;d.style.colorScheme=r;}catch(e){document.documentElement.classList.add('dark');}})();`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full bg-[var(--bg-canvas)] text-[var(--text-primary)] font-sans selection:bg-teal-500/30 selection:text-teal-200">
        <ThemeProvider>
          {children}
          <Toaster
            richColors
            position="top-right"
            toastOptions={{
              className:
                'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xl',
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}