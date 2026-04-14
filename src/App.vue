<template>
  <div class="app-container">
    <div ref="canvasContainer" class="canvas-container"></div>

    <div class="ui-layer">
      <header class="header">
        <h1 class="title">
          <span class="title-icon">◈</span>
          中国神兽志
          <span class="title-icon">◈</span>
        </h1>
        <p class="subtitle">3D 生灵图鉴 · 交互式陈列</p>
      </header>

      <div class="search-bar">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="搜索神兽名称、拼音或出处..."
          class="search-input"
          @input="handleSearch"
        />
        <button class="search-btn" @click="handleSearch">🔍</button>
      </div>

      <div class="category-filters">
        <button
          v-for="cat in categories"
          :key="cat.id"
          :class="['filter-btn', { active: currentCategory === cat.id }]"
          @click="selectCategory(cat.id)"
        >
          {{ cat.name }}
        </button>
      </div>

      <button class="reset-btn" @click="resetAll">
        <span>⟲</span> 重置视角
      </button>

      <div v-if="selectedBeast" class="info-card">
        <button class="close-btn" @click="closeDetail">✕</button>
        <div class="card-header">
          <h2 class="beast-name">{{ selectedBeast.name }}</h2>
          <span class="beast-pinyin">{{ selectedBeast.pinyin }}</span>
        </div>
        <div class="card-tags">
          <span class="tag">{{ selectedBeast.categoryName }}</span>
        </div>
        <div class="card-content">
          <div class="info-section">
            <h3>📜 典籍出处</h3>
            <p>{{ selectedBeast.origin }}</p>
          </div>
          <div class="info-section">
            <h3>✨ 核心寓意</h3>
            <p>{{ selectedBeast.meaning }}</p>
          </div>
          <div class="info-section">
            <h3>🎨 形象描述</h3>
            <p>{{ selectedBeast.description }}</p>
          </div>
        </div>
        <div class="card-footer">
          <div class="effect-badge" :style="{ backgroundColor: '#' + selectedBeast.color.toString(16).padStart(6, '0') }">
            {{ effectTypes[selectedBeast.effectType]?.name || '特效' }}
          </div>
        </div>
      </div>

      <div class="instructions">
        <p>🖱️ 拖动旋转视角 | 滚轮缩放 | 点击神兽查看详情</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { SceneManager } from './three/SceneManager.js'
import { categories, effectTypes } from './data/beasts.js'

const canvasContainer = ref(null)
const sceneManager = ref(null)
const searchQuery = ref('')
const currentCategory = ref('all')
const selectedBeast = ref(null)

onMounted(() => {
  if (canvasContainer.value) {
    sceneManager.value = new SceneManager(canvasContainer.value)
    sceneManager.value.onBeastClick = (beast) => {
      selectedBeast.value = beast
    }
  }
})

onUnmounted(() => {
  if (sceneManager.value) {
    sceneManager.value.dispose()
  }
})

const selectCategory = (categoryId) => {
  currentCategory.value = categoryId
  if (sceneManager.value) {
    sceneManager.value.filterBeasts(categoryId)
  }
}

const handleSearch = () => {
  if (sceneManager.value) {
    const firstMatch = sceneManager.value.searchBeasts(searchQuery.value)
    if (firstMatch) {
      sceneManager.value.focusOnBeast(firstMatch.id)
      selectedBeast.value = firstMatch
    }
  }
}

const closeDetail = () => {
  selectedBeast.value = null
  if (sceneManager.value) {
    sceneManager.value.closeBeastDetail()
  }
}

const resetAll = () => {
  searchQuery.value = ''
  currentCategory.value = 'all'
  selectedBeast.value = null
  if (sceneManager.value) {
    sceneManager.value.reset()
  }
}
</script>

<style scoped>
.app-container {
  width: 100vw;
  height: 100vh;
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #0a0a1a 0%, #1a1a2e 50%, #0f0f23 100%);
}

.canvas-container {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}

.ui-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  padding: 20px;
  box-sizing: border-box;
}

.header {
  text-align: center;
  pointer-events: auto;
  margin-bottom: 20px;
}

.title {
  font-size: 2.5rem;
  font-weight: bold;
  color: #ffd700;
  text-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
  margin: 0;
  letter-spacing: 8px;
  font-family: 'SimSun', 'STSong', serif;
}

.title-icon {
  color: #ff6b6b;
  margin: 0 15px;
}

.subtitle {
  font-size: 1rem;
  color: #aaa;
  margin-top: 8px;
  letter-spacing: 4px;
}

.search-bar {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-bottom: 15px;
  pointer-events: auto;
}

