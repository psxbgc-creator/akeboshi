import { build } from 'esbuild'; import fs from 'node:fs';
const dev = process.argv.includes('--dev'), entry = process.argv.find((a) => a.endsWith('.js') && !a.includes('build')) || 'src/main.js';
// 대화창 사진: portraits/*.png 를 480px 로 줄여 코드에 넣는다(--fonts 일 때만). 원본은 그대로 둔다
if (process.argv.includes('--fonts')) { const { execFileSync } = await import('node:child_process'); for (const f of ['faces', 'fonts']) console.log(execFileSync('python3', [`tools/${f}.py`]).toString().trim()); }
const o = await build({ entryPoints: [entry], bundle: true, minify: !dev, format: 'iife', write: false, target: 'es2022', loader: { '.bin': 'binary', '.webp': 'dataurl', '.woff2': 'dataurl', '.jpg': 'dataurl' }, legalComments: 'none', logLevel: 'warning' });
let h = fs.readFileSync('src/index.html', 'utf8').replace('/*__CODE__*/', () => o.outputFiles[0].text.replace(/<\/script/g, '<\\/script')); fs.mkdirSync('dist', { recursive: true }); fs.writeFileSync('dist/index.html', h); console.log((h.length / 1e6).toFixed(2), 'MB');
