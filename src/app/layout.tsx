import type { Metadata } from 'next';
import '@fontsource/cormorant-garamond/latin-400.css';
import '@fontsource/cormorant-garamond/latin-400-italic.css';
import '@fontsource/cormorant-garamond/latin-300-italic.css';
import '@fontsource/manrope/latin-400.css';
import '@fontsource/manrope/latin-600.css';
import '@fontsource/share-tech-mono/latin-400.css';
import './globals.css';
import './arrakis.css';
import { SolarProvider } from '@/components/SolarCycle';
import { sampleSolarDay, solarVariables } from '@/lib/solar.mjs';
import { shareImage } from '@/lib/share';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.optimistotaku.tech'),
  title: 'Aditya Singh — AI and ML Engineer',
  description: 'Full-stack engineer and AI builder crafting intelligent, scalable systems. Specializing in AI/ML, LLM integration, and high-performance full-stack architectures.',
  keywords: [
    'Aditya Singh', 
    'Aditya Singh Portfolio', 
    'Aditya Singh AI Engineer', 
    'OPTIMISTOTAKU', 
    'OptimistOtaku Portfolio',
    'Continual Learning',
    'Full-Stack Developer', 
    'Machine Learning Engineer', 
    'Next.js Portfolio', 
    'AI Research',
  ],
  authors: [{ name: 'Aditya Singh' }],
  creator: 'Aditya Singh',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://www.optimistotaku.tech',
    title: 'Aditya Singh — AI and ML Engineer',
    description: 'Specializing in AI/ML and building intelligent, scalable systems.',
    siteName: 'Aditya Singh Portfolio',
    images: [shareImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Aditya Singh — AI and ML Engineer',
    description: 'Building intelligent systems and high-performance full-stack architectures.',
    creator: '@optimistotaku',
    site: '@OptimistOtaku',
    images: [shareImage],
  },
  robots: {
    index: true,
    follow: true,
  },
}

// Pick once per document, before the hero paints. The circular gap keeps
// consecutive arrivals visibly distinct, even across midnight.
const openings = [1, 7, 13, 19, 25, 31, 37, 43, 47, 53].map(time => ({
  time, styles: solarVariables(sampleSolarDay(time)),
}));
const arrivalScript = `(() => {
  const skies = ${JSON.stringify(openings)};
  const key = 'arrakis-opening';
  let index = Math.floor(Math.random() * skies.length);
  try {
    const previous = Number.parseInt(localStorage.getItem(key), 10);
    if (previous >= 0 && previous < skies.length) {
      index = (previous + 2 + Math.floor(Math.random() * (skies.length - 3))) % skies.length;
    }
    localStorage.setItem(key, String(index));
  } catch {}
  const root = document.documentElement;
  const sky = skies[index];
  root.dataset.arrival = sky.time;
  for (const name in sky.styles) root.style.setProperty(name, sky.styles[name]);
})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: arrivalScript }} /></head>
      <body>
        <a href="#main-content" className="skip-link">SKIP TO CONTENT</a>


        <SolarProvider>{children}</SolarProvider>
      </body>
    </html>
  )
}
