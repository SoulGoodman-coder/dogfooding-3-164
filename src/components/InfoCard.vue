<template>
  <div class="info-card" @click.stop>
    <button class="close-btn" @click="$emit('close')">×</button>
    
    <h2 class="beast-name">{{ beast.name }}</h2>
    <p class="beast-pinyin">{{ beast.pinyin }}</p>
    
    <div class="beast-tags">
      <span 
        v-for="tag in beast.category" 
        :key="tag" 
        class="tag"
      >
        {{ tag }}
      </span>
    </div>
    
    <div class="section">
      <h3 class="section-title">典籍出处</h3>
      <p class="section-content">{{ beast.source }}</p>
    </div>
    
    <div class="section">
      <h3 class="section-title">核心寓意</h3>
      <p class="section-content">{{ beast.meaning }}</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  beast: {
    type: Object,
    required: true
  }
})

defineEmits(['close'])
</script>
