<!--
  @Input: combatStore
  @Output: 单个敌人视觉组件
  @Pos: CenterPanel 子组件，渲染敌人图标和血条
  @Notice: If this file changes, update this block AND the folder's README.
-->
<template>
  <div 
    class="enemy" 
    :class="[`enemy-${enemy.type}`, { 'low-hp': hpPercent < 30 }]"
  >
    <span class="enemy-icon">{{ icon }}</span>
    <div class="enemy-hp-bar">
      <div 
        class="enemy-hp-fill" 
        :style="{ width: hpPercent + '%' }"
      ></div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  enemy: {
    type: Object,
    required: true
  }
})

const ICONS = {
  invader: '👾',
  shooter: '🔫',
  tank: '🛡️',
  bomber: '💣',
  healer: '➕',
  elite: '⭐',
  boss: '👑'
}

const icon = computed(() => ICONS[props.enemy.type] || '👾')
const hpPercent = computed(() => (props.enemy.hp / props.enemy.maxHp) * 100)
</script>

<style scoped>
.enemy {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  animation: enemy-spawn 0.3s ease-out;
}

@keyframes enemy-spawn {
  from {
    opacity: 0;
    transform: scale(0.5);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.enemy-icon {
  font-size: 1.25rem;
  filter: drop-shadow(0 0 4px rgba(255, 68, 68, 0.5));
}

.enemy-invader .enemy-icon {
  animation: invader-wiggle 0.5s infinite alternate;
}

@keyframes invader-wiggle {
  from { transform: translateX(-2px); }
  to { transform: translateX(2px); }
}

.enemy-tank .enemy-icon {
  font-size: 1.5rem;
}

.enemy-hp-bar {
  width: 80%;
  height: 3px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 2px;
  margin-top: 2px;
  overflow: hidden;
}

.enemy-hp-fill {
  height: 100%;
  background: linear-gradient(90deg, #ff4444, #ff6666);
  transition: width 0.15s ease;
}

.low-hp .enemy-hp-fill {
  background: linear-gradient(90deg, #ff0000, #ff4444);
  animation: hp-pulse 0.5s infinite;
}

@keyframes hp-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}
</style>
