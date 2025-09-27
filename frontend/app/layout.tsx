import "./globals.css";
import Providers from "./AppProviders";

const themeInitializer = `(() => {
  try {
    const storageKey = 'mintaro-theme';
    const stored = localStorage.getItem(storageKey);
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    const theme = stored === 'light' || stored === 'dark' ? stored : (prefersLight ? 'light' : 'dark');
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  } catch (_) {}
})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full" data-theme="dark">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitializer }} />
      </head>
      <body className="h-full antialiased transition-colors duration-300">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}