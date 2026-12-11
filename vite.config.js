import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // 用相对路径,构建结果放到任何子目录(比如 GitHub Pages)都能跑
  server: { port: 5173, strictPort: true },
  build: {
    target: 'es2022',
    assetsInlineLimit: 0, // 模型和贴图一律作为独立文件输出,不内联进脚本
    chunkSizeWarningLimit: 1500,
  },
});
