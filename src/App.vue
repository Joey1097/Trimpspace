<!--
  @Input: GameLayout 组件, saveStore, soundEngine
  @Output: 游戏主界面
  @Pos: Vue 根组件
  @Notice: If this file changes, update this block AND the folder's README.
-->
<template>
  <div class="app" @click="initSound">
    <Header />
    <GameLayout />
    <AchievementToast />
  </div>
</template>

<script setup>
import Header from './components/Header.vue'
import GameLayout from './components/GameLayout.vue'
import AchievementToast from './components/AchievementToast.vue'
import { useGameLoopStore } from './stores/gameLoopStore'
import { useSaveStore } from './stores/saveStore'
import { soundEngine } from './utils/soundEngine'
import { onMounted, onUnmounted, ref } from 'vue'

const gameLoop = useGameLoopStore()
const saveStore = useSaveStore()
const soundInitialized = ref(false)

// 用户交互后初始化音效
function initSound() {
  if (!soundInitialized.value) {
    soundEngine.init()
    soundInitialized.value = true
  }
}

onMounted(() => {
  // 尝试加载存档
  saveStore.load()
  
  // 启动游戏循环
  gameLoop.start()
  
  // 启动自动保存
  saveStore.startAutoSave()
})

onUnmounted(() => {
  // 保存并停止
  saveStore.save()
  saveStore.stopAutoSave()
  gameLoop.stop()
})
</script>

<style scoped>
.app {
  height: 100vh;
  max-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg-space);
  overflow: hidden;
}
</style>
