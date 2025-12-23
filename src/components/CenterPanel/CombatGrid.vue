<!--
  @Input: combatStore
  @Output: 8x8 战斗网格视觉，敌人渲染，激光效果，伤害数字
  @Pos: 中央战斗区域组件，核心战斗视觉
  @Notice: If this file changes, update this block AND the folder's README.
-->
<template>
  <div class="combat-container">
    <!-- 波次信息 -->
    <div class="wave-info">
      <span class="wave-label">Wave</span>
      <span class="wave-number">{{ wave }}/10</span>
      <span class="wave-enemies">
        ({{ enemiesAlive }} enemies)
      </span>
    </div>

    <!-- 战斗网格 -->
    <div class="combat-grid" ref="gridRef">
      <!-- 8x8 网格 -->
      <div 
        v-for="i in 64" 
        :key="i" 
        class="grid-cell"
        :class="getCellClass(i - 1)"
      >
        <!-- 敌人渲染 -->
        <Enemy 
          v-if="getEnemyAt(i - 1)" 
          :enemy="getEnemyAt(i - 1)" 
        />
      </div>

      <!-- 激光效果层 -->
      <LaserEffect 
        v-for="laser in laserEffects" 
        :key="laser.id"
        :targetPos="laser.targetPos"
      />

      <!-- 伤害数字层 -->
      <div 
        v-for="dmg in damageNumbers" 
        :key="dmg.id"
        class="damage-number"
        :style="getDamageStyle(dmg)"
      >
        -{{ dmg.value }}
      </div>
    </div>

    <!-- 玩家飞船 -->
    <div class="player-ship" :class="{ 'ship-damaged': isShipDamaged }">
      <div class="ship-body"></div>
      <div class="ship-engine"></div>
    </div>

    <!-- 状态栏 -->
    <div class="ship-status">
      <div class="status-bar hp-bar">
        <span class="status-icon">❤️</span>
        <div class="bar-container">
          <div class="bar-fill" :style="{ width: shipHpPercent + '%' }"></div>
          <span class="bar-text">{{ Math.floor(ship.hp) }} / {{ Math.floor(ship.maxHp) }}</span>
        </div>
      </div>
      <div class="status-bar shield-bar">
        <span class="status-icon">🛡️</span>
        <div class="bar-container">
          <div class="bar-fill" :style="{ width: shipShieldPercent + '%' }"></div>
          <span class="bar-text">{{ Math.floor(ship.shield) }} / {{ Math.floor(ship.maxShield) }}</span>
        </div>
      </div>
    </div>

    <!-- 游戏结束提示 -->
    <div v-if="isGameOver" class="game-over-overlay">
      <div class="game-over-content">
        <h2>💀 GAME OVER</h2>
        <p>Reached Sector {{ sector }} Wave {{ wave }}</p>
        <button class="btn btn-primary" @click="restartGame">🔄 Restart</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useCombatStore } from '../../stores/combatStore'
import Enemy from './Enemy.vue'
import LaserEffect from './LaserEffect.vue'

const combatStore = useCombatStore()
const { 
  grid, 
  enemies, 
  ship, 
  sector, 
  wave, 
  isGameOver,
  laserEffects,
  damageNumbers,
  shipHpPercent,
  shipShieldPercent,
  enemiesAlive
} = storeToRefs(combatStore)

const gridRef = ref(null)
const isShipDamaged = ref(false)

// 获取格子中的敌人
function getEnemyAt(index) {
  const enemyId = grid.value[index]
  if (!enemyId) return null
  return enemies.value.find(e => e.id === enemyId)
}

// 根据格子索引返回样式类
function getCellClass(index) {
  const row = Math.floor(index / 8)
  
  // 第一行: 敌人生成线
  if (row === 0) return 'spawn-row'
  // 最后一行: 危险区
  if (row === 7) return 'danger-row'
  
  return ''
}

// 伤害数字位置
function getDamageStyle(dmg) {
  const col = dmg.position % 8
  const row = Math.floor(dmg.position / 8)
  
  return {
    left: (col * 12.5 + 6.25) + '%',
    top: (row * 12.5) + '%'
  }
}

// 重新开始游戏
function restartGame() {
  combatStore.reset()
}

// 监听飞船受伤
watch(() => ship.value.hp, (newHp, oldHp) => {
  if (newHp < oldHp) {
    isShipDamaged.value = true
    setTimeout(() => {
      isShipDamaged.value = false
    }, 200)
  }
})
</script>

<style scoped>
.combat-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-md);
  width: 100%;
  max-width: 500px;
  position: relative;
}

.wave-info {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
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

.wave-number {
  color: var(--accent-secondary);
  font-weight: 700;
  font-size: 1.125rem;
}

.wave-enemies {
  color: var(--text-muted);
  font-size: 0.75rem;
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
  position: relative;
}

.grid-cell {
  aspect-ratio: 1;
  background: var(--bg-card);
  border-radius: 2px;
  transition: background var(--transition-fast);
  display: flex;
  align-items: center;
  justify-content: center;
}

.grid-cell.spawn-row {
  background: rgba(0, 180, 255, 0.1);
  border-top: 1px solid var(--accent-secondary);
}

.grid-cell.danger-row {
  background: rgba(255, 68, 68, 0.15);
  border-bottom: 1px solid var(--accent-danger);
}

/* 伤害数字 */
.damage-number {
  position: absolute;
  color: var(--accent-danger);
  font-weight: 700;
  font-size: 0.875rem;
  text-shadow: 0 0 4px var(--accent-danger);
  pointer-events: none;
  animation: damage-float 0.5s ease-out forwards;
  z-index: 10;
}

@keyframes damage-float {
  from {
    opacity: 1;
    transform: translateY(0);
  }
  to {
    opacity: 0;
    transform: translateY(-20px);
  }
}

/* 玩家飞船 */
.player-ship {
  position: relative;
  width: 48px;
  height: 32px;
  transition: filter 0.1s;
}

.player-ship.ship-damaged {
  filter: brightness(2) saturate(0);
  animation: ship-shake 0.2s;
}

@keyframes ship-shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  75% { transform: translateX(5px); }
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

/* 游戏结束 */
.game-over-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(10, 10, 15, 0.9);
  border-radius: var(--radius-md);
  z-index: 100;
  animation: fade-in 0.3s ease;
}

.game-over-content {
  text-align: center;
}

.game-over-content h2 {
  color: var(--accent-danger);
  font-size: 2rem;
  margin-bottom: var(--space-md);
  text-shadow: 0 0 16px var(--accent-danger);
}

.game-over-content p {
  color: var(--text-secondary);
  margin-bottom: var(--space-lg);
}

@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
