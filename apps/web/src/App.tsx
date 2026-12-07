import { useEffect, useState } from 'react';
import { getStoredTheme, setStoredTheme } from './lib/storage.js';
import { HomePage } from './pages/HomePage.js';
import { ArtifactPage } from './pages/ArtifactPage.js';
import { CliAuthPage } from './pages/CliAuthPage.js';

export function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => getStoredTheme());

  useEffect(() => {
    setStoredTheme(theme);
  }, [theme]);

  useEffect(() => {
    const onPop = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'afa:theme') {
        setTheme(getStoredTheme());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const navigate = (to: string) => {
    window.history.pushState(null, '', to);
    setPathname(new URL(to, window.location.origin).pathname);
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const embed =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('embed') === '1';

  if (pathname === '/cli-auth' || pathname === '/cli-auth/') {
    return <CliAuthPage onNavigateHome={() => navigate('/')} />;
  }

  const pokkiMatch = /^\/[pa]\/([0-9a-f-]{36})\/?$/i.exec(pathname);
  if (pokkiMatch) {
    return (
      <ArtifactPage
        key={pokkiMatch[1]}
        artifactId={pokkiMatch[1]!}
        theme={theme}
        embed={embed}
        onToggleTheme={toggleTheme}
        onNavigateHome={() => navigate('/')}
      />
    );
  }

  return (
    <HomePage
      theme={theme}
      initialSection={pathname === '/pricing' ? 'pricing' : undefined}
      onToggleTheme={toggleTheme}
      onNavigate={navigate}
    />
  );
}
