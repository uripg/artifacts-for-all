export function resolveClientSandboxOrigin(): string {
  if (typeof window === 'undefined') return 'https://sandbox.pokki.me';
  const h = window.location.hostname;
  if (h === 'localhost' || h === '127.0.0.1' || h === '[::1]') {
    return window.location.origin;
  }
  if (h.endsWith('kedalen.dev')) {
    return 'https://artifacts-sandbox.kedalen.dev';
  }
  return 'https://sandbox.pokki.me';
}