.search-input {
  width: 300px;
  padding: 12px 20px;
  border: 2px solid rgba(255, 215, 0, 0.3);
  border-radius: 25px;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  font-size: 14px;
  outline: none;
  transition: all 0.3s ease;
}

.search-input:focus {
  border-color: #ffd700;
  box-shadow: 0 0 15px rgba(255, 215, 0, 0.3);
}

.search-input::placeholder {
  color: #888;
}

.search-btn {
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 50%;
  background: linear-gradient(135deg, #ffd700, #ffaa00);
  color: #000;
  font-size: 18px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.search-btn:hover {
  transform: scale(1.1);
  box-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
}

.category-filters {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
  pointer-events: auto;
}

.filter-btn {
  padding: 8px 16px;
  border: 1px solid rgba(255, 215, 0, 0.3);
  border-radius: 20px;
  background: rgba(0, 0, 0, 0.5);
  color: #ccc;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.filter-btn:hover {
  background: rgba(255, 215, 0, 0.1);
  border-color: rgba(255, 215, 0, 0.6);
  color: #ffd700;
}

.filter-btn.active {
  background: linear-gradient(135deg, #ffd700, #ffaa00);
  color: #000;
  border-color: #ffd700;
  font-weight: bold;
}

.reset-btn {
  position: absolute;
  top: 20px;
  right: 20px;
  padding: 10px 20px;
  border: 2px solid rgba(255, 107, 107, 0.5);
  border-radius: 25px;
  background: rgba(0, 0, 0, 0.6);
  color: #ff6b6b;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.reset-btn:hover {
  background: rgba(255, 107, 107, 0.2);
  border-color: #ff6b6b;
  box-shadow: 0 0 15px rgba(255, 107, 107, 0.3);
}

.info-card {
  position: absolute;
  right: 30px;
  top: 50%;
  transform: translateY(-50%);
  width: 380px;
  max-height: 70vh;
  background: linear-gradient(135deg, rgba(20, 20, 40, 0.95), rgba(10, 10, 30, 0.98));
  border: 1px solid rgba(255, 215, 0, 0.3);
  border-radius: 20px;
  padding: 25px;
  overflow-y: auto;
  pointer-events: auto;
  box-shadow: 0 0 40px rgba(0, 0, 0, 0.8), 0 0 60px rgba(255, 215, 0, 0.1);
  animation: slideIn 0.5s ease;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-50%) translateX(50px);
  }
  to {
    opacity: 1;
    transform: translateY(-50%) translateX(0);
  }
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 15px;
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 107, 107, 0.2);
  color: #ff6b6b;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: rgba(255, 107, 107, 0.4);
  transform: rotate(90deg);
}

.card-header {
  text-align: center;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(255, 215, 0, 0.2);
}

.beast-name {
  font-size: 2rem;
  color: #ffd700;
  margin: 0;
  font-family: 'SimSun', 'STSong', serif;
  text-shadow: 0 0 10px rgba(255, 215, 0, 0.3);
}

.beast-pinyin {
  font-size: 1rem;
  color: #888;
  letter-spacing: 2px;
}

.card-tags {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
}

.tag {
  padding: 5px 15px;
  background: rgba(255, 215, 0, 0.15);
  border: 1px solid rgba(255, 215, 0, 0.3);
  border-radius: 15px;
  color: #ffd700;
  font-size: 12px;
}

.card-content {
  space-y: 15px;
}

.info-section {
  margin-bottom: 15px;
}

.info-section h3 {
  font-size: 14px;
  color: #ff6b6b;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.info-section p {
  font-size: 13px;
  color: #ccc;
  line-height: 1.6;
  margin: 0;
  padding-left: 20px;
}

.card-footer {
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid rgba(255, 215, 0, 0.2);
  display: flex;
  justify-content: center;
}

.effect-badge {
  padding: 8px 20px;
  border-radius: 20px;
  color: #fff;
  font-size: 12px;
  font-weight: bold;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}

.instructions {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  padding: 10px 25px;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 20px;
  pointer-events: auto;
}

.instructions p {
  margin: 0;
  font-size: 12px;
  color: #888;
  letter-spacing: 1px;
}

@media (max-width: 768px) {
  .title {
    font-size: 1.8rem;
    letter-spacing: 4px;
  }

  .search-input {
    width: 200px;
  }

  .category-filters {
    gap: 5px;
  }

  .filter-btn {
    padding: 6px 12px;
    font-size: 11px;
  }

  .info-card {
    right: 10px;
    left: 10px;
    width: auto;
    top: auto;
    bottom: 80px;
    transform: none;
    max-height: 50vh;
  }

  .reset-btn {
    top: 10px;
    right: 10px;
    padding: 8px 15px;
    font-size: 12px;
  }
}

::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: rgba(255, 215, 0, 0.3);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 215, 0, 0.5);
}
</style>
