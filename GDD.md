# 游戏设计文档 (GDD) - Void Invaders: Idle Command

**项目名称：** Void Invaders: Idle Command (虚空入侵者：放置指挥官)  
**技术栈：** Vue 3 (Composition API) + Pinia + Vanilla CSS  
**平台：** Web (PC/Mobile 响应式)  
**部署模式：** 纯本地静态文件，无后端依赖  
**资源策略：** **No Asset 原则** - 所有视觉与音效均通过程序生成，零外部素材文件  
**核心体验：** 结合《Trimps》的资源/人口管理深度与《Space Invaders》的复古战斗视觉。  
**目标受众：** 喜欢放置/挂机类游戏，追求成长与策略深度的核心玩家。

---

## 1. 设计理念 (Design Philosophy)

### 1.1 核心体验循环
```
资源采集 → 战斗投资 → 推进进度 → 解锁能力 → (循环)
           ↓
        转生重置 → 永久加成 → 更快循环
```

### 1.2 十分钟法则
- **前10分钟**: 玩家应体验到完整的核心循环一次。
- **第一次转生**: 应在30-60分钟内达成，让玩家理解"重置换取强化"的核心机制。
- **长期目标可见**: 玩家始终知道"下一步该做什么"。

### 1.3 核心设计支柱
1. **有意义的选择**: 人口分配不是"全部投入一个地方"，而是平衡多个收益源。
2. **可预见的进度**: 玩家能估算"多久能买下这个升级"。
3. **积极的反馈**: 每个行动都有视觉和数字反馈。
4. **尊重时间**: 无论在线还是离线，进度都应有意义。

---

## 2. 技术架构与代码组织 (Technical Architecture)

### 2.1 核心组件结构 (Component Tree)
游戏界面将被拆分为独立的 Vue 组件，便于维护：

```text
App.vue (主布局容器)
├── Header.vue (顶部：全局状态概览，设置，存档按钮)
│   ├── ResourceBar.vue (关键资源快速预览)
│   ├── SettingsModal.vue (设置弹窗)
│   └── SaveSlotManager.vue (存档槽管理)
├── GameLayout.vue (三栏布局网格)
│   ├── LeftPanel (后勤系统)
│   │   ├── ResourceDisplay.vue (资源数字展示 + 产出速率)
│   │   ├── JobManager.vue (人口分配控制面板)
│   │   └── PopulationBar.vue (人口使用情况可视化)
│   ├── CenterPanel (战斗区域)
│   │   ├── CombatGrid.vue (8x8 战斗网格，核心视觉)
│   │   ├── WaveIndicator.vue (当前波次/Sector显示)
│   │   ├── ShipStatus.vue (飞船血量/护盾/能量条)
│   │   ├── DamageNumbers.vue (飘浮伤害数字)
│   │   └── CombatLog.vue (滚动文字日志)
│   └── RightPanel (工程系统)
│       ├── TabNavigation.vue (切换 建筑/科技/转生)
│       ├── BuildingList.vue (建筑购买)
│       ├── UpgradeTree.vue (科技树/升级)
│       └── PrestigePanel.vue (转生界面)
└── TutorialOverlay.vue (新手引导层)
```

### 2.2 状态管理 (Pinia Stores)

#### 核心 Stores
| Store 名称 | 职责 | 关键 State | 关键 Actions |
|-----------|-----|-----------|-------------|
| `useResourceStore` | 资源与人口管理 | `resources`, `jobs`, `maxPop` | `addResource()`, `spendResource()`, `assignJob()` |
| `useGameLoopStore` | 游戏心跳与离线计算 | `lastTick`, `isPaused` | `tick()`, `calculateOffline()` |
| `useCombatStore` | 战斗系统 | `grid`, `enemies`, `ship`, `wave` | `spawnEnemy()`, `attack()`, `moveEnemies()` |
| `useUpgradeStore` | 建筑与升级 | `buildings`, `upgrades` | `buyBuilding()`, `unlockUpgrade()` |
| `usePrestigeStore` | 转生与永久进度 | `voidMatter`, `permanentUpgrades` | `prestige()`, `buyPermanentUpgrade()` |
| `useSettingsStore` | 玩家偏好 | `volume`, `autoSave`, `speedMultiplier` | `updateSetting()` |
| `useSaveStore` | 存档管理 | `saves`, `currentSlot` | `save()`, `load()`, `export()`, `import()` |

