/**
 * @Input: resourceStore
 * @Output: 建筑购买、建筑效果计算
 * @Pos: 建筑系统管理，控制建筑购买和效果应用
 * @Notice: If this file changes, update this block AND the folder's README.
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useResourceStore } from './resourceStore'

// 建筑定义 (基于 GDD 3.4)
const BUILDING_DEFS = {
  solarPanel: {
    id: 'solarPanel',
    name: 'Solar Panel',
    icon: '☀️',
    description: '+1 Energy/s',
    baseCost: { credits: 10 },
    costMultiplier: 1.15,
    effect: { energyRate: 1 },
    unlockSector: 1
  },
  housing: {
    id: 'housing',
    name: 'Housing',
    icon: '🏠',
    description: '+5 Max Population',
    baseCost: { credits: 25, scrap: 10 },
    costMultiplier: 1.18,
    effect: { maxPop: 5 },
    unlockSector: 1
  },
  recycler: {
    id: 'recycler',
    name: 'Recycler',
    icon: '♻️',
    description: 'Scavenger +10% efficiency',
    baseCost: { credits: 50, scrap: 30 },
    costMultiplier: 1.20,
    effect: { scavengerBonus: 0.1 },
    unlockSector: 2
  },
  market: {
    id: 'market',
    name: 'Market',
    icon: '🏪',
    description: 'Trader +15% efficiency',
    baseCost: { credits: 100 },
    costMultiplier: 1.15,
    effect: { traderBonus: 0.15 },
    unlockSector: 3
  },
  turret: {
    id: 'turret',
    name: 'Turret',
    icon: '🔫',
    description: '+10% Ship Attack',
    baseCost: { credits: 300, scrap: 150 },
    costMultiplier: 1.30,
    effect: { attackBonus: 0.1 },
    unlockSector: 4
  },
  storage: {
    id: 'storage',
    name: 'Storage',
    icon: '📦',
    description: '+1000 Scrap Cap',
    baseCost: { credits: 150, scrap: 80 },
    costMultiplier: 1.20,
    effect: { scrapCap: 1000 },
    unlockSector: 2
  }
}

export const useBuildingStore = defineStore('building', () => {
  // === State ===
  // 每种建筑的数量
  const buildings = ref({
    solarPanel: 0,
    housing: 0,
    recycler: 0,
    market: 0,
    turret: 0,
    storage: 0
  })

  // 当前 Sector（控制解锁）
  const currentSector = ref(1)

  // === Getters ===

  /**
   * 获取可用建筑列表
   */
  const availableBuildings = computed(() => {
    return Object.values(BUILDING_DEFS).filter(
      def => def.unlockSector <= currentSector.value
    )
  })

  /**
   * 计算建筑当前成本
   */
  function getBuildingCost(buildingId) {
    const def = BUILDING_DEFS[buildingId]
    if (!def) return null

    const owned = buildings.value[buildingId] || 0
    const costs = {}

    for (const [resource, baseCost] of Object.entries(def.baseCost)) {
      costs[resource] = Math.floor(baseCost * Math.pow(def.costMultiplier, owned))
    }

    return costs
  }

  /**
   * 获取建筑信息（带当前成本）
   */
  function getBuildingInfo(buildingId) {
    const def = BUILDING_DEFS[buildingId]
    if (!def) return null

    return {
      ...def,
      owned: buildings.value[buildingId] || 0,
      currentCost: getBuildingCost(buildingId)
    }
  }

  // === Actions ===

  /**
   * 购买建筑
   */
  function buyBuilding(buildingId) {
    const def = BUILDING_DEFS[buildingId]
    if (!def) return false

    const resourceStore = useResourceStore()
    const cost = getBuildingCost(buildingId)

    // 检查并消耗资源
    if (!resourceStore.spendResources(cost)) {
      return false
    }

    // 增加建筑数量
    buildings.value[buildingId] = (buildings.value[buildingId] || 0) + 1

    // 应用建筑效果
    applyBuildingEffect(def)

    console.log(`[Building] Bought ${def.name}, now have ${buildings.value[buildingId]}`)
    return true
  }

  /**
   * 应用单个建筑的效果
   */
  function applyBuildingEffect(def) {
    const resourceStore = useResourceStore()

    if (def.effect.energyRate) {
      resourceStore.addProductionRate('energy', def.effect.energyRate)
    }
    if (def.effect.scrapCap) {
      resourceStore.addCap('scrap', def.effect.scrapCap)
    }
    // 其他效果在对应系统中处理
  }

  /**
   * 重新计算并应用所有建筑效果（用于加载存档）
   */
  function recalculateEffects() {
    const resourceStore = useResourceStore()

    // 重置产出速率到基础值
    resourceStore.setProductionRate('energy', 1)

    // 重新应用所有建筑效果
    for (const [id, count] of Object.entries(buildings.value)) {
      const def = BUILDING_DEFS[id]
      if (!def || count === 0) continue

      for (let i = 0; i < count; i++) {
        applyBuildingEffect(def)
      }
    }
  }

  /**
   * 设置当前 Sector（解锁新建筑）
   */
  function setSector(sector) {
    currentSector.value = sector
  }

  /**
   * 重置（用于转生）
   */
  function reset() {
    for (const key of Object.keys(buildings.value)) {
      buildings.value[key] = 0
    }
    currentSector.value = 1
  }

  return {
    // State
    buildings,
    currentSector,
    // Getters
    availableBuildings,
    // Methods
    getBuildingCost,
    getBuildingInfo,
    buyBuilding,
    recalculateEffects,
    setSector,
    reset
  }
})
