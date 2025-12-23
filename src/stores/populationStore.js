/**
 * @Input: resourceStore, combatStore, buildingStore
 * @Output: 人口状态、职业分配、职业效果计算
 * @Pos: 人口管理核心 Store，控制人口分配和职业效果
 * @Notice: If this file changes, update this block AND the folder's README.
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useResourceStore } from './resourceStore'
import { useCombatStore } from './combatStore'
import { useBuildingStore } from './buildingStore'

// 职业定义 (基于 GDD 3.2)
const JOB_DEFS = {
  scavenger: {
    id: 'scavenger',
    name: 'Scavenger',
    icon: '🔧',
    description: 'Produces Scrap',
    effect: 'scrap',
    baseRate: 1.5,
    buildingBonus: 'recycler',
    bonusMultiplier: 0.1
  },
  trader: {
    id: 'trader',
    name: 'Trader',
    icon: '💰',
    description: 'Produces Credits',
    effect: 'credits',
    baseRate: 0.8,
    buildingBonus: 'market',
    bonusMultiplier: 0.15
  },
  pilot: {
    id: 'pilot',
    name: 'Pilot',
    icon: '🎮',
    description: '+2 Ship ATK per pilot',
    effect: 'attack',
    baseRate: 2
  },
  engineer: {
    id: 'engineer',
    name: 'Engineer',
    icon: '⚙️',
    description: '+5% building output per engineer',
    effect: 'buildingBonus',
    baseRate: 0.05
  },
  scientist: {
    id: 'scientist',
    name: 'Scientist',
    icon: '🔬',
    description: 'Produces Science',
    effect: 'science',
    baseRate: 0.3,
    buildingBonus: 'lab',
    bonusMultiplier: 0.2
  },
  medic: {
    id: 'medic',
    name: 'Medic',
    icon: '💊',
    description: '+0.5 HP/s per medic',
    effect: 'healing',
    baseRate: 0.5
  }
}

// 人口初始配置
const BASE_MAX_POP = 10
const POP_GROWTH_RATE = 1 / 60  // 每分钟 +1

export const usePopulationStore = defineStore('population', () => {
  // === State ===
  const current = ref(5)         // 当前人口
  const max = ref(BASE_MAX_POP)  // 最大人口
  
  // 各职业分配人数
  const jobs = ref({
    scavenger: 0,
    trader: 0,
    pilot: 0,
    engineer: 0,
    scientist: 0,
    medic: 0
  })

  // 人口增长计时器
  const growthTimer = ref(0)
  const growthMultiplier = ref(1)  // 科技加成

  // === Getters ===
  
  // 已分配人口
  const assigned = computed(() => 
    Object.values(jobs.value).reduce((sum, n) => sum + n, 0)
  )
  
  // 空闲人口
  const idle = computed(() => current.value - assigned.value)
  
  // 各职业定义列表
  const jobList = computed(() => Object.values(JOB_DEFS))

  /**
   * 计算特定职业的产出效率
   */
  function getJobOutput(jobId) {
    const def = JOB_DEFS[jobId]
    if (!def) return 0
    
    const count = jobs.value[jobId] || 0
    if (count === 0) return 0
    
    let rate = def.baseRate * count
    
    // 建筑加成
    if (def.buildingBonus) {
      const buildingStore = useBuildingStore()
      const buildingLevel = buildingStore.buildings[def.buildingBonus] || 0
      rate *= (1 + buildingLevel * def.bonusMultiplier)
    }
    
    // 工程师加成 (对资源产出类生效)
    if (['scrap', 'credits', 'science'].includes(def.effect)) {
      const engineerCount = jobs.value.engineer || 0
      rate *= (1 + engineerCount * 0.05)
    }
    
    return rate
  }

  /**
   * 获取职业效果概览
   */
  function getJobEffectSummary(jobId) {
    const def = JOB_DEFS[jobId]
    const count = jobs.value[jobId] || 0
    const output = getJobOutput(jobId)

    switch (def.effect) {
      case 'scrap':
        return count > 0 ? `+${output.toFixed(1)} Scrap/s` : def.description
      case 'credits':
        return count > 0 ? `+${output.toFixed(1)} Credits/s` : def.description
      case 'science':
        return count > 0 ? `+${output.toFixed(2)} Science/s` : def.description
      case 'attack':
        return count > 0 ? `+${output.toFixed(0)} ATK` : def.description
      case 'healing':
        return count > 0 ? `+${output.toFixed(1)} HP/s` : def.description
      case 'buildingBonus':
        return count > 0 ? `+${(output * 100).toFixed(0)}% building output` : def.description
      default:
        return def.description
    }
  }

  // === Actions ===

  /**
   * 分配人口到职业
   */
  function assignJob(jobId, count = 1) {
    if (!JOB_DEFS[jobId]) return false
    if (idle.value < count) return false
    
    jobs.value[jobId] = (jobs.value[jobId] || 0) + count
    return true
  }

  /**
   * 从职业移除人口
   */
  function unassignJob(jobId, count = 1) {
    if (!JOB_DEFS[jobId]) return false
    if ((jobs.value[jobId] || 0) < count) return false
    
    jobs.value[jobId] -= count
    return true
  }

  /**
   * 设置职业人数
   */
  function setJobCount(jobId, count) {
    if (!JOB_DEFS[jobId]) return false
    
    const currentCount = jobs.value[jobId] || 0
    const diff = count - currentCount
    
    if (diff > 0) {
      // 增加分配
      if (idle.value < diff) return false
      jobs.value[jobId] = count
    } else {
      // 减少分配
      jobs.value[jobId] = Math.max(0, count)
    }
    
    return true
  }

  /**
   * 人口增长 (每 tick 调用)
   */
  function growPopulation(deltaTime) {
    if (current.value >= max.value) return
    
    growthTimer.value += deltaTime * growthMultiplier.value
    
    // 每 60 秒增加 1 人口 (可通过建筑加速)
    const growthInterval = 60 / growthMultiplier.value
    if (growthTimer.value >= 1 / POP_GROWTH_RATE / growthMultiplier.value) {
      current.value = Math.min(current.value + 1, max.value)
      growthTimer.value = 0
    }
  }

  /**
   * 应用职业效果到资源产出 (每 tick 调用)
   */
  function applyJobEffects(deltaTime) {
    const resourceStore = useResourceStore()
    const combatStore = useCombatStore()
    
    // Scavenger → Scrap
    const scrapOutput = getJobOutput('scavenger')
    if (scrapOutput > 0) {
      resourceStore.addResource('scrap', scrapOutput * deltaTime)
    }
    
    // Trader → Credits
    const creditsOutput = getJobOutput('trader')
    if (creditsOutput > 0) {
      resourceStore.addResource('credits', creditsOutput * deltaTime)
    }
    
    // Scientist → Science
    const scienceOutput = getJobOutput('scientist')
    if (scienceOutput > 0) {
      resourceStore.addResource('science', scienceOutput * deltaTime)
    }
    
    // Medic → Ship healing
    const healingOutput = getJobOutput('medic')
    if (healingOutput > 0 && !combatStore.isGameOver) {
      const ship = combatStore.ship
      if (ship.hp < ship.maxHp) {
        ship.hp = Math.min(ship.hp + healingOutput * deltaTime, ship.maxHp)
      }
    }
  }

  /**
   * 获取飞行员提供的攻击力加成
   */
  function getPilotAttackBonus() {
    return getJobOutput('pilot')
  }

  /**
   * 更新最大人口 (由 Housing 建筑提供)
   */
  function updateMaxPop() {
    const buildingStore = useBuildingStore()
    const housingCount = buildingStore.buildings.housing || 0
    max.value = BASE_MAX_POP + housingCount * 5
  }

  /**
   * 每 tick 更新 (由 gameLoopStore 调用)
   */
  function update(deltaTime) {
    updateMaxPop()
    growPopulation(deltaTime)
    applyJobEffects(deltaTime)
  }

  /**
   * 重置 (用于转生)
   */
  function reset() {
    current.value = 5
    max.value = BASE_MAX_POP
    for (const key of Object.keys(jobs.value)) {
      jobs.value[key] = 0
    }
    growthTimer.value = 0
    growthMultiplier.value = 1
  }

  return {
    // State
    current,
    max,
    jobs,
    growthMultiplier,
    // Getters
    assigned,
    idle,
    jobList,
    // Methods
    getJobOutput,
    getJobEffectSummary,
    assignJob,
    unassignJob,
    setJobCount,
    getPilotAttackBonus,
    updateMaxPop,
    update,
    reset
  }
})