#### Store 交互示意
```mermaid
graph TD
    GameLoop[useGameLoopStore] -->|tick| Resource[useResourceStore]
    GameLoop -->|tick| Combat[useCombatStore]
    Combat -->|击杀奖励| Resource
    Resource -->|购买| Upgrade[useUpgradeStore]
    Upgrade -->|增益| Combat
    Upgrade -->|增益| Resource
    Combat -->|转生条件| Prestige[usePrestigeStore]
    Prestige -->|永久加成| Upgrade
    Save[useSaveStore] -->|序列化| Resource
    Save -->|序列化| Combat
    Save -->|序列化| Upgrade
    Save -->|序列化| Prestige
```

### 2.3 游戏循环 (The Loop)

#### 时间系统
```javascript
// 核心更新频率
const TICKS_PER_SECOND = 10;
const TICK_INTERVAL_MS = 1000 / TICKS_PER_SECOND; // 100ms

// 每个 Tick 执行
function tick(deltaTime) {
    // 1. 资源生产 (受 deltaTime 影响)
    resourceStore.produce(deltaTime);
    
    // 2. 战斗更新 (固定 tick 速率)
    if (tickCount % TICKS_PER_ATTACK === 0) {
        combatStore.performAttack();
    }
    
    // 3. 敌人行为
    if (tickCount % TICKS_PER_ENEMY_MOVE === 0) {
        combatStore.moveEnemies();
    }
    
    // 4. 检查事件触发
    checkMilestones();
    checkPrestigeConditions();
}
```

#### 离线进度计算
- **离线时长限制**: 最多计算 8 小时离线进度
- **离线效率**: 资源产出 × 50% (惩罚因子，鼓励在线)
- **战斗简化**: 离线期间使用简化战斗模拟 (DPS vs EHP)

---

## 3. 核心玩法机制 (Mechanics)

### 3.1 资源系统 (Resource System)

#### 基础资源
| 资源 | 获取方式 | 主要用途 | 上限 |
|-----|---------|---------|-----|
| **Credits** (信用点) | 击杀敌人、Trader 工作 | 购买建筑、基础升级 | 无 |
| **Scrap** (废料) | 击杀敌人、Scavenger 工作 | 建筑建造材料 | 基于 Storage 建筑 |
| **Energy** (能量) | 随时间恢复 (Solar Panel) | 高级升级、主动技能 | 100 + 建筑加成 |
| **Science** (科技点) | Scientist 工作 | 解锁科技树节点 | 无 |

#### 转生货币
| 资源 | 获取方式 | 用途 |
|-----|---------|-----|
| **Void Matter** (虚空物质) | 转生时根据 Sector 层级获得 | 购买永久升级 |
| **Ancient Chips** (远古芯片) | 成就解锁、特殊事件 | 购买独特能力 |

### 3.2 人口系统 (Population System)

#### 职业与功能
| 职业 | 功能 | 效率公式 (每人每秒) |
|-----|-----|-------------------|
| **Scavenger** (拾荒者) | 产出 Scrap | `1.5 × (1 + recyclingLevel × 0.1)` |
| **Trader** (交易员) | 产出 Credits | `0.8 × (1 + marketLevel × 0.15)` |
| **Pilot** (飞行员) | 增加飞船攻击力 | `+2 ATK per pilot` |
| **Engineer** (工程师) | 提高建筑效率 | `+5% building output per engineer` |
| **Scientist** (科学家) | 产出 Science | `0.3 × (1 + labLevel × 0.2)` |
| **Medic** (医疗兵) | 飞船被动回血 | `0.5 HP/s per medic` |

#### 人口增长机制
```
maxPop = base(10) + Housing × 5 + Dormitory × 20 + ...
当前人口会缓慢自然增长至 maxPop (每分钟 +1，可通过建筑加速)
```

### 3.3 战斗系统 (Combat System)

#### 战场布局
```
+---+---+---+---+---+---+---+---+
| 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |  ← Row 0 (敌人生成线)
+---+---+---+---+---+---+---+---+
| 8 | 9 |10 |11 |12 |13 |14 |15 |  ← Row 1
+---+---+---+---+---+---+---+---+
|   |   |   |   |   |   |   |   |  ← Row 2-6
+---+---+---+---+---+---+---+---+
|56 |57 |58 |59 |60 |61 |62 |63 |  ← Row 7 (危险区: 敌人到达此行 = 飞船受伤)
+---+---+---+---+---+---+---+---+
        [======SHIP======]         ← 飞船 (不占格子)
```

