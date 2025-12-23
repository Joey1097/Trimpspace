/**
 * @Input: 无外部依赖
 * @Output: 资源状态、产出速率、资源操作方法
 * @Pos: 核心资源管理 Store，所有资源相关逻辑的中心
 * @Notice: If this file changes, update this block AND the folder's README.
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 资源初始配置
const INITIAL_RESOURCES = {
  credits: 0,
  scrap: 0,
  energy: 50,
  science: 0
}

const INITIAL_CAPS = {
  credits: Infinity,
  scrap: 500,
  energy: 100,
  science: Infinity
}

export const useResourceStore = defineStore('resource', () => {
  // === State ===
  const resources = ref({ ...INITIAL_RESOURCES })
  const caps = ref({ ...INITIAL_CAPS })
  
  // 每秒产出速率（由建筑等系统修改）
  const productionRates = ref({
    credits: 0,
    scrap: 0,
    energy: 1, // 基础能量恢复
    science: 0
  })

  // === Getters ===
  const credits = computed(() => resources.value.credits)
  const scrap = computed(() => resources.value.scrap)
  const energy = computed(() => resources.value.energy)
  const science = computed(() => resources.value.science)

  const creditsRate = computed(() => productionRates.value.credits)
  const scrapRate = computed(() => productionRates.value.scrap)
  const energyRate = computed(() => productionRates.value.energy)
  const scienceRate = computed(() => productionRates.value.science)

  // === Actions ===
  
  /**
   * 添加资源（自动受上限约束）
   */
  function addResource(type, amount) {
    if (!resources.value.hasOwnProperty(type)) return false
    const cap = caps.value[type]
    resources.value[type] = Math.min(resources.value[type] + amount, cap)
    return true
  }

  /**
   * 消耗资源（检查余额）
   * @returns {boolean} 是否成功消耗
   */
  function spendResource(type, amount) {
    if (!resources.value.hasOwnProperty(type)) return false
    if (resources.value[type] < amount) return false
    resources.value[type] -= amount
    return true
  }

  /**
   * 批量消耗资源
   * @param {Object} costs - { credits: 10, scrap: 5 }
   * @returns {boolean} 是否成功消耗所有资源
   */
  function spendResources(costs) {
    // 先检查是否全部足够
    for (const [type, amount] of Object.entries(costs)) {
      if ((resources.value[type] ?? 0) < amount) {
        return false
      }
    }
    // 全部扣除
    for (const [type, amount] of Object.entries(costs)) {
      resources.value[type] -= amount
    }
    return true
  }

  /**
   * 检查是否有足够资源
   */
  function canAfford(costs) {
    for (const [type, amount] of Object.entries(costs)) {
      if ((resources.value[type] ?? 0) < amount) {
        return false
      }
    }
    return true
  }

  /**
   * 根据产出速率生产资源（每 tick 调用）
   * @param {number} deltaTime - 距离上次 tick 的秒数
   */
  function produce(deltaTime) {
    for (const [type, rate] of Object.entries(productionRates.value)) {
      if (rate !== 0) {
        addResource(type, rate * deltaTime)
      }
    }
  }

  /**
   * 设置产出速率
   */
  function setProductionRate(type, rate) {
    if (productionRates.value.hasOwnProperty(type)) {
      productionRates.value[type] = rate
    }
  }

  /**
   * 增加产出速率
   */
  function addProductionRate(type, amount) {
    if (productionRates.value.hasOwnProperty(type)) {
      productionRates.value[type] += amount
    }
  }

  /**
   * 增加资源上限
   */
  function addCap(type, amount) {
    if (caps.value.hasOwnProperty(type) && caps.value[type] !== Infinity) {
      caps.value[type] += amount
    }
  }

  /**
   * 重置（用于转生）
   */
  function reset() {
    resources.value = { ...INITIAL_RESOURCES }
    caps.value = { ...INITIAL_CAPS }
    productionRates.value = {
      credits: 0,
      scrap: 0,
      energy: 1,
      science: 0
    }
  }

  return {
    // State
    resources,
    caps,
    productionRates,
    // Getters
    credits,
    scrap,
    energy,
    science,
    creditsRate,
    scrapRate,
    energyRate,
    scienceRate,
    // Actions
    addResource,
    spendResource,
    spendResources,
    canAfford,
    produce,
    setProductionRate,
    addProductionRate,
    addCap,
    reset
  }
})
