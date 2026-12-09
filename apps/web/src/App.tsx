import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { getStoredTheme, setStoredTheme } from './lib/storage.js';
import { HomePage } from './pages/HomePage.js';
import { useSandboxKeyBridge } from './lib/keyBridge.js';
import { useAppHotkeys, useHotkey } from '@tanstack/react-hotkeys';

// Only the page being visited is downloaded; the home page stays in the entry chunk.
const ArtifactPage = lazy(() => import('./pages/ArtifactPage.js').then((m) => ({ default: m.ArtifactPage })));
const CliAuthPage = lazy(() => import('./pages/CliAuthPage.js').then((m) => ({ default: m.CliAuthPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage.js').then((m) => ({ default: m.DashboardPage })));
const SignInPage = lazy(() => import('./pages/SignInPage.js').then((m) => ({ default: m.SignInPage })));
const OAuthConsentPage = lazy(() => import('./pages/OAuthConsentPage.js').then((m) => ({ default: m.OAuthConsentPage })));
const ExplorePage = lazy(() => import('./pages/ExplorePage.js').then((m) => ({ default: m.ExplorePage })));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage.js').then((m) => ({ default: m.PrivacyPage })));

export function App() {
  return (
    <Suspense fallback={null}>
      <Routes />
    </Suspense>
  );
}

function Routes() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => getStoredTheme());
  useSandboxKeyBridge();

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

  const navigate = useCallback((to: string) => {
    window.history.pushState(null, '', to);
    setPathname(new URL(to, window.location.origin).pathname);
    window.scrollTo(0, 0);
  }, []);
  // G then H goes home, G then D to your pokkis (T-050); plain letters, so never while typing.
  const appKeys = useAppHotkeys();
  useHotkey(appKeys['go.home'], () => navigate('/'));
  useHotkey(appKeys['go.dashboard'], () => navigate('/dashboard'));

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const embed =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('embed') === '1';

  if (pathname === '/cli-auth' || pathname === '/cli-auth/') {
    return <CliAuthPage theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />;
  }

  if (pathname === '/oauth/consent' || pathname === '/oauth/consent/') {
    return <OAuthConsentPage theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />;
  }

  if (pathname === '/privacy' || pathname === '/privacy/') {
    return <PrivacyPage theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />;
  }

  if (pathname === '/explore' || pathname === '/explore/') {
    return <ExplorePage theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />;
  }

  const profileMatch = /^\/u\/@?([a-z0-9][a-z0-9_-]{2,19})\/?$/i.exec(pathname);
  if (profileMatch) {
    return <ExplorePage key={profileMatch[1]} profile={profileMatch[1]!.toLowerCase()} theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />;
  }

  if (pathname === '/sign-in' || pathname === '/sign-in/') {
    return <SignInPage theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />;
  }

  if (pathname === '/dashboard' || pathname === '/dashboard/') {
    return <DashboardPage theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />;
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
