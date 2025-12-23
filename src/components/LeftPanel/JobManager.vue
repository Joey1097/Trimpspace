<!--
  @Input: populationStore
  @Output: 人口分配 UI
  @Pos: LeftPanel 组件，控制人口职业分配
  @Notice: If this file changes, update this block AND the folder's README.
-->
<template>
  <div class="job-manager">
    <!-- 人口概览 -->
    <div class="population-overview">
      <div class="pop-stat">
        <span class="pop-icon">👥</span>
        <span class="pop-label">Population</span>
        <span class="pop-value">{{ current }} / {{ max }}</span>
      </div>
      <div class="pop-bar-container">
        <div class="pop-bar" :style="{ width: popPercent + '%' }"></div>
      </div>
      <div class="pop-idle">
        <span class="idle-label">Idle:</span>
        <span class="idle-value" :class="{ 'has-idle': idle > 0 }">{{ idle }}</span>
      </div>
    </div>

    <!-- 职业列表 -->
    <div class="job-list">
      <div 
        v-for="job in jobList" 
        :key="job.id"
        class="job-card"
      >
        <div class="job-header">
          <span class="job-icon">{{ job.icon }}</span>
          <span class="job-name">{{ job.name }}</span>
          <span class="job-count">{{ jobs[job.id] || 0 }}</span>
        </div>
        
        <div class="job-effect">
          {{ getJobEffectSummary(job.id) }}
        </div>
        
        <div class="job-controls">
          <button 
            class="btn btn-sm"
            :disabled="jobs[job.id] <= 0"
            @click="changeJob(job.id, -1)"
          >−</button>
          
          <input 
            type="range"
            :min="0"
            :max="current"
            :value="jobs[job.id] || 0"
            @input="setJob(job.id, $event.target.value)"
            class="job-slider"
          />
          
          <button 
            class="btn btn-sm"
            :disabled="idle <= 0"
            @click="changeJob(job.id, 1)"
          >+</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { usePopulationStore } from '../../stores/populationStore'

const populationStore = usePopulationStore()
const { current, max, jobs, idle, jobList } = storeToRefs(populationStore)
const { getJobEffectSummary, assignJob, unassignJob, setJobCount } = populationStore

const popPercent = computed(() => (current.value / max.value) * 100)

function changeJob(jobId, delta) {
  if (delta > 0) {
    assignJob(jobId, delta)
  } else {
    unassignJob(jobId, -delta)
  }
}

function setJob(jobId, value) {
  setJobCount(jobId, parseInt(value) || 0)
}
</script>

<style scoped>
.job-manager {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.population-overview {
  padding: var(--space-sm);
  background: var(--bg-card);
  border: 1px solid var(--border-glow);
  border-radius: var(--radius-sm);
}

.pop-stat {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-bottom: var(--space-xs);
}

.pop-icon {
  font-size: 1.25rem;
}

.pop-label {
  flex: 1;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.pop-value {
  font-weight: 600;
  color: var(--accent-secondary);
}

.pop-bar-container {
  height: 6px;
  background: var(--bg-space);
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: var(--space-xs);
}

.pop-bar {
  height: 100%;
  background: linear-gradient(90deg, var(--accent-secondary), var(--accent-primary));
  transition: width 0.3s ease;
}

.pop-idle {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-xs);
  font-size: 0.75rem;
}

.idle-label {
  color: var(--text-muted);
}

.idle-value {
  color: var(--text-secondary);
}

.idle-value.has-idle {
  color: var(--accent-primary);
  font-weight: 600;
}

/* 职业卡片 */
.job-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.job-card {
  padding: var(--space-sm);
  background: var(--bg-card);
  border: 1px solid var(--border-glow);
  border-radius: var(--radius-sm);
}

.job-header {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-bottom: var(--space-xs);
}

.job-icon {
  font-size: 1rem;
}

.job-name {
  flex: 1;
  font-weight: 600;
  font-size: 0.875rem;
}

.job-count {
  min-width: 2ch;
  text-align: right;
  font-weight: 700;
  color: var(--accent-primary);
}

.job-effect {
  font-size: 0.75rem;
  color: var(--text-secondary);
  margin-bottom: var(--space-sm);
}

.job-controls {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
}

.btn-sm {
  width: 28px;
  height: 28px;
  padding: 0;
  font-size: 1rem;
  font-weight: 700;
}

.job-slider {
  flex: 1;
  height: 4px;
  -webkit-appearance: none;
  appearance: none;
  background: var(--bg-space);
  border-radius: 2px;
  cursor: pointer;
}

.job-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 14px;
  height: 14px;
  background: var(--accent-primary);
  border-radius: 50%;
  cursor: pointer;
  box-shadow: 0 0 4px var(--accent-primary);
}

.job-slider::-moz-range-thumb {
  width: 14px;
  height: 14px;
  background: var(--accent-primary);
  border-radius: 50%;
  cursor: pointer;
  border: none;
}
</style>
