<template>
  <div class="scene-container" ref="sceneContainer"></div>
  
  <div class="ui-overlay">
    <header class="header">
      <h1>中国神兽志</h1>
      <p class="subtitle">3D 生灵图鉴 · 交互式陈列</p>
    </header>
    
    <div class="search-panel">
      <input 
        type="text" 
        class="search-input" 
        v-model="searchQuery"
        placeholder="搜索神兽名称、拼音或出处..."
        @input="onSearch"
      />
    </div>
    
    <div class="filter-panel">
      <button 
        v-for="cat in categories" 
        :key="cat.id"
        :class="['filter-btn', { active: activeCategory === cat.id }]"
        @click="onFilter(cat.id)"
      >
        {{ cat.name }}
      </button>
    </div>
    
    <InfoCard 
      v-if="selectedBeast"
      :beast="selectedBeast"
      @close="closeCard"
    />
    
    <button class="reset-btn" @click="resetAll">
      重置视角
    </button>
    
    <p class="hint">拖动旋转 · 滚轮缩放 · 点击神兽查看详情</p>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { SceneManager } from './composables/useScene.js'
import { beasts, categories } from './data/beasts.js'
import InfoCard from './components/InfoCard.vue'

const sceneContainer = ref(null)
const selectedBeast = ref(null)
const searchQuery = ref('')
const activeCategory = ref('all')

let sceneManager = null
let animationId = null

onMounted(() => {
  if (sceneContainer.value) {
    sceneManager = new SceneManager(sceneContainer.value)
    sceneManager.on('select', (beast) => {
      selectedBeast.value = beast
    })
    
    animate()
  }
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  if (sceneManager) {
    sceneManager.dispose()
  }
})

function animate() {
  animationId = requestAnimationFrame(animate)
  if (sceneManager) {
    sceneManager.update(performance.now())
    sceneManager.render()
  }
}

function onFilter(category) {
  activeCategory.value = category
  if (sceneManager) {
    sceneManager.filterByCategory(category)
  }
}

function onSearch() {
  if (sceneManager) {
    const firstMatch = sceneManager.searchBeasts(searchQuery.value)
    if (firstMatch && searchQuery.value.trim()) {
      sceneManager.focusOnBeast(firstMatch)
    }
  }
}

function closeCard() {
  selectedBeast.value = null
  if (sceneManager) {
    sceneManager.clearEffect()
    sceneManager.resetView()
  }
}

function resetAll() {
  selectedBeast.value = null
  searchQuery.value = ''
  activeCategory.value = 'all'
  if (sceneManager) {
    sceneManager.reset()
  }
}
</script>
