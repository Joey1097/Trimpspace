/**
 * @Input: resourceStore, combatStore, populationStore
 * @Output: 游戏主循环控制、tick 事件
 * @Pos: 游戏心跳管理，协调各系统更新
 * @Notice: If this file changes, update this block AND the folder's README.
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useResourceStore } from './resourceStore'
import { useCombatStore } from './combatStore'
import { usePopulationStore } from './populationStore'

// 游戏配置
const TICKS_PER_SECOND = 10
const TICK_INTERVAL_MS = 1000 / TICKS_PER_SECOND // 100ms

export const useGameLoopStore = defineStore('gameLoop', () => {
  // === State ===
  const lastTick = ref(Date.now())
  const isPaused = ref(false)
  const tickCount = ref(0)
  const intervalId = ref(null)

  // === Getters ===
  const isRunning = computed(() => intervalId.value !== null)

  // === Actions ===

  /**
   * 单次 tick 更新
   */
  function tick() {
    if (isPaused.value) return

    const now = Date.now()
    const deltaTime = (now - lastTick.value) / 1000 // 转换为秒
    lastTick.value = now
    tickCount.value++

    // 获取其他 stores
    const resourceStore = useResourceStore()
    const combatStore = useCombatStore()
    const populationStore = usePopulationStore()

    // 1. 资源生产 (建筑产出)
    resourceStore.produce(deltaTime)

    // 2. 人口系统 (职业产出 + 人口增长)
    populationStore.update(deltaTime)

    // 3. 战斗更新
    combatStore.update(deltaTime)
  }

  /**
   * 启动游戏循环
   */
  function start() {
    if (intervalId.value) return // 已在运行

    // 初始化战斗系统
    const combatStore = useCombatStore()
    combatStore.init()

    lastTick.value = Date.now()
    intervalId.value = setInterval(tick, TICK_INTERVAL_MS)
    console.log('[GameLoop] Started at', TICKS_PER_SECOND, 'ticks/s')
  }

  /**
   * 停止游戏循环
   */
  function stop() {
    if (intervalId.value) {
      clearInterval(intervalId.value)
      intervalId.value = null
      console.log('[GameLoop] Stopped')
    }
  }

  /**
   * 暂停/恢复
   */
  function togglePause() {
    isPaused.value = !isPaused.value
    if (!isPaused.value) {
      // 恢复时重置 lastTick 避免时间跳跃
      lastTick.value = Date.now()
    }
  }

  /**
   * 设置暂停状态
   */
  function setPaused(paused) {
    if (isPaused.value !== paused) {
      isPaused.value = paused
      if (!paused) {
        lastTick.value = Date.now()
      }
    }
  }

  return {
    // State
    lastTick,
    isPaused,
    tickCount,
    // Getters
    isRunning,
    // Actions
    tick,
    start,
    stop,
    togglePause,
    setPaused
  }
})
