import react from '@astrojs/react';
import { defineConfig, fontProviders } from 'astro/config';

const google = (name: string, cssVariable: `--${string}`, weights: [number, ...number[]]) => ({
  provider: fontProviders.google(), name, cssVariable, weights,
  styles: ['normal'] as ['normal'], subsets: ['latin', 'thai'] as [string, ...string[]], fallbacks: ['sans-serif'],
});

export default defineConfig({
  site: 'https://nantapat-phu.github.io',
  base: '/dst-desk',
  trailingSlash: 'always',
  integrations: [react()],
  fonts: [
    google('Bai Jamjuree', '--font-bai', [600, 700]),
    google('IBM Plex Sans Thai', '--font-plex', [400, 500, 600, 700]),
    google('IBM Plex Sans Thai Looped', '--font-looped', [400, 500, 600]),
  ],
});
