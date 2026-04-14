<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { SceneManager } from './threejs/SceneManager'
import { creaturesData, categories } from './data/creatures'

let sceneManager = null
const container = ref(null)
const selectedCreature = ref(null)
const activeCategory = ref('all')
const searchQuery = ref('')

onMounted(() => {
  sceneManager = new SceneManager(container.value)
  sceneManager.loadCreatures(creaturesData)
  
  sceneManager.onCreatureSelect = (data) => {
    selectedCreature.value = data
  }
  
  sceneManager.onCreatureDeselect = () => {
    selectedCreature.value = null
  }
})

onUnmounted(() => {
  if (sceneManager) {
    sceneManager.destroy()
  }
})

watch(activeCategory, (newCat) => {
  if (sceneManager) {
    sceneManager.filterCreatures(newCat)
    selectedCreature.value = null
  }
})

watch(searchQuery, (query) => {
  if (sceneManager) {
    sceneManager.searchCreatures(query)
  }
}, { debounce: 300 })

function closeInfoCard() {
  if (sceneManager) {
    sceneManager.deselectCreature()
  }
}

function resetView() {
  activeCategory.value = 'all'
  searchQuery.value = ''
  selectedCreature.value = null
  if (sceneManager) {
    sceneManager.resetView()
  }
}

function getTagClass(category) {
  const classMap = {
    siling: 'siling',
    sixiong: 'sixiong',
    xiangrui: 'xiangrui',
    linchong: 'linchong',
    yuchong: 'yuchong',
    maochong: 'maochong',
    jiechong: 'jiechong'
  }
  return classMap[category] || ''
}

function getCategoryDisplayName(cat) {
  const displayMap = {
    siling: '四灵',
    sixiong: '四凶',
    xiangrui: '祥瑞',
    linchong: '鳞虫',
    yuchong: '羽虫',
    maochong: '毛虫',
    jiechong: '介虫'
  }
  return displayMap[cat] || cat
}
</script>

<template>
  <div id="app">
    <div ref="container" id="scene-container"></div>
    
    <div class="ui-overlay header">
      <h1 class="title">中国神兽志</h1>
      <input 
        type="text" 
        class="search-box" 
        placeholder="搜索神兽名称、拼音或出处..."
        v-model="searchQuery"
      >
    </div>
    
    <div class="ui-overlay category-filters">
      <button 
        v-for="cat in categories" 
        :key="cat.id"
        class="filter-btn"
        :class="{ active: activeCategory === cat.id }"
        @click="activeCategory = cat.id"
      >
        {{ cat.name }}
      </button>
    </div>
    
    <div class="ui-overlay hint">
      <p>🖱️ 左键拖动旋转视角</p>
      <p>🔍 滚轮缩放</p>
      <p>👆 点击神兽查看详情</p>
    </div>
    
    <button class="ui-overlay reset-btn" @click="resetView">
      ✨ 重置视角
    </button>
    
    <div v-if="selectedCreature" class="info-card">
      <div class="card-header">
        <div class="card-title">
          <h2>{{ selectedCreature.name }}</h2>
          <div class="pinyin">{{ selectedCreature.pinyin }}</div>
        </div>
        <button class="close-btn" @click="closeInfoCard">×</button>
      </div>
      
      <div class="card-tags">
        <span 
          v-for="cat in selectedCreature.category" 
          :key="cat"
          class="tag"
          :class="getTagClass(cat)"
        >
          {{ getCategoryDisplayName(cat) }}
        </span>
      </div>
      
      <div class="card-section">
        <h4>📜 典籍出处</h4>
        <p>{{ selectedCreature.source }}</p>
      </div>
      
      <div class="card-section">
        <h4>💫 象征寓意</h4>
        <p>{{ selectedCreature.meaning }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>
