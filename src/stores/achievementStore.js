/**
 * @Input: combatStore, prestigeStore
 * @Output: 成就状态、解锁检测、成就列表
 * @Pos: 成就系统核心 Store
 * @Notice: If this file changes, update this block AND the folder's README.
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useCombatStore } from './combatStore'
import { usePrestigeStore } from './prestigeStore'
import { soundEngine } from '../utils/soundEngine'

// 成就定义 (基于 GDD 7.1)
const ACHIEVEMENTS = {
  firstBlood: {
    id: 'firstBlood',
    name: 'First Blood',
    description: 'Defeat your first enemy',
    icon: '🗡️',
    check: (stats) => stats.totalKills >= 1
  },
  waveRider: {
    id: 'waveRider',
    name: 'Wave Rider',
    description: 'Clear Wave 10',
    icon: '🌊',
    check: (stats) => stats.highestWave >= 10
  },
  sectorPioneer: {
    id: 'sectorPioneer',
    name: 'Sector Pioneer',
    description: 'Reach Sector 5',
    icon: '🚀',
    check: (stats) => stats.highestSector >= 5
  },
  voidExplorer: {
    id: 'voidExplorer',
    name: 'Void Explorer',
    description: 'Perform your first prestige',
    icon: '🌀',
    check: (stats) => stats.totalPrestiges >= 1
  },
  survivor: {
    id: 'survivor',
    name: 'Survivor',
    description: 'Survive to Wave 5 with less than 20 HP',
    icon: '💪',
    check: () => false // 需要特殊触发
  },
  builder: {
    id: 'builder',
    name: 'Builder',
    description: 'Own 10 buildings',
    icon: '🏗️',
    check: (stats) => stats.totalBuildings >= 10
  },
  fullCrew: {
    id: 'fullCrew',
    name: 'Full Crew',
    description: 'Assign population to all 6 jobs',
    icon: '👥',
    check: (stats) => stats.jobsAssigned >= 6
  },
  centuryClub: {
    id: 'centuryClub',
    name: 'Century Club',
    description: 'Reach Sector 100',
    icon: '💯',
    check: (stats) => stats.highestSector >= 100
  }
}

export const useAchievementStore = defineStore('achievement', () => {
  // === State ===
  const unlocked = ref([])
  const pending = ref([]) // 待显示的成就通知
  
  // 统计数据 (用于检测)
  const stats = ref({
    totalKills: 0,
    highestWave: 0,
    highestSector: 0,
    totalPrestiges: 0,
    totalBuildings: 0,
    jobsAssigned: 0
  })

  // === Getters ===
  const achievementList = computed(() => 
    Object.values(ACHIEVEMENTS).map(a => ({
      ...a,
      unlocked: unlocked.value.includes(a.id)
    }))
  )

  const unlockedCount = computed(() => unlocked.value.length)
  const totalCount = computed(() => Object.keys(ACHIEVEMENTS).length)

  // === Actions ===

  /**
   * 更新统计数据并检测成就
   */
  function updateStats(newStats) {
    Object.assign(stats.value, newStats)
    checkAchievements()
  }

  /**
   * 检测所有成就
   */
  function checkAchievements() {
    for (const [id, def] of Object.entries(ACHIEVEMENTS)) {
      if (unlocked.value.includes(id)) continue
      
      try {
        if (def.check(stats.value)) {
          unlock(id)
        }
      } catch (e) {
        // 忽略检测错误
      }
    }
  }

  /**
   * 解锁成就
   */
  function unlock(achievementId) {
    if (unlocked.value.includes(achievementId)) return
    
    const def = ACHIEVEMENTS[achievementId]
    if (!def) return
    
    unlocked.value.push(achievementId)
    pending.value.push(def)
    
    // 播放音效
    soundEngine.playAchievement()
    
    console.log(`[Achievement] 解锁: ${def.name}`)
  }

  /**
   * 获取下一个待显示的成就
   */
  function popPending() {
    return pending.value.shift()
  }

  /**
   * 手动触发特殊成就
   */
  function triggerSpecial(achievementId) {
    unlock(achievementId)
  }

  /**
   * 获取存档数据
   */
  function getSaveData() {
    return {
      unlocked: [...unlocked.value],
      stats: { ...stats.value }
    }
  }

  /**
   * 从存档加载
   */
  function loadSaveData(data) {
    if (!data) return
    if (data.unlocked) {
      unlocked.value = [...data.unlocked]
    }
    if (data.stats) {
      Object.assign(stats.value, data.stats)
    }
  }

  return {
    // State
    unlocked,
    pending,
    stats,
    // Getters
    achievementList,
    unlockedCount,
    totalCount,
    // Actions
    updateStats,
    checkAchievements,
    unlock,
    popPending,
    triggerSpecial,
    getSaveData,
    loadSaveData
  }
})
