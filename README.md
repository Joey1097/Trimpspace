# Void Invaders: Idle Command

> 结合《Trimps》资源管理与《Space Invaders》战斗的放置类游戏

## 技术栈

- **Vue 3** (Composition API)
- **Pinia** (状态管理)
- **Vite** (构建工具)
- **Vanilla CSS** (样式)

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 项目结构

```
src/
├── main.js          # 应用入口
├── App.vue          # 根组件
├── stores/          # Pinia 状态管理
│   ├── resourceStore.js    # 资源管理
│   ├── gameLoopStore.js    # 游戏循环
│   └── buildingStore.js    # 建筑系统
├── components/      # Vue 组件
│   ├── Header.vue
│   ├── GameLayout.vue
│   ├── LeftPanel/
│   ├── CenterPanel/
│   └── RightPanel/
└── styles/
    └── main.css     # 全局样式
```

## 文档

- [游戏设计文档 (GDD)](./GDD.md)

---

**Warning**: If the structure of this folder changes, update this document.
