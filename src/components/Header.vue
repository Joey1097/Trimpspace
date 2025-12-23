<!--
  @Input: gameLoopStore, combatStore
  @Output: 顶部导航栏 UI
  @Pos: 游戏头部组件，显示标题和控制按钮
  @Notice: If this file changes, update this block AND the folder's README.
-->
<template>
  <header class="header">
    <div class="header-left">
      <h1 class="game-title">
        <span class="title-icon">🚀</span>
        <span class="title-text">Void Invaders</span>
        <span class="title-sub">: Idle Command</span>
      </h1>
    </div>
    
    <div class="header-center">
      <div class="wave-indicator">
        <span class="wave-label">Sector</span>
        <span class="wave-value">{{ sector }}</span>
        <span class="wave-separator">-</span>
        <span class="wave-label">Wave</span>
        <span class="wave-value">{{ wave }}</span>
      </div>
    </div>
    
    <div class="header-right">
      <button class="btn btn-icon" @click="togglePause" :title="isPaused ? 'Resume' : 'Pause'">
        {{ isPaused ? '▶️' : '⏸️' }}
      </button>
      <button class="btn btn-icon" title="Settings">⚙️</button>
      <button class="btn btn-icon" title="Save">💾</button>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useGameLoopStore } from '../stores/gameLoopStore'
import { useCombatStore } from '../stores/combatStore'

const gameLoop = useGameLoopStore()
const combatStore = useCombatStore()

const { sector, wave } = storeToRefs(combatStore)
const isPaused = computed(() => gameLoop.isPaused)

function togglePause() {
  gameLoop.togglePause()
}
</script>

<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-sm) var(--space-md);
  background: var(--bg-panel);
  border-bottom: 1px solid var(--border-glow);
  flex-shrink: 0;
}

.header-left,
.header-center,
.header-right {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.header-left {
  flex: 1;
}

.header-right {
  flex: 1;
  justify-content: flex-end;
}

.game-title {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  font-size: 1.25rem;
  font-weight: 700;
  margin: 0;
}

.title-icon {
  font-size: 1.5rem;
}

.title-text {
  color: var(--accent-primary);
  text-shadow: 0 0 8px var(--accent-primary);
}

.title-sub {
  color: var(--text-secondary);
  font-weight: 400;
}

.wave-indicator {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  padding: var(--space-xs) var(--space-md);
  background: var(--bg-card);
  border: 1px solid var(--border-glow);
  border-radius: var(--radius-md);
}

.wave-label {
  color: var(--text-secondary);
  font-size: 0.75rem;
  text-transform: uppercase;
}

.wave-value {
  color: var(--accent-secondary);
  font-weight: 700;
  font-size: 1.25rem;
  min-width: 2ch;
  text-align: center;
}

.wave-separator {
  color: var(--text-muted);
}

.btn-icon {
  width: 36px;
  height: 36px;
  padding: 0;
  font-size: 1rem;
}
</style>