#### 敌人类型
| 类型 | 符号 | HP倍率 | 移动 | 奖励 | 特殊能力 |
|-----|-----|-------|-----|-----|---------|
| **Invader** (入侵者) | 👾 | 1.0x | 下移 | 基础 | 无 |
| **Shooter** (射手) | 🔫 | 0.8x | 下移 | +20% | 每3秒对飞船造成伤害 |
| **Tank** (坦克) | 🛡️ | 2.5x | 下移(慢) | +50% | 减少25%受到伤害 |
| **Bomber** (轰炸机) | 💣 | 1.2x | 水平+下移 | +30% | 到达底部时AOE伤害 |
| **Healer** (治疗者) | ➕ | 0.6x | 下移 | 无 | 每秒治疗相邻敌人 |
| **Elite** (精英) | ⭐ | 3.0x | 下移 | +100% | 随机2个特殊能力 |
| **Boss** (首领) | 👑 | 10.0x | 固定 | 大量 | 多阶段，独特技能 |

#### 飞船武器系统
| 武器槽 | 默认武器 | 攻击模式 | 升级效果 |
|-------|---------|---------|---------|
| **主武器** | Laser (激光) | 单体最近目标 | +伤害, +攻速 |
| **副武器** | Spread (散弹) | 锥形多目标 | +弹片, +范围 |
| **特殊武器** | Missile (导弹) | 追踪最高HP | +爆炸范围, +伤害 |

#### 波次系统
```
Sector 1: Wave 1-10, 敌人 HP 基础
Sector 2: Wave 11-20, 敌人 HP × 1.2
...
Sector N: Wave (N-1)*10+1 到 N*10, 敌人 HP × 1.2^(N-1)

每 10 波 (Sector 结束): Boss 战
每 5 Sector: 环境效果变化 (如: 陨石雨, 能量干扰)
```

### 3.4 建筑系统 (Building System)

#### 建筑列表
| 建筑 | 成本基础 | 成本倍率 | 效果 | 解锁条件 |
|-----|---------|---------|-----|---------|
| **Solar Panel** | 10 Credits | 1.15 | +1 Energy/s | 初始 |
| **Housing** | 25 Credits, 10 Scrap | 1.18 | +5 maxPop | 初始 |
| **Recycler** | 50 Credits, 30 Scrap | 1.20 | Scavenger 效率 +10% | Sector 2 |
| **Market** | 100 Credits | 1.15 | Trader 效率 +15% | Sector 3 |
| **Lab** | 200 Credits, 100 Scrap | 1.25 | Scientist 效率 +20% | Sector 5 |
| **Turret** | 300 Credits, 150 Scrap | 1.30 | +10% 飞船攻击力 | Sector 4 |
| **Shield Generator** | 500 Credits, 200 Scrap | 1.35 | +20 飞船最大护盾 | Sector 6 |
| **Storage** | 150 Credits, 80 Scrap | 1.20 | +1000 Scrap 上限 | Sector 2 |
| **Barracks** | 400 Credits, 200 Scrap | 1.25 | 人口增长速度 +50% | Sector 5 |
| **Armory** | 600 Credits, 300 Scrap | 1.35 | 解锁武器升级槽 | Sector 8 |

### 3.5 科技树 (Tech Tree)

#### 三大分支
```
                    [Origin]
                       |
        +--------------+--------------+
        |              |              |
    [Attack]       [Defense]     [Efficiency]
        |              |              |
   +----|----+    +----|----+    +----|----+
   |    |    |    |    |    |    |    |    |
  T1   T2   T3   D1   D2   D3   E1   E2   E3
```

##### 攻击分支 (Attack Branch)
| 节点 | 科技点需求 | 效果 | 前置 |
|-----|---------|-----|-----|
| A1: Overcharge | 50 | 主武器伤害 +25% | Origin |
| A2: Rapid Fire | 100 | 攻击速度 +15% | A1 |
| A3: Critical Eye | 200 | 暴击率 +10% | A2 |
| A4: Piercing Shot | 400 | 攻击穿透1个目标 | A3 |
| A5: Annihilator | 800 | 全属性攻击 +50% | A4 |

##### 防御分支 (Defense Branch)
| 节点 | 科技点需求 | 效果 | 前置 |
|-----|---------|-----|-----|
| D1: Hull Plating | 50 | 飞船最大HP +20% | Origin |
| D2: Energy Shield | 100 | 自动护盾回复 +1/s | D1 |
| D3: Damage Control | 200 | 受伤时减免10%伤害 | D2 |
| D4: Fortress | 400 | 敌人移动速度 -20% | D3 |
| D5: Immortal Core | 800 | 死亡时自动复活 (每转生1次) | D4 |

