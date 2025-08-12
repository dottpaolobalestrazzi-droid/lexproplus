
import './globals.css';
import type { Metadata } from 'next';
import { orgSchema, websiteSchema } from '@/lib/schema';

export const metadata: Metadata = {
  title: 'LexPro — agente IA legale',
  description: 'Percorsi, Assistant RAG, Library, Toolkit e Aggiornamenti per diritto civile, penale, notarile e concorsi.',
  icons: [{ rel: 'icon', url: '/favicon.ico' }],
  metadataBase: new URL('https://example.com'),
  alternates: { canonical: '/' },
  openGraph: { title: 'LexPro', description: 'Agente IA legale' }
};

export default function RootLayout({ children }: { children: React.ReactNode }){
  return (
    <html lang="it">
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(orgSchema())}} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(websiteSchema())}} />
      </head>
      <body>
        <a href="#main" className="skip-link">Salta al contenuto</a>
        <header className="site-header" role="banner">
          <div className="container nav">
            <div className="brand">LexPro <span className="badge">by Paolo Balestrazzi</span></div>
            <nav aria-label="Principale">
              <a href="/">Home</a>
              <a href="/percorsi">Percorsi</a>
              <a href="/assistant">Assistant</a>
              <a href="/library">Library</a>
              <a href="/toolkit">Toolkit</a>
              <a href="/aggiornamenti">Aggiornamenti</a>
              <a href="/team">Team</a>
              <a href="/contatti">Contatti</a>
              <a href="/legali">Legali</a>
            </nav>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer><div className="container">© {new Date().getFullYear()} LexPro — Founder & Curator: Paolo Balestrazzi</div></footer>
      </body>
    </html>
  )
}
