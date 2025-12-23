import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

/**
 * @Input: Vue 插件
 * @Output: Vite 开发服务器配置
 * @Pos: 项目根目录构建配置
 * @Notice: If this file changes, update this block AND the folder's README.
 */
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    open: true
  }
})