##### 效率分支 (Efficiency Branch)
| 节点 | 科技点需求 | 效果 | 前置 |
|-----|---------|-----|-----|
| E1: Recycling | 50 | Scrap 产出 +20% | Origin |
| E2: Trade Routes | 100 | Credits 产出 +20% | E1 |
| E3: Population Boom | 200 | 人口增长 +50% | E2 |
| E4: Automation | 400 | 建筑效率 +30% | E3 |
| E5: Void Efficiency | 800 | 转生获得 Void Matter +25% | E4 |

### 3.6 转生系统 (Prestige System)

#### 转生条件
- 达到 Sector 10+ **或**
- 飞船被摧毁 (Sector 5+ 才能转生)

#### 转生收益
```javascript
function calculateVoidMatter(sector, kills, time) {
    const baseVM = Math.floor(Math.pow(sector, 1.5));
    const killBonus = Math.floor(kills / 1000);
    const timeBonus = sector >= 20 ? 5 : 0; // 速通奖励
    return baseVM + killBonus + timeBonus;
}
```

| Sector | 基础 Void Matter | 首次通关奖励 |
|--------|-----------------|-------------|
| 10 | 31 | +50 (首次) |
| 20 | 89 | +100 (首次) |
| 50 | 353 | +500 (首次) |
| 100 | 1000 | +2000 (首次) |

#### 永久升级商店
| 升级 | 花费 | 效果 | 最大等级 |
|-----|-----|------|---------|
| Starting Credits | 10 VM | 开局 +100 Credits | 10 |
| Starting Pop | 20 VM | 开局 +2 人口 | 5 |
| Base ATK | 50 VM | 基础攻击力 +5% | 20 |
| Base DEF | 50 VM | 基础防御力 +5% | 20 |
| Resource Multiplier | 100 VM | 所有资源产出 +10% | 10 |
| Void Collector | 200 VM | Void Matter 获取 +10% | 10 |
| Skip Sectors | 500 VM | 开局跳过 1 Sector | 5 |
| Unlock Weapon Slot | 1000 VM | 额外武器槽位 | 2 |

---

## 4. 数值设计 (Game Balance)

### 4.1 经济系统平衡

#### 成本增长公式
```
建筑成本: Cost_n = Base × 1.15^n (温和增长)
科技成本: Cost_n = Base × 1.8^n (快速增长)
永久升级: Cost_n = Base × 2.0^n (指数增长)
```

#### 收支平衡表 (Sector 1 基准)
| 时间点 | 预期 Credits | 预期 Scrap | 预期行动 |
|-------|-------------|-----------|---------|
| 1 min | 50 | 20 | 第一个 Solar Panel |
| 3 min | 200 | 80 | Housing ×2, 开始分配人口 |
| 5 min | 500 | 200 | 解锁第二职业 |
| 10 min | 1500 | 700 | 准备进入 Sector 2 |

### 4.2 战斗数值

#### 玩家 DPS 公式
```
Base DPS = 5
Pilot Bonus = Pilots × 2
Weapon Bonus = WeaponLevel × 5
Tech Bonus = (1 + AttackTechBonus)
Permanent Bonus = (1 + VoidUpgradeBonus)

Final DPS = (Base + Pilot Bonus + Weapon Bonus) × Tech Bonus × Permanent Bonus
```

#### 敌人 HP 增长
```
Enemy HP = Base(10) × 1.2^(Sector - 1) × TypeMultiplier

示例:
- Sector 1 Invader: 10 × 1.0 = 10 HP
- Sector 5 Tank: 10 × 1.2^4 × 2.5 ≈ 52 HP
- Sector 10 Boss: 10 × 1.2^9 × 10 ≈ 516 HP
```

#### 伤害减免公式
```
Damage Taken = Raw Damage × (100 / (100 + Defense))

示例:
- 0 DEF: 受到 100% 伤害
- 50 DEF: 受到 67% 伤害
- 100 DEF: 受到 50% 伤害
```

### 4.3 进度里程碑

| 里程碑 | 预计时间 | 触发条件 | 奖励/解锁 |
|-------|---------|---------|----------|
| 首次击杀 | 10s | 击败第一个敌人 | 教程完成 |
| 初次产出 | 1 min | 拥有产出型职业 | 解锁自动战斗 |
| 第一个 Sector | 10 min | 清除 Wave 10 | 解锁 Recycler |
| 首次 Boss | 10 min | 到达 Wave 10 Boss | 解锁武器升级 |
| 首次转生 | 30-60 min | Sector 10 | 解锁永久升级商店 |
| 第二次转生 | 90 min | Sector 15 | 解锁科技树第二层 |
| 效率提升 | 3 hours | Sector 25 | 解锁自动管理器 |
| 中期目标 | 8 hours | Sector 50 | 解锁挑战模式 |
| 后期突破 | 24 hours | Sector 100 | 解锁新维度 |

