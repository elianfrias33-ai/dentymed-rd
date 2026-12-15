import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const root = import.meta.dirname;
const servicios = Object.fromEntries(
  readdirSync(resolve(root, 'servicios'))
    .filter((f) => f.endsWith('.html'))
    .map((f) => [`servicios/${f.replace('.html', '')}`, resolve(root, 'servicios', f)]),
);

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),
        privacidad: resolve(root, 'privacidad.html'),
        ...servicios,
      },
    },
  },
});
