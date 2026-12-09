import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { publicadas } from '@/config/calculadoras';

describe('imágenes Open Graph', () => {
  it('cada calculadora publicada tiene su imagen (ejecuta «npm run og» al publicar una nueva)', () => {
    for (const c of publicadas()) expect(existsSync(`public/og/${c.slug}.png`), c.slug).toBe(true);
  });
});