---

## 5. UI/UX 设计规范 (Visual Design)

### 5.1 设计语言: Dark Sci-Fi Terminal

#### 配色系统
```css
/* 核心色板 */
--bg-space: #0a0a0f;        /* 深空黑 - 最底层背景 */
--bg-panel: #12141a;        /* 面板底色 */
--bg-card: #1a1d26;         /* 卡片/模块背景 */
--border-glow: #2a3040;     /* 边框描边 */

/* 功能色 */
--accent-primary: #00ff88;   /* 主色调 - 终端绿 */
--accent-secondary: #00b4ff; /* 次要 - 科技蓝 */
--accent-warning: #ffaa00;   /* 警告 - 琥珀色 */
--accent-danger: #ff4444;    /* 危险 - 警报红 */

/* 资源专属色 */
--color-credits: #ffd700;    /* 金币黄 */
--color-scrap: #8b5a2b;      /* 废料棕 */
--color-energy: #00e5ff;     /* 能量青 */
--color-science: #bb86fc;    /* 科技紫 */
--color-void: #7c3aed;       /* 虚空紫 */
```

#### 字体规范
> **No Asset 原则**: 仅使用系统安全字体，无 CDN/外部字体文件。

```css
/* 主要字体 - 系统等宽字体栈 */
font-family: 
    'SF Mono',           /* macOS */
    'Cascadia Code',     /* Windows 11 */
    'Consolas',          /* Windows */
    'Liberation Mono',   /* Linux */
    'Courier New',       /* 通用后备 */
    monospace;

/* 标题字体 - 系统 UI 字体 */
font-family: 
    system-ui, 
    -apple-system, 
    'Segoe UI', 
    sans-serif;

/* 数字显示 - 确保对齐 */
font-variant-numeric: tabular-nums;
letter-spacing: 0.02em; /* 稍微加宽增强可读性 */
```

### 5.2 核心视觉组件

#### 资源显示
```
┌─────────────────────────────────────┐
│  💰 Credits    1,234,567   (+123/s) │
│  🔧 Scrap          5,678   (+45/s)  │
│  ⚡ Energy        87/100   (+2/s)   │
│  🔬 Science         256   (+8/s)   │
└─────────────────────────────────────┘
```

#### 战斗网格视觉效果
- **敌人**: CSS 程序化图形 + 血条
- **攻击**: 激光线条动画 (CSS animation)
- **击杀**: 爆炸粒子效果 + 屏幕震动
- **掉落**: 资源图标飘向资源栏

### 5.3 No Asset 程序化图形规范

> **核心原则**: 所有视觉元素通过 CSS / Canvas / SVG 程序生成。

#### 5.3.1 图标与符号策略
| 类型 | 实现方式 | 示例 |
|-----|---------|------|
| 资源图标 | Unicode Emoji | 💰 🔧 ⚡ 🔬 |
| 敌人符号 | Unicode 空心/填充字符 | ◆ ■ ▲ ★ |
| UI 指示 | CSS Shapes | 纯 div 绘制 |
| 血条/进度 | CSS 渐变 + 宽度% | `width: hp%` |

#### 5.3.2 CSS 敌人图形示例
```css
/* 基础敌人 - 经典像素风 Space Invader */
.enemy-invader {
    width: 24px;
    height: 20px;
    background: var(--accent-danger);
    /* 使用 box-shadow 绘制像素点阵 */
    box-shadow:
        /* 第一行 - 角 */
        -8px -8px 0 0 currentColor,
        8px -8px 0 0 currentColor,
        /* 第二行 - 身体 */
        -4px -4px 0 0 currentColor,
        0px -4px 0 0 currentColor,
        4px -4px 0 0 currentColor,
        /* 第三行 - 完整身体 */
        -8px 0px 0 0 currentColor,
        -4px 0px 0 0 currentColor,
        0px 0px 0 0 currentColor,
        4px 0px 0 0 currentColor,
        8px 0px 0 0 currentColor,
        /* 第四行 - 脚 */
        -8px 4px 0 0 currentColor,
        -4px 4px 0 0 currentColor,
        4px 4px 0 0 currentColor,
        8px 4px 0 0 currentColor;
    animation: invader-wiggle 0.5s infinite alternate;
}

@keyframes invader-wiggle {
    from { transform: translateX(-2px); }
    to { transform: translateX(2px); }
}

/* 坦克敌人 - 更大更方 */
.enemy-tank {
    width: 32px;
    height: 28px;
    background: var(--accent-warning);
    border: 3px solid rgba(255,255,255,0.3);
    border-radius: 4px;
}

/* Boss - 远大于普通敌人 */
.enemy-boss {
    width: 64px;
    height: 48px;
    background: linear-gradient(135deg, 
        var(--accent-danger), 
        var(--color-void)
    );
    border: 2px solid var(--accent-primary);
    box-shadow: 0 0 20px var(--accent-danger);
    animation: boss-pulse 1s infinite;
}

@keyframes boss-pulse {
    0%, 100% { box-shadow: 0 0 20px var(--accent-danger); }
    50% { box-shadow: 0 0 40px var(--accent-danger); }
}
```

