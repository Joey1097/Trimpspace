<!--
  @Input: LeftPanel, CenterPanel, RightPanel 子组件
  @Output: 三栏游戏布局
  @Pos: 主游戏区域布局容器
  @Notice: If this file changes, update this block AND the folder's README.
-->
<template>
  <main class="game-layout">
    <!-- 左侧面板: 资源与人口 -->
    <aside class="panel left-panel">
      <div class="panel-content">
        <h2 class="panel-title">📊 Logistics</h2>
        <ResourceDisplay />
        <h3 class="section-title">👥 Population</h3>
        <JobManager />
      </div>
    </aside>

    <!-- 中央面板: 战斗区域 -->
    <section class="panel center-panel">
      <CombatGrid />
    </section>

    <!-- 右侧面板: 建筑与转生 -->
    <aside class="panel right-panel">
      <div class="panel-content">
        <h2 class="panel-title">🔧 Engineering</h2>
        <BuildingList />
        <h3 class="section-title">🌀 Prestige</h3>
        <PrestigePanel />
      </div>
    </aside>
  </main>
</template>

<script setup>
import ResourceDisplay from './LeftPanel/ResourceDisplay.vue'
import JobManager from './LeftPanel/JobManager.vue'
import CombatGrid from './CenterPanel/CombatGrid.vue'
import BuildingList from './RightPanel/BuildingList.vue'
import PrestigePanel from './RightPanel/PrestigePanel.vue'
</script>

<style scoped>
.game-layout {
  display: grid;
  grid-template-columns: 280px 1fr 320px;
  gap: var(--space-md);
  padding: var(--space-md);
  flex: 1;
  min-height: 0;
  height: 100%;
  overflow: hidden;
}

.panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: var(--bg-panel);
  border: 1px solid var(--border-glow);
  border-radius: var(--radius-md);
}

/* 左右面板内容可滚动 */
.left-panel,
.right-panel {
  overflow: hidden;
}

.panel-content {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-md);
}

.panel-title {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin: 0 0 var(--space-md) 0;
  padding-bottom: var(--space-sm);
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border-glow);
  position: sticky;
  top: 0;
  background: var(--bg-panel);
  z-index: 1;
}

.section-title {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  margin: var(--space-md) 0 var(--space-sm) 0;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-muted);
}

/* 中央面板：战斗区域始终居中 */
.center-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-md);
  overflow: hidden;
}

/* 响应式布局 */
@media (max-width: 1024px) {
  .game-layout {
    grid-template-columns: 1fr 1fr;
    grid-template-rows: minmax(350px, 1fr) auto;
  }
  
  .center-panel {
    grid-column: 1 / -1;
    order: -1;
  }
}

@media (max-width: 640px) {
  .game-layout {
    grid-template-columns: 1fr;
    grid-template-rows: minmax(300px, 1fr) auto auto;
    padding: var(--space-sm);
  }
}
</style>

