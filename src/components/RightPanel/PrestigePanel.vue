<!--
  @Input: prestigeStore
  @Output: 转生面板 UI (Void Matter、永久升级、转生按钮)
  @Pos: RightPanel 组件，显示转生相关功能
  @Notice: If this file changes, update this block AND the folder's README.
-->
<template>
  <div class="prestige-panel">
    <!-- 转生货币 -->
    <div class="vm-display">
      <span class="vm-icon">🌀</span>
      <div class="vm-info">
        <span class="vm-label">Void Matter</span>
        <span class="vm-value">{{ voidMatter }}</span>
      </div>
    </div>

    <!-- 转生预览 -->
    <div class="prestige-preview" :class="{ 'can-prestige': canPrestige }">
      <div class="preview-header">
        <span class="preview-icon">⏫</span>
        <span class="preview-title">Prestige</span>
      </div>
      <div class="preview-gain" v-if="canPrestige">
        +{{ previewVM }} VM
      </div>
      <div class="preview-locked" v-else>
        Reach Sector 10 or die at 5+
      </div>
      <button 
        class="btn btn-prestige"
        :disabled="!canPrestige"
        @click="doPrestige"
      >
        🔄 Prestige Now
      </button>
    </div>

    <!-- 永久升级 -->
    <div class="upgrades-section">
      <h3 class="section-title">💎 Permanent Upgrades</h3>
      <div class="upgrades-list">
        <div 
          v-for="upgrade in upgradeList" 
          :key="upgrade.id"
          class="upgrade-card"
          :class="{ 
            'can-afford': canBuyUpgrade(upgrade.id),
            'maxed': isMaxed(upgrade.id)
          }"
        >
          <div class="upgrade-header">
            <span class="upgrade-icon">{{ upgrade.icon }}</span>
            <span class="upgrade-name">{{ upgrade.name }}</span>
            <span class="upgrade-level">
              Lv.{{ upgrades[upgrade.id] || 0 }}/{{ upgrade.maxLevel }}
            </span>
          </div>
          <div class="upgrade-desc">{{ upgrade.description }}</div>
          <button 
            class="btn btn-sm btn-upgrade"
            :disabled="!canBuyUpgrade(upgrade.id)"
            @click="buyUpgrade(upgrade.id)"
          >
            {{ isMaxed(upgrade.id) ? 'MAX' : getUpgradeCost(upgrade.id) + ' VM' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 统计 -->
    <div class="stats-section">
      <div class="stat-item">
        <span class="stat-label">Prestiges</span>
        <span class="stat-value">{{ totalPrestiges }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Highest Sector</span>
        <span class="stat-value">{{ highestSector }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { usePrestigeStore } from '../../stores/prestigeStore'

const prestigeStore = usePrestigeStore()
const { 
  voidMatter, 
  upgrades, 
  totalPrestiges, 
  highestSector,
  upgradeList
} = storeToRefs(prestigeStore)

const { 
  canPrestige, 
  calculateVoidMatter, 
  prestige, 
  canBuyUpgrade, 
  getUpgradeCost, 
  buyUpgrade: buyUpgradeAction
} = prestigeStore

const previewVM = computed(() => calculateVoidMatter())

function isMaxed(upgradeId) {
  const def = upgradeList.value.find(u => u.id === upgradeId)
  return (upgrades.value[upgradeId] || 0) >= def.maxLevel
}

function buyUpgrade(upgradeId) {
  buyUpgradeAction(upgradeId)
}

function doPrestige() {
  if (confirm('Are you sure you want to prestige? This will reset your current progress.')) {
    prestige()
  }
}
</script>

<style scoped>
.prestige-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

/* VM 显示 */
.vm-display {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  background: linear-gradient(135deg, rgba(138, 43, 226, 0.2), rgba(75, 0, 130, 0.2));
  border: 1px solid rgba(138, 43, 226, 0.5);
  border-radius: var(--radius-md);
}

.vm-icon {
  font-size: 1.5rem;
  animation: spin 3s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.vm-info {
  display: flex;
  flex-direction: column;
}

.vm-label {
  font-size: 0.625rem;
  color: var(--text-muted);
  text-transform: uppercase;
}

.vm-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #a855f7;
  text-shadow: 0 0 8px rgba(168, 85, 247, 0.5);
}

/* 转生预览 */
.prestige-preview {
  padding: var(--space-md);
  background: var(--bg-card);
  border: 1px solid var(--border-glow);
  border-radius: var(--radius-md);
  text-align: center;
}

.prestige-preview.can-prestige {
  border-color: #a855f7;
  box-shadow: 0 0 12px rgba(168, 85, 247, 0.3);
}

.preview-header {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: var(--space-xs);
  margin-bottom: var(--space-sm);
}

.preview-icon {
  font-size: 1.25rem;
}

.preview-title {
  font-weight: 600;
  color: var(--text-primary);
}

.preview-gain {
  font-size: 1.5rem;
  font-weight: 700;
  color: #a855f7;
  margin-bottom: var(--space-sm);
}

.preview-locked {
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-bottom: var(--space-sm);
}

.btn-prestige {
  width: 100%;
  background: linear-gradient(135deg, #a855f7, #7c3aed);
}

.btn-prestige:disabled {
  background: var(--bg-space);
  opacity: 0.5;
}

/* 升级区 */
.section-title {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: var(--space-sm);
}

.upgrades-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.upgrade-card {
  padding: var(--space-sm);
  background: var(--bg-card);
  border: 1px solid var(--border-glow);
  border-radius: var(--radius-sm);
}

.upgrade-card.can-afford {
  border-color: var(--accent-primary);
}

.upgrade-card.maxed {
  opacity: 0.6;
}

.upgrade-header {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  margin-bottom: 2px;
}

.upgrade-icon {
  font-size: 1rem;
}

.upgrade-name {
  flex: 1;
  font-size: 0.75rem;
  font-weight: 600;
}

.upgrade-level {
  font-size: 0.625rem;
  color: var(--text-muted);
}

.upgrade-desc {
  font-size: 0.625rem;
  color: var(--text-secondary);
  margin-bottom: var(--space-xs);
}

.btn-upgrade {
  width: 100%;
  font-size: 0.625rem;
}

/* 统计 */
.stats-section {
  display: flex;
  gap: var(--space-sm);
  padding: var(--space-sm);
  background: var(--bg-card);
  border-radius: var(--radius-sm);
}

.stat-item {
  flex: 1;
  text-align: center;
}

.stat-label {
  display: block;
  font-size: 0.625rem;
  color: var(--text-muted);
}

.stat-value {
  font-size: 1rem;
  font-weight: 700;
  color: var(--accent-secondary);
}
</style>