#### 5.3.3 玩家飞船 (CSS 绘制)
```css
.player-ship {
    width: 48px;
    height: 32px;
    position: relative;
    
    /* 主体 - 三角形 */
    &::before {
        content: '';
        position: absolute;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        border-left: 24px solid transparent;
        border-right: 24px solid transparent;
        border-bottom: 32px solid var(--accent-primary);
        filter: drop-shadow(0 0 8px var(--accent-primary));
    }
    
    /* 引擎火焰 */
    &::after {
        content: '';
        position: absolute;
        bottom: -8px;
        left: 50%;
        transform: translateX(-50%);
        width: 16px;
        height: 12px;
        background: linear-gradient(to bottom, 
            var(--accent-warning), 
            transparent
        );
        animation: engine-flicker 0.1s infinite;
    }
}

@keyframes engine-flicker {
    0%, 100% { opacity: 0.8; height: 12px; }
    50% { opacity: 1; height: 16px; }
}
```

#### 5.3.4 攻击激光效果
```css
.laser-beam {
    position: absolute;
    width: 4px;
    background: linear-gradient(to top,
        transparent,
        var(--accent-primary),
        white,
        var(--accent-primary),
        transparent
    );
    box-shadow: 
        0 0 4px var(--accent-primary),
        0 0 8px var(--accent-primary);
    animation: laser-fire 0.15s linear forwards;
}

@keyframes laser-fire {
    from {
        height: 0;
        opacity: 1;
    }
    to {
        height: 100px;
        opacity: 0;
        transform: translateY(-100px);
    }
}
```

#### 5.3.5 爆炸粒子 (Canvas 备选)
```javascript
// 如果 CSS 性能不足，使用 Canvas 粒子系统
class ParticleSystem {
    constructor(canvas) {
        this.ctx = canvas.getContext('2d');
        this.particles = [];
    }
    
    explode(x, y, color = '#ff4444', count = 12) {
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 / count) * i;
            const speed = 2 + Math.random() * 3;
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                color,
                size: 3 + Math.random() * 3
            });
        }
    }
    
    update(dt) {
        this.particles = this.particles.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.life -= dt * 2;
            return p.life > 0;
        });
    }
    
    draw() {
        this.particles.forEach(p => {
            this.ctx.globalAlpha = p.life;
            this.ctx.fillStyle = p.color;
            this.ctx.fillRect(p.x, p.y, p.size, p.size);
        });
        this.ctx.globalAlpha = 1;
    }
}
```

#### 信息层级
1. **最重要**: 飞船血量、当前波次、致命危险
2. **重要**: 资源数量、产出速率
3. **次要**: 建筑列表、升级进度
4. **可选**: 战斗日志、统计数据

### 5.3 动效规范

| 交互类型 | 动画效果 | 时长 |
|---------|---------|------|
| 按钮点击 | scale(0.95) → scale(1) | 100ms |
| 购买成功 | 绿光闪烁 + 数字跳动 | 300ms |
| 购买失败 | 红光闪烁 + 抖动 | 200ms |
| 敌人移动 | 平滑位移 | 200ms |
| 敌人死亡 | 缩小+透明+粒子 | 300ms |
| 资源获得 | 飘浮+淡出 | 500ms |
| Level Up | 金光特效 + 音效 | 800ms |

### 5.4 响应式断点

```css
/* 移动端优先 */
@media (min-width: 640px) { /* sm - 平板竖屏 */ }
@media (min-width: 768px) { /* md - 平板横屏 */ }
@media (min-width: 1024px) { /* lg - 小型桌面 */ }
@media (min-width: 1280px) { /* xl - 标准桌面 */ }
```

| 设备 | 布局 | 战斗网格尺寸 |
|-----|-----|-------------|
| 手机 | 单栏，标签切换 | 网格占满宽度 |
| 平板 | 双栏，战斗+功能 | 400px |
| 桌面 | 三栏完整布局 | 500px |

