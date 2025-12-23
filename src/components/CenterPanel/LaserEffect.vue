<!--
  @Input: combatStore
  @Output: 激光射击动画效果
  @Pos: CenterPanel 子组件，渲染飞船攻击的激光线
  @Notice: If this file changes, update this block AND the folder's README.
-->
<template>
  <div 
    class="laser-effect"
    :style="laserStyle"
  ></div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  targetPos: {
    type: Number,
    required: true
  },
  gridRect: {
    type: Object,
    default: null
  }
})

const laserStyle = computed(() => {
  // 目标位置计算
  const col = props.targetPos % 8
  const row = Math.floor(props.targetPos / 8)
  
  // 相对于网格的位置 (百分比)
  const leftPercent = (col + 0.5) * 12.5  // 100% / 8 = 12.5%
  
  return {
    left: leftPercent + '%',
    '--target-row': row
  }
})
</script>

<style scoped>
.laser-effect {
  position: absolute;
  bottom: 0;
  width: 4px;
  transform: translateX(-50%);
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
  pointer-events: none;
}

@keyframes laser-fire {
  from {
    height: 0;
    opacity: 1;
  }
  to {
    height: calc((8 - var(--target-row)) * 12.5%);
    opacity: 0;
  }
}
</style>
