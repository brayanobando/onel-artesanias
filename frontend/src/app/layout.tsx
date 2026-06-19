import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';
import { ThemeProvider } from '@/components/layout/ThemeProvider';
import { Toaster } from 'react-hot-toast';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: "O'nel Artesanías | Puerto Caicedo Putumayo",
    template: "%s | O'nel Artesanías",
  },
  description:
    "Artesanías auténticas del Pueblo Yanacona de Puerto Caicedo, Putumayo. Tejidos, cerámica, tallas y más, hechos a mano con técnicas ancestrales y materiales naturales.",
  keywords: ['artesanías', 'Putumayo', 'Yanacona', 'Colombia', 'tejidos', 'cerámica', 'comercio justo'],
  openGraph: {
    type: 'website',
    locale: 'es_CO',
    url: 'https://onel.com.co',
    siteName: "O'nel Artesanías",
  },
};

// Prevents flash of wrong theme by applying class before hydration
const themeScript = `
  try {
    var t = localStorage.getItem('onel-theme');
    if (!t || t === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch(e) {
    document.documentElement.classList.add('dark');
  }
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        {/* Anti-flash script: runs synchronously before page paint */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${inter.variable} ${playfair.variable}`}>
        <ThemeProvider>
          <Providers>
            <div className="flex min-h-screen flex-col">
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
            <CartDrawer />
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: 'rgb(30, 18, 10)',
                  color: 'rgb(245, 240, 235)',
                  border: '1px solid rgb(79, 50, 25)',
                  borderRadius: '12px',
                },
              }}
            />
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
