import { useEffect, useState } from 'react';
import { getStoredTheme, setStoredTheme } from './lib/storage.js';
import { HomePage } from './pages/HomePage.js';
import { ArtifactPage } from './pages/ArtifactPage.js';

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

  const navigate = (to: string) => {
    window.history.pushState(null, '', to);
    setPathname(new URL(to, window.location.origin).pathname);
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const artifactMatch = /^\/a\/([0-9a-f-]{36})\/?$/i.exec(pathname);
  if (artifactMatch) {
    return (
      <ArtifactPage
        artifactId={artifactMatch[1]}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigateHome={() => navigate('/')}
      />
    );
  }

  return <HomePage theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />;
}
