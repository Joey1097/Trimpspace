/**
 * @Input: 所有游戏 stores
 * @Output: 存档管理 (保存/加载/导入/导出)
 * @Pos: 持久化系统核心 Store
 * @Notice: If this file changes, update this block AND the folder's README.
 */
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useResourceStore } from './resourceStore'
import { useCombatStore } from './combatStore'
import { usePopulationStore } from './populationStore'
import { useBuildingStore } from './buildingStore'
import { usePrestigeStore } from './prestigeStore'

const SAVE_KEY = 'void_invaders_save'
const SAVE_VERSION = '1.0.0'
const AUTO_SAVE_INTERVAL = 60000 // 60 秒

export const useSaveStore = defineStore('save', () => {
  // === State ===
  const lastSaveTime = ref(0)
  const autoSaveEnabled = ref(true)
  const autoSaveIntervalId = ref(null)

  // === Actions ===

  /**
   * 收集所有 store 的存档数据
   */
  function collectSaveData() {
    const resourceStore = useResourceStore()
    const combatStore = useCombatStore()
    const populationStore = usePopulationStore()
    const buildingStore = useBuildingStore()
    const prestigeStore = usePrestigeStore()

    return {
      version: SAVE_VERSION,
      timestamp: Date.now(),
      
      resources: {
        credits: resourceStore.resources.credits.amount,
        scrap: resourceStore.resources.scrap.amount,
        energy: resourceStore.resources.energy.amount,
        science: resourceStore.resources.science.amount
      },
      
      population: {
        current: populationStore.current,
        max: populationStore.max,
        jobs: { ...populationStore.jobs }
      },
      
      combat: {
        sector: combatStore.sector,
        wave: combatStore.wave,
        shipHp: combatStore.ship.hp,
        shipMaxHp: combatStore.ship.maxHp,
        shipShield: combatStore.ship.shield
      },
      
      buildings: { ...buildingStore.buildings },
      
      prestige: prestigeStore.getSaveData()
    }
  }

  /**
   * 保存游戏到 LocalStorage
   */
  function save() {
    try {
      const data = collectSaveData()
      localStorage.setItem(SAVE_KEY, JSON.stringify(data))
      lastSaveTime.value = Date.now()
      console.log('[Save] 游戏已保存')
      return true
    } catch (error) {
      console.error('[Save] 保存失败:', error)
      return false
    }
  }

  /**
   * 从 LocalStorage 加载游戏
   */
  function load() {
    try {
      const json = localStorage.getItem(SAVE_KEY)
      if (!json) {
        console.log('[Save] 没有找到存档')
        return false
      }
      
      const data = JSON.parse(json)
      
      // 版本检查 (预留)
      if (data.version !== SAVE_VERSION) {
        console.warn('[Save] 存档版本不匹配，尝试迁移...')
      }
      
      applyLoadData(data)
      lastSaveTime.value = data.timestamp || Date.now()
      
      console.log('[Save] 游戏已加载')
      return true
    } catch (error) {
      console.error('[Save] 加载失败:', error)
      return false
    }
  }

  /**
   * 应用加载的数据到各个 store
   */
  function applyLoadData(data) {
    const resourceStore = useResourceStore()
    const combatStore = useCombatStore()
    const populationStore = usePopulationStore()
    const buildingStore = useBuildingStore()
    const prestigeStore = usePrestigeStore()

    // 资源
    if (data.resources) {
      resourceStore.resources.credits.amount = data.resources.credits || 0
      resourceStore.resources.scrap.amount = data.resources.scrap || 0
      resourceStore.resources.energy.amount = data.resources.energy || 0
      resourceStore.resources.science.amount = data.resources.science || 0
    }

    // 人口
    if (data.population) {
      populationStore.current = data.population.current || 5
      populationStore.max = data.population.max || 10
      if (data.population.jobs) {
        Object.assign(populationStore.jobs, data.population.jobs)
      }
    }

    // 战斗
    if (data.combat) {
      combatStore.sector = data.combat.sector || 1
      combatStore.wave = data.combat.wave || 1
      combatStore.ship.hp = data.combat.shipHp || 100
      combatStore.ship.maxHp = data.combat.shipMaxHp || 100
      combatStore.ship.shield = data.combat.shipShield || 0
    }

    // 建筑
    if (data.buildings) {
      Object.assign(buildingStore.buildings, data.buildings)
    }

    // 转生
    if (data.prestige) {
      prestigeStore.loadSaveData(data.prestige)
    }
  }

  /**
   * 导出存档为字符串
   */
  function exportSave() {
    const data = collectSaveData()
    return btoa(JSON.stringify(data))
  }

  /**
   * 从字符串导入存档
   */
  function importSave(encoded) {
    try {
      const json = atob(encoded)
      const data = JSON.parse(json)
      applyLoadData(data)
      save() // 保存导入的数据
      console.log('[Save] 存档已导入')
      return true
    } catch (error) {
      console.error('[Save] 导入失败:', error)
      return false
    }
  }

  /**
   * 删除存档 (硬重置)
   */
  function deleteSave() {
    localStorage.removeItem(SAVE_KEY)
    console.log('[Save] 存档已删除')
  }

  /**
   * 启动自动保存
   */
  function startAutoSave() {
    if (autoSaveIntervalId.value) return
    
    autoSaveIntervalId.value = setInterval(() => {
      if (autoSaveEnabled.value) {
        save()
      }
    }, AUTO_SAVE_INTERVAL)
    
    console.log('[Save] 自动保存已启动 (每60秒)')
  }

  /**
   * 停止自动保存
   */
  function stopAutoSave() {
    if (autoSaveIntervalId.value) {
      clearInterval(autoSaveIntervalId.value)
      autoSaveIntervalId.value = null
    }
  }

  /**
   * 检查是否有存档
   */
  function hasSave() {
    return localStorage.getItem(SAVE_KEY) !== null
  }

  return {
    // State
    lastSaveTime,
    autoSaveEnabled,
    // Actions
    save,
    load,
    exportSave,
    importSave,
    deleteSave,
    startAutoSave,
    stopAutoSave,
    hasSave
  }
})
