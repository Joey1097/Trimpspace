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
      <h2 class="panel-title">📊 Logistics</h2>
      <ResourceDisplay />
      <h3 class="section-title">👥 Population</h3>
      <JobManager />
    </aside>

    <!-- 中央面板: 战斗区域 -->
    <section class="panel center-panel">
      <CombatGrid />
    </section>

    <!-- 右侧面板: 建筑与升级 -->
    <aside class="panel right-panel">
      <h2 class="panel-title">🔧 Engineering</h2>
      <BuildingList />
      <!-- Phase 3: TechTree (待实现) -->
    </aside>
  </main>
</template>

<script setup>
import ResourceDisplay from './LeftPanel/ResourceDisplay.vue'
import JobManager from './LeftPanel/JobManager.vue'
import CombatGrid from './CenterPanel/CombatGrid.vue'
import BuildingList from './RightPanel/BuildingList.vue'
</script>

<style scoped>
.game-layout {
  display: grid;
  grid-template-columns: 280px 1fr 320px;
  gap: var(--space-md);
  padding: var(--space-md);
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.panel {
  display: flex;
  flex-direction: column;
  overflow: hidden;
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

.left-panel,
.right-panel {
  overflow-y: auto;
}

.center-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

/* 响应式布局 */
@media (max-width: 1024px) {
  .game-layout {
    grid-template-columns: 1fr 1fr;
    grid-template-rows: auto 1fr;
  }
  
  .center-panel {
    grid-column: 1 / -1;
    order: -1;
    max-height: 400px;
  }
}

@media (max-width: 640px) {
  .game-layout {
    grid-template-columns: 1fr;
    padding: var(--space-sm);
  }
  
  .center-panel {
    max-height: 300px;
  }
}
</style>
