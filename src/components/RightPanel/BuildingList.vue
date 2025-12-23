<!--
  @Input: buildingStore, resourceStore
  @Output: 建筑购买列表 UI
  @Pos: 右侧面板组件，建筑购买交互
  @Notice: If this file changes, update this block AND the folder's README.
-->
<template>
  <div class="building-list">
    <div 
      v-for="building in availableBuildings" 
      :key="building.id"
      class="building-card"
      :class="{ 'can-afford': canAfford(building.id), 'disabled': !canAfford(building.id) }"
      @click="buyBuilding(building.id)"
    >
      <div class="building-header">
        <span class="building-icon">{{ building.icon }}</span>
        <div class="building-info">
          <span class="building-name">{{ building.name }}</span>
          <span class="building-owned">Owned: {{ getOwned(building.id) }}</span>
        </div>
      </div>
      
      <div class="building-description">
        {{ building.description }}
      </div>
      
      <div class="building-cost">
        <span 
          v-for="(amount, resource) in getCost(building.id)" 
          :key="resource"
          class="cost-item"
          :class="{ 'insufficient': !hasEnough(resource, amount) }"
        >
          <span class="cost-icon">{{ getResourceIcon(resource) }}</span>
          <span class="cost-amount">{{ formatNumber(amount) }}</span>
        </span>
      </div>
    </div>

    <div v-if="availableBuildings.length === 0" class="no-buildings">
      <span class="notice-icon">🔒</span>
      <span>No buildings available yet</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useBuildingStore } from '../../stores/buildingStore'
import { useResourceStore } from '../../stores/resourceStore'

const buildingStore = useBuildingStore()
const resourceStore = useResourceStore()

const { availableBuildings } = storeToRefs(buildingStore)
const { resources } = storeToRefs(resourceStore)

// 资源图标映射
const RESOURCE_ICONS = {
  credits: '💰',
  scrap: '🔧',
  energy: '⚡',
  science: '🔬'
}

function getResourceIcon(resource) {
  return RESOURCE_ICONS[resource] || '?'
}

function getOwned(buildingId) {
  return buildingStore.buildings[buildingId] || 0
}

function getCost(buildingId) {
  return buildingStore.getBuildingCost(buildingId)
}

function hasEnough(resource, amount) {
  return (resources.value[resource] ?? 0) >= amount
}

function canAfford(buildingId) {
  const cost = getCost(buildingId)
  if (!cost) return false
  return resourceStore.canAfford(cost)
}

function buyBuilding(buildingId) {
  if (!canAfford(buildingId)) return
  buildingStore.buyBuilding(buildingId)
}

function formatNumber(num) {
  if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M'
  if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K'
  return Math.floor(num).toLocaleString()
}
</script>

<style scoped>
.building-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.building-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  padding: var(--space-sm);
  background: var(--bg-card);
  border: 1px solid var(--border-glow);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.building-card:hover:not(.disabled) {
  border-color: var(--accent-primary);
  box-shadow: 0 0 8px rgba(0, 255, 136, 0.2);
}

.building-card:active:not(.disabled) {
  transform: scale(0.98);
}

.building-card.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.building-card.can-afford {
  border-color: rgba(0, 255, 136, 0.3);
}

.building-header {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.building-icon {
  font-size: 1.5rem;
  width: 32px;
  text-align: center;
}

.building-info {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.building-name {
  font-weight: 600;
  color: var(--text-primary);
}

.building-owned {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.building-description {
  font-size: 0.75rem;
  color: var(--text-secondary);
  padding-left: 40px;
}

.building-cost {
  display: flex;
  gap: var(--space-sm);
  padding-left: 40px;
  margin-top: var(--space-xs);
}

.cost-item {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 2px 6px;
  background: var(--bg-panel);
  border-radius: var(--radius-sm);
  font-size: 0.75rem;
}

.cost-item.insufficient {
  color: var(--accent-danger);
}

.cost-icon {
  font-size: 0.875rem;
}

.cost-amount {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.no-buildings {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  padding: var(--space-lg);
  color: var(--text-muted);
  font-size: 0.875rem;
}

.notice-icon {
  font-size: 1.25rem;
}
</style>
