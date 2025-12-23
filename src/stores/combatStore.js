/**
 * @Input: resourceStore (击杀奖励), populationStore (飞行员加成), soundEngine (音效)
 * @Output: 战斗状态、敌人管理、攻击逻辑、波次控制
 * @Pos: 战斗系统核心 Store，管理整个战斗流程
 * @Notice: If this file changes, update this block AND the folder's README.
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useResourceStore } from './resourceStore'
import { usePopulationStore } from './populationStore'
import { soundEngine } from '../utils/soundEngine'

// 战斗配置
const GRID_COLS = 8
const GRID_ROWS = 8
const TICKS_PER_SECOND = 10

// 敌人类型定义
const ENEMY_TYPES = {
  invader: {
    id: 'invader',
    name: 'Invader',
    icon: '👾',
    hpMultiplier: 1.0,
    moveSpeed: 1,      // 每 N 秒移动一格
    reward: { credits: 2 },
    damage: 5          // 到达底部造成的伤害
  },
  shooter: {
    id: 'shooter',
    name: 'Shooter',
    icon: '🔫',
    hpMultiplier: 0.8,
    moveSpeed: 1.2,
    reward: { credits: 3 },
    damage: 3,
    shootInterval: 3   // 每 3 秒射击一次
  },
  tank: {
    id: 'tank',
    name: 'Tank',
    icon: '🛡️',
    hpMultiplier: 2.5,
    moveSpeed: 2,      // 移动更慢
    reward: { credits: 5, scrap: 2 },
    damage: 10,
    damageReduction: 0.25
  }
}

// 飞船初始状态
const SHIP_BASE = {
  hp: 100,
  maxHp: 100,
  shield: 0,
  maxShield: 50,
  attack: 5,         // 基础攻击力
  attackSpeed: 1     // 每秒攻击次数
}

export const useCombatStore = defineStore('combat', () => {
  // === State ===
  
  // 8x8 网格，每格存储敌人 ID 或 null
  const grid = ref(Array(64).fill(null))
  
  // 敌人列表 { id, type, hp, maxHp, position, moveTimer, ... }
  const enemies = ref([])
  const nextEnemyId = ref(1)
  
  // 飞船状态
  const ship = ref({ ...SHIP_BASE })
  
  // 波次/进度
  const sector = ref(1)
  const wave = ref(1)
  const waveEnemiesSpawned = ref(0)
  const waveEnemiesTotal = ref(0)
  const isWaveComplete = ref(false)
  const isGameOver = ref(false)
  
  // 战斗计时器
  const timers = ref({
    spawn: 0,         // 生成敌人计时
    move: 0,          // 敌人移动计时
    attack: 0,        // 飞船攻击计时
    enemyShoot: 0     // 敌人射击计时
  })

  // 激光效果队列 { id, startPos, endPos, timestamp }
  const laserEffects = ref([])
  const nextLaserId = ref(1)

  // 伤害数字队列 { id, value, position, timestamp }
  const damageNumbers = ref([])
  const nextDamageId = ref(1)

  // === Getters ===
  
  const totalWave = computed(() => (sector.value - 1) * 10 + wave.value)
  
  const enemyHpMultiplier = computed(() => Math.pow(1.2, sector.value - 1))
  
  const baseEnemyHp = computed(() => 10 * enemyHpMultiplier.value)
  
  const enemiesAlive = computed(() => enemies.value.length)
  
  const shipHpPercent = computed(() => (ship.value.hp / ship.value.maxHp) * 100)
  
  const shipShieldPercent = computed(() => 
    ship.value.maxShield > 0 ? (ship.value.shield / ship.value.maxShield) * 100 : 0
  )

  // === Actions ===

  /**
   * 开始新一波
   */
  function startWave() {
    waveEnemiesSpawned.value = 0
    waveEnemiesTotal.value = 3 + wave.value  // 每波敌人数量递增
    isWaveComplete.value = false
    timers.value.spawn = 0
  }

  /**
   * 生成敌人
   */
  function spawnEnemy() {
    if (waveEnemiesSpawned.value >= waveEnemiesTotal.value) return
    
    // 随机选择空列
    const emptyCols = []
    for (let col = 0; col < GRID_COLS; col++) {
      if (grid.value[col] === null) {
        emptyCols.push(col)
      }
    }
    
    if (emptyCols.length === 0) return  // 第一行满了
    
    const col = emptyCols[Math.floor(Math.random() * emptyCols.length)]
    
    // 随机敌人类型 (基于波次解锁)
    let typeId = 'invader'
    if (wave.value >= 3 && Math.random() < 0.2) typeId = 'shooter'
    if (wave.value >= 5 && Math.random() < 0.15) typeId = 'tank'
    
    const typeDef = ENEMY_TYPES[typeId]
    const enemyHp = Math.floor(10 * typeDef.hpMultiplier * enemyHpMultiplier.value)
    
    const enemy = {
      id: nextEnemyId.value++,
      type: typeId,
      hp: enemyHp,
      maxHp: enemyHp,
      position: col,  // 格子索引 (0-63)
      moveTimer: 0,
      shootTimer: typeDef.shootInterval || 0
    }
    
    enemies.value.push(enemy)
    grid.value[col] = enemy.id
    waveEnemiesSpawned.value++
  }

  /**
   * 移动所有敌人
   */
  function moveEnemies() {
    const toRemove = []
    
    for (const enemy of enemies.value) {
      const typeDef = ENEMY_TYPES[enemy.type]
      const currentRow = Math.floor(enemy.position / GRID_COLS)
      const currentCol = enemy.position % GRID_COLS
      
      // 到达最后一行 → 攻击飞船
      if (currentRow >= GRID_ROWS - 1) {
        damageShip(typeDef.damage)
        toRemove.push(enemy.id)
        continue
      }
      
      // 尝试移动到下一行
      const nextPos = enemy.position + GRID_COLS
      if (grid.value[nextPos] === null) {
        grid.value[enemy.position] = null
        grid.value[nextPos] = enemy.id
        enemy.position = nextPos
      }
    }
    
    // 移除到达底部的敌人
    for (const id of toRemove) {
      removeEnemy(id)
    }
  }

  /**
   * 飞船攻击最近的敌人
   */
  function shipAttack() {
    if (enemies.value.length === 0) return
    
    // 找到最靠近底部的敌人
    let target = null
    let maxRow = -1
    
    for (const enemy of enemies.value) {
      const row = Math.floor(enemy.position / GRID_COLS)
      if (row > maxRow) {
        maxRow = row
        target = enemy
      }
    }
    
    if (!target) return
    
    // 计算伤害 (基础 + 飞行员加成)
    const populationStore = usePopulationStore()
    const pilotBonus = populationStore.getPilotAttackBonus()
    const typeDef = ENEMY_TYPES[target.type]
    let damage = ship.value.attack + pilotBonus
    if (typeDef.damageReduction) {
      damage = Math.floor(damage * (1 - typeDef.damageReduction))
    }
    
    // 应用伤害
    target.hp -= damage
    
    // 添加激光效果
    addLaserEffect(target.position)
    
    // 播放射击音效
    soundEngine.playLaserShoot()
    
    // 添加伤害数字
    addDamageNumber(damage, target.position)
    
    // 检查死亡
    if (target.hp <= 0) {
      killEnemy(target)
    }
  }

  /**
   * 击杀敌人
   */
  function killEnemy(enemy) {
    const typeDef = ENEMY_TYPES[enemy.type]
    const resourceStore = useResourceStore()
    
    // 给予奖励
    for (const [resource, amount] of Object.entries(typeDef.reward)) {
      resourceStore.addResource(resource, amount)
    }
    
    removeEnemy(enemy.id)
    
    // 播放爆炸音效
    soundEngine.playExplosion()
    
    // 检查波次完成
    if (enemies.value.length === 0 && waveEnemiesSpawned.value >= waveEnemiesTotal.value) {
      completeWave()
    }
  }

  /**
   * 从网格移除敌人
   */
  function removeEnemy(enemyId) {
    const enemy = enemies.value.find(e => e.id === enemyId)
    if (enemy) {
      grid.value[enemy.position] = null
    }
    enemies.value = enemies.value.filter(e => e.id !== enemyId)
  }

  /**
   * 对飞船造成伤害
   */
  function damageShip(amount) {
    // 先扣护盾
    if (ship.value.shield > 0) {
      const shieldDamage = Math.min(ship.value.shield, amount)
      ship.value.shield -= shieldDamage
      amount -= shieldDamage
    }
    
    // 再扣血量
    ship.value.hp = Math.max(0, ship.value.hp - amount)
    
    // 检查死亡
    if (ship.value.hp <= 0) {
      gameOver()
    }
  }

  /**
   * 完成当前波次
   */
  function completeWave() {
    isWaveComplete.value = true
    
    if (wave.value >= 10) {
      // 进入下一个 Sector
      sector.value++
      wave.value = 1
    } else {
      wave.value++
    }
    
    // 自动开始下一波
    setTimeout(() => {
      startWave()
    }, 1500)
  }

  /**
   * 游戏结束
   */
  function gameOver() {
    isGameOver.value = true
    console.log('[Combat] Game Over at Sector', sector.value, 'Wave', wave.value)
  }

  /**
   * 添加激光效果
   */
  function addLaserEffect(targetPos) {
    laserEffects.value.push({
      id: nextLaserId.value++,
      targetPos,
      timestamp: Date.now()
    })
    
    // 150ms 后移除
    setTimeout(() => {
      laserEffects.value = laserEffects.value.filter(
        e => Date.now() - e.timestamp < 150
      )
    }, 200)
  }

  /**
   * 添加伤害数字
   */
  function addDamageNumber(value, position) {
    damageNumbers.value.push({
      id: nextDamageId.value++,
      value,
      position,
      timestamp: Date.now()
    })
    
    // 500ms 后移除
    setTimeout(() => {
      damageNumbers.value = damageNumbers.value.filter(
        d => Date.now() - d.timestamp < 500
      )
    }, 600)
  }

  /**
   * 每 tick 更新 (由 gameLoopStore 调用)
   */
  function update(deltaTime) {
    if (isGameOver.value) return
    
    // 生成敌人 (每 0.8 秒尝试生成一个)
    timers.value.spawn += deltaTime
    if (timers.value.spawn >= 0.8 && waveEnemiesSpawned.value < waveEnemiesTotal.value) {
      spawnEnemy()
      timers.value.spawn = 0
    }
    
    // 敌人移动 (每 2 秒移动一格)
    timers.value.move += deltaTime
    if (timers.value.move >= 2) {
      moveEnemies()
      timers.value.move = 0
    }
    
    // 飞船攻击 (每秒 attackSpeed 次)
    timers.value.attack += deltaTime
    const attackInterval = 1 / ship.value.attackSpeed
    if (timers.value.attack >= attackInterval) {
      shipAttack()
      timers.value.attack = 0
    }
  }

  /**
   * 重置战斗 (用于转生或重新开始)
   */
  function reset() {
    grid.value = Array(64).fill(null)
    enemies.value = []
    ship.value = { ...SHIP_BASE }
    sector.value = 1
    wave.value = 1
    waveEnemiesSpawned.value = 0
    waveEnemiesTotal.value = 0
    isWaveComplete.value = false
    isGameOver.value = false
    timers.value = { spawn: 0, move: 0, attack: 0, enemyShoot: 0 }
    laserEffects.value = []
    damageNumbers.value = []
    
    startWave()
  }

  /**
   * 初始化战斗
   */
  function init() {
    reset()
  }

  return {
    // State
    grid,
    enemies,
    ship,
    sector,
    wave,
    isWaveComplete,
    isGameOver,
    laserEffects,
    damageNumbers,
    // Getters
    totalWave,
    enemyHpMultiplier,
    baseEnemyHp,
    enemiesAlive,
    shipHpPercent,
    shipShieldPercent,
    // Actions
    startWave,
    spawnEnemy,
    moveEnemies,
    shipAttack,
    damageShip,
    update,
    reset,
    init
  }
})
