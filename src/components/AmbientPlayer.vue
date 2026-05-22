<template>
  <div class="audio-player">
    <h3>Ambient Sound Player</h3>
    
    <audio 
      ref="audioPlayer"
      :src="currentTrackUrl"
      @error="handleAudioError"
      @canplay="isReady = true"
    ></audio>

    <div class="status">
      <p>Current Source Stage: <strong>{{ currentStage }}</strong></p>
      <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

// 1. Define your fallback hierarchy
const audioSources = {
  primary: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", // Primary URL
  alternative: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3", // Alternative
  local: "/audio/ambient-fallback.mp3" // Local public asset fallback (place file in public/audio/)
}

// 2. State management
const currentStage = ref('primary') // Tracking: 'primary' -> 'alternative' -> 'local' -> 'failed'
const isReady = ref(false)
const errorMessage = ref('')
const audioPlayer = ref(null)

// 3. Computed property to automatically serve the right source
const currentTrackUrl = computed(() => {
  if (currentStage.value === 'failed') return ''
  return audioSources[currentStage.value]
})

// 4. Fallback chain logic executed on error
const handleAudioError = (event) => {
  console.warn(`Vue Audio Player: Failed to load ${currentStage.value} source.`)
  
  if (currentStage.value === 'primary') {
    currentStage.value = 'alternative'
    reloadAndPlay()
  } else if (currentStage.value === 'alternative') {
    currentStage.value = 'local'
    reloadAndPlay()
  } else {
    currentStage.value = 'failed'
    errorMessage.value = "All ambient audio sources failed to load. Check network connection or local assets."
  }
}

// Helper to force HTML5 audio to reload its source buffer and attempt playback
const reloadAndPlay = () => {
  isReady.value = false
  // NextTick or simple timeout ensures Vue has updated the DOM's :src attribute
  setTimeout(() => {
    if (audioPlayer.value) {
      try {
        audioPlayer.value.load()
        audioPlayer.value.play().catch(() => {
          console.log("Autoplay or source-swap blocked until user interacts with the page.")
        })
      } catch (e) {
        console.warn('Audio reload/play failed', e)
      }
    }
  }, 50)
}
</script>

<style scoped>
.audio-player {
  padding: 14px;
  border-radius: 8px;
  background: rgba(255,255,255,0.02);
  color: #e6f0fb;
  margin: 12px 0;
}
.audio-player h3 { margin: 0 0 8px 0; font-size: 1rem; color: var(--accent, #7dd3fc) }
.error {
  color: #ff6b6b;
  font-weight: bold;
}
</style>
