import { describe, expect, it } from 'vitest';
import { scrubUrls } from '../observability.js';

describe('scrubUrls', () => {
  it('filters edit secrets in fragments and OAuth values in queries', () => {
    expect(scrubUrls('https://pokki.me/p/abc#edit=s3cr3t')).toBe('https://pokki.me/p/abc#edit=[Filtered]');
    expect(scrubUrls('{"url":"/p/abc?embed=1#edit=s3cr3t"}')).toBe('{"url":"/p/abc?embed=1#edit=[Filtered]"}');
    expect(scrubUrls('/cb?code=xyz&state=st&x=1')).toBe('/cb?code=[Filtered]&state=[Filtered]&x=1');
    expect(scrubUrls('/oauth/consent?client_id=c&sig=abc')).toBe('/oauth/consent?client_id=c&sig=[Filtered]');
  });
});
