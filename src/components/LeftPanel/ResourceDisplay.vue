<!--
  @Input: resourceStore
  @Output: 资源数量与产出速率显示
  @Pos: 左侧面板组件，展示当前资源状态
  @Notice: If this file changes, update this block AND the folder's README.
-->
<template>
  <div class="resource-display">
    <!-- Credits -->
    <div class="resource-row">
      <span class="resource-icon" style="color: var(--color-credits)">💰</span>
      <span class="resource-name">Credits</span>
      <span class="resource-value number">{{ formatNumber(resources.credits) }}</span>
      <span class="resource-rate" :class="rateClass(creditsRate)">
        {{ formatRate(creditsRate) }}
      </span>
    </div>

    <!-- Scrap -->
    <div class="resource-row">
      <span class="resource-icon" style="color: var(--color-scrap)">🔧</span>
      <span class="resource-name">Scrap</span>
      <span class="resource-value number">
        {{ formatNumber(resources.scrap) }}
        <span class="resource-cap">/ {{ formatNumber(caps.scrap) }}</span>
      </span>
      <span class="resource-rate" :class="rateClass(scrapRate)">
        {{ formatRate(scrapRate) }}
      </span>
    </div>

    <!-- Energy -->
    <div class="resource-row">
      <span class="resource-icon" style="color: var(--color-energy)">⚡</span>
      <span class="resource-name">Energy</span>
      <div class="resource-bar-container">
        <div 
          class="resource-bar" 
          :style="{ width: energyPercent + '%' }"
        ></div>
        <span class="resource-bar-text">
          {{ formatNumber(resources.energy) }} / {{ caps.energy }}
        </span>
      </div>
      <span class="resource-rate" :class="rateClass(energyRate)">
        {{ formatRate(energyRate) }}
      </span>
    </div>

    <!-- Science -->
    <div class="resource-row">
      <span class="resource-icon" style="color: var(--color-science)">🔬</span>
      <span class="resource-name">Science</span>
      <span class="resource-value number">{{ formatNumber(resources.science) }}</span>
      <span class="resource-rate" :class="rateClass(scienceRate)">
        {{ formatRate(scienceRate) }}
      </span>
    </div>

    <!-- 手动获取按钮 (临时测试) -->
    <div class="manual-actions">
      <button class="btn btn-primary" @click="clickForCredits">
        💰 Click for Credits (+1)
      </button>
      <button class="btn" @click="clickForScrap">
        🔧 Scavenge (+1)
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useResourceStore } from '../../stores/resourceStore'

const resourceStore = useResourceStore()
const { resources, caps, creditsRate, scrapRate, energyRate, scienceRate } = storeToRefs(resourceStore)

// 计算能量百分比
const energyPercent = computed(() => {
  return Math.min(100, (resources.value.energy / caps.value.energy) * 100)
})

// 格式化数字
function formatNumber(num) {
  if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B'
  if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M'
  if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K'
  return Math.floor(num).toLocaleString()
}

// 格式化速率
function formatRate(rate) {
  if (rate === 0) return ''
  const sign = rate > 0 ? '+' : ''
  return `(${sign}${rate.toFixed(1)}/s)`
}

// 速率样式
function rateClass(rate) {
  if (rate > 0) return 'positive'
  if (rate < 0) return 'negative'
  return ''
}

// 临时：点击获取资源
function clickForCredits() {
  resourceStore.addResource('credits', 1)
}

function clickForScrap() {
  resourceStore.addResource('scrap', 1)
}
</script>

<style scoped>
.resource-display {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.resource-row {
  display: grid;
  grid-template-columns: auto 1fr auto auto;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm);
  background: var(--bg-card);
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-glow);
}

.resource-icon {
  font-size: 1.25rem;
}

.resource-name {
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.resource-value {
  font-weight: 600;
  text-align: right;
  min-width: 80px;
}

.resource-cap {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.resource-rate {
  font-size: 0.75rem;
  min-width: 70px;
  text-align: right;
}

.resource-rate.positive {
  color: var(--accent-primary);
}

.resource-rate.negative {
  color: var(--accent-danger);
}

/* Energy bar */
.resource-bar-container {
  position: relative;
  height: 20px;
  background: var(--bg-space);
  border-radius: var(--radius-sm);
  overflow: hidden;
  min-width: 100px;
}

.resource-bar {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background: linear-gradient(90deg, var(--color-energy), rgba(0, 229, 255, 0.6));
  transition: width 0.2s ease;
}

.resource-bar-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 0.75rem;
  font-weight: 600;
  text-shadow: 0 0 4px var(--bg-space);
}

/* Manual actions */
.manual-actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  margin-top: var(--space-md);
  padding-top: var(--space-md);
  border-top: 1px solid var(--border-glow);
}
</style>
