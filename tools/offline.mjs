// 单文件展示版。使用 Vite 同一套入口，将所有素材内嵌，标准 dist 不受影响。
import { build } from 'vite';
import { mkdir, writeFile } from 'node:fs/promises';

const built = await build({
  build: { write: false, assetsInlineLimit: () => true, modulePreload: false, reportCompressedSize: false },
});
const { output } = Array.isArray(built) ? built[0] : built;
const html = output.find(f => f.fileName === 'index.html');
const js = output.find(f => f.type === 'chunk' && f.isEntry);
const css = output.find(f => f.fileName.endsWith('.css'));
if (!js || !css || !html || output.length !== 3) {
  throw new Error('单文件版仍有外部资源，请检查构建产物。');
}
const page = html.source
  .replace(/<script type="module"[^>]*src="[^"]+"><\/script>/, () =>
    '<script type="module">' + js.code.replace(/<\/script/gi, '<\\/script') + '</script>')
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css.source + '</style>');
if (!page.includes('<script type="module">') || !page.includes('<style>')) {
  throw new Error('未找到入口脚本或样式。');
}
await mkdir('release', { recursive: true });
await writeFile('release/岭南街坊.html', page);
console.log('release/岭南街坊.html');
