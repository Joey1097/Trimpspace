/**
 * @Input: combatStore (sector/kills), resourceStore, populationStore, buildingStore
 * @Output: 转生状态、Void Matter、永久升级效果
 * @Pos: 转生系统核心 Store，管理转生流程和永久进度
 * @Notice: If this file changes, update this block AND the folder's README.
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useResourceStore } from './resourceStore'
import { useCombatStore } from './combatStore'
import { usePopulationStore } from './populationStore'
import { useBuildingStore } from './buildingStore'

// 永久升级定义 (基于 GDD 3.6)
const PERMANENT_UPGRADES = {
  startingCredits: {
    id: 'startingCredits',
    name: 'Starting Credits',
    description: '+100 Credits at start',
    icon: '💰',
    baseCost: 10,
    costMultiplier: 1.5,
    maxLevel: 10,
    effect: { type: 'startResource', resource: 'credits', value: 100 }
  },
  startingPop: {
    id: 'startingPop',
    name: 'Starting Population',
    description: '+2 Population at start',
    icon: '👥',
    baseCost: 20,
    costMultiplier: 1.8,
    maxLevel: 5,
    effect: { type: 'startPop', value: 2 }
  },
  baseAtk: {
    id: 'baseAtk',
    name: 'Base Attack',
    description: '+5% Base Attack',
    icon: '⚔️',
    baseCost: 50,
    costMultiplier: 1.6,
    maxLevel: 20,
    effect: { type: 'atkMultiplier', value: 0.05 }
  },
  baseDef: {
    id: 'baseDef',
    name: 'Base Defense',
    description: '+5% Base HP',
    icon: '🛡️',
    baseCost: 50,
    costMultiplier: 1.6,
    maxLevel: 20,
    effect: { type: 'hpMultiplier', value: 0.05 }
  },
  resourceMultiplier: {
    id: 'resourceMultiplier',
    name: 'Resource Multiplier',
    description: '+10% All Resource Output',
    icon: '📈',
    baseCost: 100,
    costMultiplier: 2.0,
    maxLevel: 10,
    effect: { type: 'resourceMultiplier', value: 0.10 }
  },
  voidCollector: {
    id: 'voidCollector',
    name: 'Void Collector',
    description: '+10% Void Matter Gain',
    icon: '🌀',
    baseCost: 200,
    costMultiplier: 2.5,
    maxLevel: 10,
    effect: { type: 'vmMultiplier', value: 0.10 }
  }
}

export const usePrestigeStore = defineStore('prestige', () => {
  // === State ===
  
  // 转生货币
  const voidMatter = ref(0)
  const ancientChips = ref(0)
  
  // 统计
  const totalPrestiges = ref(0)
  const highestSector = ref(0)
  const totalKills = ref(0)
  
  // 永久升级等级
  const upgrades = ref({
    startingCredits: 0,
    startingPop: 0,
    baseAtk: 0,
    baseDef: 0,
    resourceMultiplier: 0,
    voidCollector: 0
  })

  // === Getters ===
  
  const upgradeList = computed(() => Object.values(PERMANENT_UPGRADES))
  
  /**
   * 计算升级花费
   */
  function getUpgradeCost(upgradeId) {
    const def = PERMANENT_UPGRADES[upgradeId]
    const level = upgrades.value[upgradeId] || 0
    return Math.floor(def.baseCost * Math.pow(def.costMultiplier, level))
  }
  
  /**
   * 检查是否可购买升级
   */
  function canBuyUpgrade(upgradeId) {
    const def = PERMANENT_UPGRADES[upgradeId]
    const level = upgrades.value[upgradeId] || 0
    if (level >= def.maxLevel) return false
    return voidMatter.value >= getUpgradeCost(upgradeId)
  }

  /**
   * 计算转生可获得的 Void Matter
   */
  function calculateVoidMatter() {
    const combatStore = useCombatStore()
    const sector = combatStore.sector
    
    // 基础公式: floor(sector^1.5)
    let vm = Math.floor(Math.pow(sector, 1.5))
    
    // 击杀加成: floor(kills/1000)
    vm += Math.floor(totalKills.value / 1000)
    
    // Void Collector 加成
    const collectorLevel = upgrades.value.voidCollector || 0
    const vmMultiplier = 1 + collectorLevel * 0.10
    vm = Math.floor(vm * vmMultiplier)
    
    return vm
  }

  /**
   * 检查是否可以转生
   */
  function canPrestige() {
    const combatStore = useCombatStore()
    // Sector 10+ 或 飞船被摧毁 (Sector 5+)
    if (combatStore.sector >= 10) return true
    if (combatStore.isGameOver && combatStore.sector >= 5) return true
    return false
  }

  // === Actions ===

  /**
   * 执行转生
   */
  function prestige() {
    if (!canPrestige()) return false
    
    const combatStore = useCombatStore()
    
    // 记录最高层
    if (combatStore.sector > highestSector.value) {
      highestSector.value = combatStore.sector
    }
    
    // 获取 Void Matter
    const vmGained = calculateVoidMatter()
    voidMatter.value += vmGained
    
    // 增加转生次数
    totalPrestiges.value++
    
    // 重置击杀计数
    totalKills.value = 0
    
    // 重置各个 store
    resetGame()
    
    console.log(`[Prestige] 获得 ${vmGained} VM, 总计 ${voidMatter.value}`)
    
    return true
  }

  /**
   * 购买永久升级
   */
  function buyUpgrade(upgradeId) {
    if (!canBuyUpgrade(upgradeId)) return false
    
    const cost = getUpgradeCost(upgradeId)
    voidMatter.value -= cost
    upgrades.value[upgradeId]++
    
    console.log(`[Prestige] 购买 ${upgradeId} Lv.${upgrades.value[upgradeId]}`)
    
    return true
  }

  /**
   * 重置游戏 (保留永久进度)
   */
  function resetGame() {
    const resourceStore = useResourceStore()
    const combatStore = useCombatStore()
    const populationStore = usePopulationStore()
    const buildingStore = useBuildingStore()
    
    // 重置各个 store
    resourceStore.reset()
    combatStore.reset()
    populationStore.reset()
    buildingStore.reset()
    
    // 应用永久升级
    applyPermanentUpgrades()
  }

  /**
   * 应用永久升级效果
   */
  function applyPermanentUpgrades() {
    const resourceStore = useResourceStore()
    const combatStore = useCombatStore()
    const populationStore = usePopulationStore()
    
    // Starting Credits
    const creditsLevel = upgrades.value.startingCredits || 0
    if (creditsLevel > 0) {
      resourceStore.addResource('credits', creditsLevel * 100)
    }
    
    // Starting Population
    const popLevel = upgrades.value.startingPop || 0
    if (popLevel > 0) {
      populationStore.current += popLevel * 2
    }
    
    // Base ATK
    const atkLevel = upgrades.value.baseAtk || 0
    if (atkLevel > 0) {
      combatStore.ship.attack = Math.floor(combatStore.ship.attack * (1 + atkLevel * 0.05))
    }
    
    // Base DEF (HP)
    const defLevel = upgrades.value.baseDef || 0
    if (defLevel > 0) {
      const hpMultiplier = 1 + defLevel * 0.05
      combatStore.ship.maxHp = Math.floor(combatStore.ship.maxHp * hpMultiplier)
      combatStore.ship.hp = combatStore.ship.maxHp
    }
  }

  /**
   * 获取资源产出倍率
   */
  function getResourceMultiplier() {
    const level = upgrades.value.resourceMultiplier || 0
    return 1 + level * 0.10
  }

  /**
   * 增加击杀计数
   */
  function addKill() {
    totalKills.value++
  }

  /**
   * 获取存档数据
   */
  function getSaveData() {
    return {
      voidMatter: voidMatter.value,
      ancientChips: ancientChips.value,
      totalPrestiges: totalPrestiges.value,
      highestSector: highestSector.value,
      totalKills: totalKills.value,
      upgrades: { ...upgrades.value }
    }
  }

  /**
   * 从存档加载
   */
  function loadSaveData(data) {
    if (!data) return
    voidMatter.value = data.voidMatter || 0
    ancientChips.value = data.ancientChips || 0
    totalPrestiges.value = data.totalPrestiges || 0
    highestSector.value = data.highestSector || 0
    totalKills.value = data.totalKills || 0
    if (data.upgrades) {
      Object.assign(upgrades.value, data.upgrades)
    }
  }

  return {
    // State
    voidMatter,
    ancientChips,
    totalPrestiges,
    highestSector,
    totalKills,
    upgrades,
    // Getters
    upgradeList,
    // Methods
    getUpgradeCost,
    canBuyUpgrade,
    calculateVoidMatter,
    canPrestige,
    prestige,
    buyUpgrade,
    resetGame,
    applyPermanentUpgrades,
    getResourceMultiplier,
    addKill,
    getSaveData,
    loadSaveData
  }
})
