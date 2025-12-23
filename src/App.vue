<!--
  @Input: GameLayout 组件
  @Output: 游戏主界面
  @Pos: Vue 根组件
  @Notice: If this file changes, update this block AND the folder's README.
-->
<template>
  <div class="app">
    <Header />
    <GameLayout />
  </div>
</template>

<script setup>
import Header from './components/Header.vue'
import GameLayout from './components/GameLayout.vue'
import { useGameLoopStore } from './stores/gameLoopStore'
import { onMounted, onUnmounted } from 'vue'

const gameLoop = useGameLoopStore()

onMounted(() => {
  gameLoop.start()
})

onUnmounted(() => {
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
