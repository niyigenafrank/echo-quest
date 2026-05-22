import { ref, computed } from 'vue'

// 1. Static fallback hierarchy configuration
const AUDIO_SOURCES = {
  primary: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  alternative: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
  local: '/audio/ambient-fallback.mp3'
}

// 2. Global persistent state (survives route/view changes)
const audioInstance = ref(null)
const currentStage = ref('primary') // 'primary' | 'alternative' | 'local' | 'failed'
const isPlaying = ref(false)
const errorMessage = ref('')
const originalVolume = ref(0.8)

// Computed URL for the active track
const currentTrackUrl = computed(() => {
  return currentStage.value === 'failed' ? '' : AUDIO_SOURCES[currentStage.value]
})

// Initialize the audio element safely (idempotent)
function initAudio(loop = true, volume = 0.5) {
  if (audioInstance.value) return

  audioInstance.value = new Audio(currentTrackUrl.value)
  audioInstance.value.loop = loop
  audioInstance.value.volume = volume

  audioInstance.value.addEventListener('play', () => { isPlaying.value = true })
  audioInstance.value.addEventListener('pause', () => { isPlaying.value = false })
  audioInstance.value.addEventListener('ended', () => { isPlaying.value = false })

  audioInstance.value.addEventListener('error', () => {
    console.warn(`useAudio: Fallback triggered for [${currentStage.value}]`)
    if (currentStage.value === 'primary') {
      currentStage.value = 'alternative'
      cycleSource()
    } else if (currentStage.value === 'alternative') {
      currentStage.value = 'local'
      cycleSource()
    } else {
      currentStage.value = 'failed'
      isPlaying.value = false
      errorMessage.value = 'All ambient audio targets failed to load.'
    }
  })
}

function cycleSource() {
  if (!audioInstance.value) {
    // nothing to cycle yet; create an instance with the new source
    initAudio(true, originalVolume.value)
    return
  }

  const wasPlaying = isPlaying.value
  audioInstance.value.src = currentTrackUrl.value
  audioInstance.value.load()
  if (wasPlaying) {
    audioInstance.value.play().catch(err => {
      console.log('Stream swap interrupted due to browser playback policies:', err)
    })
  }
}

function togglePlay() {
  initAudio(true, originalVolume.value)
  if (isPlaying.value) {
    audioInstance.value.pause()
  } else {
    audioInstance.value.play().catch(() => {
      errorMessage.value = 'Playback blocked. Interact with the page to enable audio.'
    })
  }
}

// Backwards-compatible API used elsewhere in the project
function initBackgroundMusic(src, loop = true, volume = 0.5) {
  if (src) AUDIO_SOURCES.primary = src
  originalVolume.value = volume
  // If an audio instance exists, update it; otherwise create one lazily
  if (!audioInstance.value) {
    initAudio(loop, volume)
  } else {
    audioInstance.value.loop = loop
    audioInstance.value.volume = volume
    audioInstance.value.src = currentTrackUrl.value
    audioInstance.value.load()
  }
}

function playMusic() {
  initAudio(true, originalVolume.value)
  audioInstance.value.play().catch(() => {
    errorMessage.value = 'Playback blocked. Click to enable audio.'
  })
}

function pauseMusic() {
  if (audioInstance.value && isPlaying.value) audioInstance.value.pause()
}

function stopMusic() {
  if (audioInstance.value) {
    audioInstance.value.pause()
    audioInstance.value.currentTime = 0
    isPlaying.value = false
  }
}

function setVolume(volume) {
  originalVolume.value = volume
  if (audioInstance.value) audioInstance.value.volume = volume
}

function duckAudio(shouldDuck) {
  if (!audioInstance.value) return
  if (shouldDuck) {
    audioInstance.value.volume = Math.max(0, originalVolume.value * 0.3)
  } else {
    audioInstance.value.volume = originalVolume.value
  }
}

export function useAudio() {
  return {
    // state
    currentStage,
    isPlaying,
    errorMessage,
    currentTrackUrl,
    // controls
    togglePlay,
    initAudio,
    // backward-compatible methods
    initBackgroundMusic,
    playMusic,
    pauseMusic,
    stopMusic,
    setVolume,
    duckAudio
  }
}

// Simple sound effect helper that uses HTMLAudio for quick effects
export function useSoundEffect(src, volume = 0.7) {
  const audio = new Audio(src)
  audio.volume = volume
  const play = () => audio.play().catch(() => {})
  const stop = () => { audio.pause(); audio.currentTime = 0 }
  return { play, stop }
}

