# Stores 目录

Pinia 状态管理仓库。

## 文件清单

| 文件 | 功能 |
|------|------|
| `resourceStore.js` | 资源管理 (Credits, Scrap, Energy, Science) |
| `gameLoopStore.js` | 游戏主循环 (10 ticks/s)，协调各系统更新 |
| `buildingStore.js` | 建筑购买与效果系统 |
| `combatStore.js` | 战斗系统 (敌人管理、飞船攻击、波次控制) |
| `populationStore.js` | 人口管理 (6 种职业、分配与效果计算) |
| `prestigeStore.js` | 转生系统 (Void Matter、永久升级) |
| `saveStore.js` | 存档系统 (LocalStorage 保存/加载) |
| `achievementStore.js` | 成就系统 (成就定义、检测、解锁) |

---

**Warning**: If the structure of this folder changes, update this document.
