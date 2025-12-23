<!--
  @Input: achievementStore
  @Output: 成就解锁弹窗通知
  @Pos: 全局组件，显示成就解锁动画
  @Notice: If this file changes, update this block AND the folder's README.
-->
<template>
  <Teleport to="body">
    <Transition name="toast">
      <div v-if="currentAchievement" class="achievement-toast">
        <div class="toast-content">
          <div class="toast-icon">{{ currentAchievement.icon }}</div>
          <div class="toast-info">
            <div class="toast-label">Achievement Unlocked!</div>
            <div class="toast-name">{{ currentAchievement.name }}</div>
            <div class="toast-desc">{{ currentAchievement.description }}</div>
          </div>
        </div>
        <div class="toast-progress"></div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useAchievementStore } from '../stores/achievementStore'

const achievementStore = useAchievementStore()
const currentAchievement = ref(null)
let checkInterval = null

function showNextAchievement() {
  if (currentAchievement.value) return
  
  const next = achievementStore.popPending()
  if (next) {
    currentAchievement.value = next
    // 4 秒后隐藏
    setTimeout(() => {
      currentAchievement.value = null
      // 检查是否还有更多
      setTimeout(showNextAchievement, 500)
    }, 4000)
  }
}

onMounted(() => {
  // 每秒检查待显示的成就
  checkInterval = setInterval(showNextAchievement, 1000)
})

onUnmounted(() => {
  if (checkInterval) {
    clearInterval(checkInterval)
  }
})
</script>

<style scoped>
.achievement-toast {
  position: fixed;
  top: 80px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.95), rgba(124, 58, 237, 0.95));
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: var(--radius-lg);
  padding: var(--space-md) var(--space-lg);
  min-width: 300px;
  box-shadow: 
    0 8px 32px rgba(168, 85, 247, 0.4),
    0 0 48px rgba(168, 85, 247, 0.2);
  overflow: hidden;
}

.toast-content {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.toast-icon {
  font-size: 2.5rem;
  animation: icon-bounce 0.5s ease-out;
}

@keyframes icon-bounce {
  0% { transform: scale(0); }
  50% { transform: scale(1.3); }
  100% { transform: scale(1); }
}

.toast-info {
  flex: 1;
}

.toast-label {
  font-size: 0.625rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 2px;
}

.toast-name {
  font-size: 1.125rem;
  font-weight: 700;
  color: white;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.toast-desc {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.8);
}

.toast-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 3px;
  background: rgba(255, 255, 255, 0.5);
  animation: progress 4s linear forwards;
}

@keyframes progress {
  from { width: 100%; }
  to { width: 0%; }
}

/* 过渡动画 */
.toast-enter-active {
  animation: toast-in 0.4s ease-out;
}

.toast-leave-active {
  animation: toast-out 0.3s ease-in;
}

@keyframes toast-in {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(-20px) scale(0.9);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0) scale(1);
  }
}

@keyframes toast-out {
  from {
    opacity: 1;
    transform: translateX(-50%) translateY(0) scale(1);
  }
  to {
    opacity: 0;
    transform: translateX(-50%) translateY(-20px) scale(0.9);
  }
}
</style>
