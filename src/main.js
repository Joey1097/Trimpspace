/**
 * @Input: Vue, Pinia, App.vue, 全局样式
 * @Output: Vue 应用挂载到 #app
 * @Pos: 应用程序入口点
 * @Notice: If this file changes, update this block AND the folder's README.
 */
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import './styles/main.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.mount('#app')