---

## 6. 存档与持久化 (Save System)

### 6.1 存档数据结构
```typescript
interface SaveData {
    version: string;
    timestamp: number;
    
    // 资源状态
    resources: {
        credits: number;
        scrap: number;
        energy: number;
        science: number;
    };
    
    // 人口状态
    population: {
        current: number;
        max: number;
        jobs: Record<JobType, number>;
    };
    
    // 战斗进度
    combat: {
        sector: number;
        wave: number;
        totalKills: number;
        bossKills: number;
    };
    
    // 建筑等级
    buildings: Record<BuildingType, number>;
    
    // 科技解锁
    unlockedTechs: TechId[];
    
    // 转生数据
    prestige: {
        voidMatter: number;
        ancientChips: number;
        permanentUpgrades: Record<UpgradeId, number>;
        totalPrestiges: number;
        highestSector: number;
    };
    
    // 成就
    achievements: AchievementId[];
    
    // 统计
    stats: GameStats;
    
    // 设置
    settings: PlayerSettings;
}
```

### 6.2 存档策略
- **自动存档**: 每 60 秒
- **手动存档**: 任意时刻
- **存档槽**: 3 个本地存档 + 导入/导出
- **云存档**: 可选 (需账号系统)

### 6.3 离线进度
```javascript
function calculateOfflineProgress(lastSave, now) {
    const offlineSeconds = Math.min(
        (now - lastSave) / 1000,
        MAX_OFFLINE_HOURS * 3600 // 最多8小时
    );
    
    const offlineEfficiency = 0.5; // 50%效率
    
    // 简化计算资源产出
    const resourceGain = {
        credits: creditsPerSecond * offlineSeconds * offlineEfficiency,
        scrap: scrapPerSecond * offlineSeconds * offlineEfficiency,
        // ...
    };
    
    // 简化战斗模拟
    const wavesCleared = simulateCombat(offlineSeconds, playerDPS, currentWave);
    
    return { resourceGain, wavesCleared };
}
```

---

## 7. 成就系统 (Achievements)

### 7.1 成就分类

#### 进度成就
| 成就名 | 条件 | 奖励 |
|-------|-----|------|
| First Blood | 击败第一个敌人 | 无 (教程) |
| Wave Rider | 清除 Wave 10 | +5 Ancient Chips |
| Sector Pioneer | 到达 Sector 5 | +10 Ancient Chips |
| Void Explorer | 首次转生 | +20 Ancient Chips |
| Century Club | 到达 Sector 100 | +100 Ancient Chips |

#### 效率成就
| 成就名 | 条件 | 奖励 |
|-------|-----|------|
| Speed Run | 15分钟内完成首次转生 | +50 Ancient Chips |
| Idle Master | 累计离线10小时 | 离线效率 +10% |
| No Damage | 单个 Sector 无伤 | +资源包 |

#### 里程碑成就
| 成就名 | 条件 | 奖励 |
|-------|-----|------|
| Millionaire | 累计获得 1,000,000 Credits | 永久 +5% Credits |
| Population Boom | 同时拥有 100 人口 | 永久 +10 maxPop |
| Tech Pioneer | 解锁所有科技 | Ancient Chip 产量 +25% |

---

## 8. 音效设计 (Procedural Audio)

> **No Asset 原则**: 所有音效通过 Web Audio API 程序生成，无音频文件。

### 8.1 Web Audio API 合成器架构
```javascript
// 音频引擎单例
class SoundEngine {
    constructor() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.ctx.createGain();
        this.masterGain.connect(this.ctx.destination);
    }
    
    // 基础合成方法
    playTone(frequency, duration, type = 'square', volume = 0.3) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type; // 'sine', 'square', 'sawtooth', 'triangle'
        osc.frequency.value = frequency;
        gain.gain.setValueAtTime(volume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
        osc.connect(gain).connect(this.masterGain);
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }
}
```

### 8.2 音效定义表
| 事件 | 波形 | 频率 (Hz) | 时长 (ms) | 描述 |
|-----|------|----------|----------|------|
| 射击 | Square | 800→1200 | 50 | 快速上扫激光音 |
| 敌人死亡 | Noise + Square | 200→50 | 150 | 低沉爆炸 + 白噪声 |
| Boss 出现 | Sawtooth | 100→200→100 | 500 | 警报式振动音 |
| 购买成功 | Sine | 523→784 (C5→G5) | 100 | 上行和弦确认音 |
| 购买失败 | Square | 200→150 | 150 | 下行拒绝音 |
| 转生 | Triangle | 100→800→100 | 800 | 维度撕裂扫频 |
| 成就解锁 | Sine | C-E-G 琶音 | 300 | 欢快大三和弦 |

