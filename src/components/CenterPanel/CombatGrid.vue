<!--
  @Input: 无 (Phase 2 将接入 combatStore)
  @Output: 8x8 战斗网格视觉
  @Pos: 中央战斗区域组件，核心战斗视觉
  @Notice: If this file changes, update this block AND the folder's README.
-->
<template>
  <div class="combat-container">
    <div class="combat-grid">
      <!-- 8x8 网格 -->
      <div 
        v-for="i in 64" 
        :key="i" 
        class="grid-cell"
        :class="getCellClass(i - 1)"
      >
        <!-- Phase 2: 敌人渲染 -->
      </div>
    </div>

    <!-- 玩家飞船 -->
    <div class="player-ship">
      <div class="ship-body"></div>
      <div class="ship-engine"></div>
    </div>

    <!-- 状态栏 -->
    <div class="ship-status">
      <div class="status-bar hp-bar">
        <span class="status-icon">❤️</span>
        <div class="bar-container">
          <div class="bar-fill" style="width: 100%"></div>
          <span class="bar-text">100 / 100</span>
        </div>
      </div>
      <div class="status-bar shield-bar">
        <span class="status-icon">🛡️</span>
        <div class="bar-container">
          <div class="bar-fill" style="width: 50%"></div>
          <span class="bar-text">25 / 50</span>
        </div>
      </div>
    </div>

    <!-- Phase 2 占位提示 -->
    <div class="phase-notice">
      <span class="notice-icon">🚧</span>
      <span>Combat System - Coming in Phase 2</span>
    </div>
  </div>
</template>

<script setup>
// 根据格子索引返回样式类
function getCellClass(index) {
  const row = Math.floor(index / 8)
  
  // 第一行: 敌人生成线
  if (row === 0) return 'spawn-row'
  // 最后一行: 危险区
  if (row === 7) return 'danger-row'
  
  return ''
}
</script>

<style scoped>
.combat-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-md);
  width: 100%;
  max-width: 500px;
}

.combat-grid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 2px;
  padding: var(--space-sm);
  background: var(--bg-space);
  border: 2px solid var(--border-glow);
  border-radius: var(--radius-md);
  aspect-ratio: 1;
  width: 100%;
}

.grid-cell {
  aspect-ratio: 1;
  background: var(--bg-card);
  border-radius: 2px;
  transition: background var(--transition-fast);
}

.grid-cell:hover {
  background: var(--bg-panel);
}

.grid-cell.spawn-row {
  background: rgba(0, 180, 255, 0.1);
  border-top: 1px solid var(--accent-secondary);
}

.grid-cell.danger-row {
  background: rgba(255, 68, 68, 0.15);
  border-bottom: 1px solid var(--accent-danger);
}

/* 玩家飞船 */
.player-ship {
  position: relative;
  width: 48px;
  height: 32px;
}

.ship-body {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 24px solid transparent;
  border-right: 24px solid transparent;
  border-bottom: 32px solid var(--accent-primary);
  filter: drop-shadow(0 0 8px var(--accent-primary));
}

.ship-engine {
  position: absolute;
  bottom: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 16px;
  height: 12px;
  background: linear-gradient(to bottom, var(--accent-warning), transparent);
  animation: engine-flicker 0.1s infinite;
}

@keyframes engine-flicker {
  0%, 100% { opacity: 0.8; height: 12px; }
  50% { opacity: 1; height: 16px; }
}

/* 状态栏 */
.ship-status {
  display: flex;
  gap: var(--space-md);
  width: 100%;
  max-width: 300px;
}

.status-bar {
  flex: 1;
  display: flex;
  align-items: center;
  gap: var(--space-xs);
}

.status-icon {
  font-size: 1rem;
}

.bar-container {
  flex: 1;
  position: relative;
  height: 16px;
  background: var(--bg-space);
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.bar-fill {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  transition: width 0.3s ease;
}

.hp-bar .bar-fill {
  background: linear-gradient(90deg, #ff4444, #ff6666);
}

.shield-bar .bar-fill {
  background: linear-gradient(90deg, var(--accent-secondary), #66d4ff);
}

.bar-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 0.625rem;
  font-weight: 600;
  text-shadow: 0 0 4px var(--bg-space);
}

/* Phase 占位提示 */
.phase-notice {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  background: rgba(255, 170, 0, 0.1);
  border: 1px dashed var(--accent-warning);
  border-radius: var(--radius-sm);
  font-size: 0.75rem;
  color: var(--accent-warning);
}

.notice-icon {
  font-size: 1rem;
}
</style>
