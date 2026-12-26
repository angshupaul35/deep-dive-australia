import { build } from 'esbuild'
import fs from 'node:fs'
fs.mkdirSync('dist/server', { recursive: true })
fs.cpSync('public', 'dist/client', { recursive: true })
for (const n of fs.readdirSync('dist/client'))
  if (/^(Scene|Viewer|chunk)-[A-Z0-9]{8}\.js$/.test(n))
    fs.unlinkSync('dist/client/' + n)
await build({
  entryPoints: ['src/main.tsx'],
  outdir: 'dist/client',
  format: 'esm',
  external: ['/*.woff2', '/*.webp'],
  splitting: true,
  minify: true,
  bundle: true,
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
})
await build({
  entryPoints: ['src/worker.js'],
  outfile: 'dist/server/index.js',
  format: 'esm',
  minify: true,
  bundle: true,
  platform: 'browser',
  target: 'es2022',
})
if (fs.existsSync('.openai/hosting.json')) fs.cpSync('.openai/hosting.json', 'dist/.openai/hosting.json')