### 8.3 音效生成示例
```javascript
// 激光射击音效
playLaserShoot() {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.05);
    osc.connect(gain).connect(this.masterGain);
    osc.start(); osc.stop(this.ctx.currentTime + 0.05);
}

// 敌人死亡爆炸音效 (白噪声 + 低频)
playExplosion() {
    // 白噪声部分
    const bufferSize = this.ctx.sampleRate * 0.15;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    // 低频振动
    const osc = this.ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(200, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 0.15);
    
    // 包络
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);
    
    noise.connect(gain); osc.connect(gain); gain.connect(this.masterGain);
    noise.start(); osc.start();
    noise.stop(this.ctx.currentTime + 0.15); osc.stop(this.ctx.currentTime + 0.15);
}
```

### 8.4 背景氛围 (可选)
- 使用低频 Drone (50-100Hz Triangle Wave) + 缓慢 LFO 调制
- 音量极低 (0.05-0.1)，提供环境感

---

## 9. 开发路线图 (Development Roadmap)

### Phase 1: 核心骨架 (Week 1)
**目标**: 可点击、能运转的最小可玩版本

- [ ] 项目初始化 (Vite + Vue 3 + Pinia + Tailwind)
- [ ] 基础布局组件 (Header, 三栏布局)
- [ ] ResourceStore + ResourceDisplay 组件
- [ ] 点击按钮获取 Credits
- [ ] 第一个建筑 Solar Panel (自动产出 Energy)
- [ ] 基础游戏循环 (10 ticks/s)

**交付物**: 一个能点击、数字会自动增长的页面

### Phase 2: 战斗原型 (Week 2)
**目标**: Space Invaders 式的战斗体验

- [ ] CombatStore + CombatGrid 组件
- [ ] 敌人生成与下移
- [ ] 飞船自动射击
- [ ] 敌人死亡掉落资源
- [ ] 波次系统 (Wave 1-10)
- [ ] 飞船血量与游戏结束

**交付物**: 可以看敌人下落、自动被消灭的网格

### Phase 3: 人口与经济 (Week 3)
**目标**: Trimps 式的人口管理

- [ ] 人口系统与 JobManager 组件
- [ ] 多种职业实现
- [ ] 建筑系统扩展 (Housing, Recycler, Market...)
- [ ] 资源产出平衡
- [ ] 科技树 UI 与基础节点

**交付物**: 有意义的选择——分配人口影响游戏进度

### Phase 4: 转生系统 (Week 4)
**目标**: 可持续的长期进度

- [ ] PrestigeStore 实现
- [ ] Void Matter 计算
- [ ] 永久升级商店
- [ ] 多 Sector 难度曲线
- [ ] 存档系统 (LocalStorage)
- [ ] 离线进度计算

**交付物**: 完整的转生循环，玩家有理由重玩

### Phase 5: 打磨 (Week 5-6)
**目标**: 可发布的完整游戏

- [ ] UI 美化与动效
- [ ] 成就系统
- [ ] 新手引导
- [ ] Boss 战设计
- [ ] 音效集成 (可选)
- [ ] 移动端适配
- [ ] 性能优化
- [ ] Bug 修复与平衡调整

**交付物**: 可以发布的 1.0 版本

---

## 10. 附录

### 10.1 灵感来源
- **Trimps**: 人口分配、资源管理、转生系统
- **Space Invaders**: 敌人下落、格子战斗视觉
- **Cookie Clicker**: 自动化进度、成就系统
- **Antimatter Dimensions**: 科技树深度、Prestige 层级

### 10.2 术语表
| 术语 | 定义 |
|-----|-----|
| Sector | 游戏进度的主要层级单位，每 10 波为一个 Sector |
| Wave | 单次敌人刷新周期 |
| Prestige | 重置当前进度换取永久加成的机制 |
| Void Matter (VM) | 转生货币，用于购买永久升级 |
| Tick | 游戏逻辑的最小时间单位 (100ms) |
| DPS | Damage Per Second，每秒伤害 |
| EHP | Effective HP，有效生命值 (考虑防御后) |

### 10.3 版本历史
| 版本 | 日期 | 更新内容 |
|-----|------|---------|
| v0.1 | 2024-XX-XX | 初始 GDD 草案 |
| v0.2 | 2024-XX-XX | 完善设计理念、详细机制、数值平衡 |
| v0.3 | 2024-12-23 | 增加 No Asset 技术规范、程序化图形/音效设计 |
