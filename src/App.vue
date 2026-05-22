<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { usePlayerStore } from './store/player'
import { useSpeech } from './composables/useSpeech'
import { useAudio } from './composables/useAudio'
import { useSonar } from './composables/useSonar'
import { gameLevels, getLevelById } from './data/gameLevels'
import LandingPage from './components/LandingPage.vue'

const playerStore = usePlayerStore()
const { speak, speakAndWait, startListening, stopListening, setRate } = useSpeech()
const { initBackgroundMusic, playMusic, pauseMusic, stopMusic, setVolume, duckAudio } = useAudio()
const { isSonarActive, initSonar, startSonarSweep, stopSonar, playSpatialSound } = useSonar()

const showLanding = ref(true)
const currentLevel = ref(null)
const currentNarration = ref('')
const isWaitingForResponse = ref(false)
const userResponse = ref('')
const showChoices = ref(false)
const focusedChoiceIndex = ref(0)
const isListening = ref(false)
const recognition = ref(null)
const speechRate = ref(1.0)

// Safe fallback container for level objects/sonar targets
const environmentEntities = ref({
  forest_entrance: [
    { type: 'Gate Keeper', radius: 5, angle: 0, sound: 'guardian_hum' },
    { type: 'Mystery Chest', radius: 12, angle: Math.PI / 3, sound: 'sparkle_twinkle' }
  ],
  forest_ambience: []
})

const backgroundTracks = {
  forest_entrance: '/audio/forest_ambience.mp3',
  forest_ambience: '/audio/forest_ambience.mp3',
  mystical_ambience: '/audio/mystical_ambience.mp3',
  peaceful_meadow: '/audio/peaceful_meadow.mp3',
  suspicious_bridge: '/audio/suspicious_bridge.mp3',
  cave_ambience: '/audio/cave_ambience.mp3',
  final_chamber: '/audio/final_chamber.mp3',
  victory_fanfare: '/audio/victory_fanfare.mp3'
}

const baseMusic = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'

const getHealthBar = (health) => {
  const filled = Math.max(0, Math.min(10, Math.floor(health / 10)))
  const empty = 10 - filled
  return '[' + '■'.repeat(filled) + '□'.repeat(empty) + ']'
}

const startGame = async () => {
  showLanding.value = false
  playerStore.resetGame()
  try {
    initBackgroundMusic(baseMusic, true, 0.22)
    playMusic()
  } catch (e) {
    console.warn('Background music failed to start', e)
  }
  initSonar()
  duckAudio(true)
  await loadLevel('forest_entrance')
}

const loadLevel = async (levelId) => {
  const level = getLevelById(levelId)
  if (!level) return

  currentLevel.value = level
  currentNarration.value = level.narrator
  showChoices.value = true
  isWaitingForResponse.value = true
  focusedChoiceIndex.value = 0

  duckAudio(false)
  await speakAndWait(level.narrator, speechRate.value)
  duckAudio(true)
  await speakAndWait("Press 1, 2, or 3 to select a choice. Hold Shift for Sonar Mode. Press V for voice. Press Space to repeat. Press W for status.", 0.9)
  duckAudio(false)
  playerStore.setLastNarration(level.narrator)
  playerStore.setLocation(levelId)
  playerStore.setMission(level.name)

  if (backgroundTracks[levelId]) {
    initBackgroundMusic(backgroundTracks[levelId], true, 0.3)
    playMusic()
  }
}

const handleChoice = async (choice) => {
  isWaitingForResponse.value = false
  showChoices.value = false

  playerStore.addResponse(choice.text)
  duckAudio(true)
  await speakAndWait(choice.response, speechRate.value)
  duckAudio(false)

  if (choice.heal) {
    playerStore.heal(choice.heal)
    duckAudio(true)
    await speakAndWait(`You recovered ${choice.heal} health points.`, speechRate.value)
    duckAudio(false)
  }

  if (choice.damage) {
    playerStore.takeDamage(choice.damage)
    duckAudio(true)
    await speakAndWait(`You took ${choice.damage} damage. Your health is now ${playerStore.health} percent.`, speechRate.value)
    duckAudio(false)
  }

  if (choice.next) {
    await loadLevel(choice.next)
  }
}

const repeatNarration = () => {
  if (currentNarration.value) {
    duckAudio(true)
    speak(currentNarration.value, speechRate.value)
    duckAudio(false)
  }
}

const speakCurrentChoice = (index) => {
  if (currentLevel.value?.choices && currentLevel.value.choices[index]) {
    duckAudio(true)
    speak(`Choice ${index + 1}: ${currentLevel.value.choices[index].text}`, speechRate.value)
    duckAudio(false)
  }
}

const handleSubmitResponse = async () => {
  if (userResponse.value.trim()) {
    const submittedResponse = userResponse.value.trim()
    playerStore.addResponse(submittedResponse)
    userResponse.value = ''
    duckAudio(true)
    await speakAndWait(`You said: ${submittedResponse}`, speechRate.value)
    duckAudio(false)
  }
}

const processVoiceResponse = async (transcript) => {
  if (!transcript) return

  const lowerTranscript = transcript.toLowerCase()
  if (showChoices.value && currentLevel.value?.choices) {
    const choiceKeywords = ['first', 'second', 'third', 'one', 'two', 'three', '1', '2', '3']
    for (let i = 0; i < currentLevel.value.choices.length; i++) {
      if (lowerTranscript.includes(choiceKeywords[i]) || lowerTranscript.includes((i + 1).toString())) {
        focusedChoiceIndex.value = i
        handleChoice(currentLevel.value.choices[i])
        return
      }
    }
    const choiceTexts = currentLevel.value.choices.map(c => c.text.toLowerCase())
    for (let i = 0; i < choiceTexts.length; i++) {
      if (choiceTexts[i] && lowerTranscript.includes(choiceTexts[i].substring(0, 10))) {
        focusedChoiceIndex.value = i
        handleChoice(currentLevel.value.choices[i])
        return
      }
    }
  }

  playerStore.addResponse(transcript)
  duckAudio(true)
  await speakAndWait(`You said: ${transcript}`, speechRate.value)
  duckAudio(false)
}

const startVoiceInput = () => {
  if (isListening.value) {
    stopListening(recognition.value)
    isListening.value = false
    duckAudio(true)
    speak('Voice input stopped.')
    duckAudio(false)
    return
  }

  duckAudio(true)
  speak('Listening... Please speak your choice or response.')
  duckAudio(false)
  recognition.value = startListening(async (transcript) => {
    isListening.value = false
    if (transcript) {
      await processVoiceResponse(transcript)
    }
  })
  isListening.value = true
}

const detectEntities = () => {
  const entities = environmentEntities.value[currentLevel.value?.id] || []
  if (entities.length === 0) {
    duckAudio(true)
    speak('Sonar detects nothing nearby.')
    duckAudio(false)
    return
  }

  entities.forEach(entity => {
    const direction = getDirectionFromAngle(entity.angle)
    duckAudio(true)
    speak(`${entity.type} detected at ${direction}, distance ${entity.radius} meters.`)
    duckAudio(false)
    playSpatialSound(entity.radius, entity.angle, entity.sound)
  })
}

const getDirectionFromAngle = (angle) => {
  const normalized = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
  if (normalized < Math.PI / 8 || normalized > Math.PI * 2 - Math.PI / 8) return 'directly ahead'
  if (normalized < Math.PI / 4) return 'slightly right'
  if (normalized < 3 * Math.PI / 4) return 'right side'
  if (normalized < 5 * Math.PI / 4) return 'directly behind'
  if (normalized < 7 * Math.PI / 4) return 'left side'
  return 'slightly left'
}

const speakStatus = () => {
  duckAudio(true)
  const status = `You are in the ${currentLevel.value?.name || 'unknown area'}. Health is ${playerStore.health} percent. Inventory: ${playerStore.inventory?.length || 0} items.`
  speak(status, speechRate.value)
  duckAudio(false)
}

const adjustSpeechRate = (delta) => {
  speechRate.value = Math.max(0.5, Math.min(3.0, speechRate.value + delta))
  duckAudio(true)
  speak(`Speech rate set to ${speechRate.value.toFixed(1)} times normal speed.`)
  duckAudio(false)
}

const conditionLabel = computed(() => {
  if (isSonarActive.value) return 'SONAR MODE'
  return 'NORMAL MODE'
})

// Public sample MP4 URLs (temporary demo). Replace these later with your real videos.
// Notes:
// - Use HTTPS sources and MP4 containers for best compatibility.
// - Some hosts may require additional headers/range support.
const videoUrl = computed(() => {
  if (isSonarActive.value) {
    // Simple animation/sample video for Sonar mode
    return 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'
  }

  // Simple sample video for Normal mode
  return 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'
})





const handleKeydown = async (e) => {
  if (showLanding.value) {
    if (e.code === 'Enter') {
      startGame()
    }
    return
  }

  if (e.code === 'Space') {
    e.preventDefault()
    repeatNarration()
  }

  if (e.key.toLowerCase() === 'v') {
    startVoiceInput()
  }

  if (e.shiftKey && !isSonarActive.value) {
    startSonarSweep()
    detectEntities()
    duckAudio(true)
    speak('Sonar mode activated. Release Shift to exit.')
    duckAudio(false)
  }

  if (e.key.toLowerCase() === 'w') {
    speakStatus()
  }

  if (e.key === '[' || e.key === '{') {
    adjustSpeechRate(-0.1)
  }
  if (e.key === ']' || e.key === '}') {
    adjustSpeechRate(0.1)
  }

  if (showChoices.value && currentLevel.value?.choices) {
    if (['1', '2', '3'].includes(e.key)) {
      const index = parseInt(e.key) - 1
      if (index >= 0 && index < currentLevel.value.choices.length) {
        focusedChoiceIndex.value = index
        speakCurrentChoice(index)
      }
    }
    if (e.code === 'Enter' && focusedChoiceIndex.value >= 0 && focusedChoiceIndex.value < currentLevel.value.choices.length) {
      const choice = currentLevel.value.choices[focusedChoiceIndex.value]
      if (choice) {
        handleChoice(choice)
      }
    }
  } else if (!showChoices.value && e.code === 'Enter') {
    handleSubmitResponse()
  }
}

const handleKeyup = (e) => {
  if (e.key === 'Shift' && isSonarActive.value) {
    stopSonar()
    duckAudio(true)
    speak('Sonar mode deactivated.')
    duckAudio(false)
  }
}

const hasSpokenWelcome = ref(false)

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('keyup', handleKeyup)
  initBackgroundMusic(baseMusic, true, 0.2)
  playMusic()
  duckAudio(true)

  if (showLanding.value && !hasSpokenWelcome.value) {
    duckAudio(false)
    hasSpokenWelcome.value = true
    speak('welcome to echo quest game; game for blind person; disability is not inability. click button to start', speechRate.value)
    duckAudio(true)
  }
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('keyup', handleKeyup)
  pauseMusic()
  stopSonar()
  duckAudio(false)
})
</script>

<template>
  <div class="game-container" role="main" aria-live="assertive">
    <LandingPage v-if="showLanding" @start="startGame" />

    <div v-else class="game-screen">
      <div class="environment-banner" aria-label="Current Location">
        LEVEL: {{ currentLevel?.name?.toUpperCase() || 'UNKNOWN' }}
      </div>

      <div class="status-strip" aria-label="Player Status">
        <div class="status-box">
          <span class="status-label">HEALTH:</span>
          <span class="health-bar">{{ getHealthBar(playerStore.health) }}</span>
          <span class="status-value">{{ playerStore.health }}%</span>
        </div>
        <div class="status-box">
          <span class="status-label">SCORE:</span>
          <span class="status-value">{{ playerStore.score }}</span>
        </div>
        <div class="status-box" v-if="isSonarActive">
          <span class="status-label">SONAR:</span>
          <span class="status-value">ACTIVE</span>
        </div>
      </div>

      <div class="narration-box" aria-live="polite">
        <p class="narration-text">{{ currentNarration }}</p>
      </div>

      <div v-if="showChoices" class="choices-container" role="listbox">
        <div
          v-for="(choice, index) in currentLevel?.choices" 
          :key="index"
          class="choice-btn"
          :class="{ focused: focusedChoiceIndex === index }"
          @click="handleChoice(choice)"
          tabindex="0"
          role="option"
          :aria-selected="focusedChoiceIndex === index"
        >
          {{ index + 1 }}. {{ choice.text }}
        </div>
      </div>

      <div class="response-section">
        <input
          v-model="userResponse"
          type="text"
          placeholder="Type your response or use choice buttons above..."
          class="response-input"
          @keyup.enter="handleSubmitResponse"
          aria-label="Type your response"
        />
        <button @click="handleSubmitResponse" class="submit-btn">Submit (Enter)</button>
        <button @click="startVoiceInput" class="voice-btn" :class="{ listening: isListening }">
          {{ isListening ? 'Stop' : 'Voice' }} (V)
        </button>
      </div>

      <div class="controls-row">
        <button @click="repeatNarration" class="repeat-btn">Repeat (Space)</button>
      </div>

      <div class="condition-video" aria-live="polite" aria-label="Current condition">
        <div class="condition-title">You are in:</div>
        <div class="condition-value">{{ conditionLabel }}</div>
      <div class="condition-hint" v-if="!videoUrl">
          (Video not configured—this space is ready for a tutorial/visual help.)
        </div>

      <video
        v-else
        class="condition-video-el"
        :src="videoUrl"
        controls
        playsinline
        preload="metadata"
      />
      <div class="condition-hint" v-if="videoUrl">
        (Use the video controls to play/pause.)
      </div>
      </div>
    </div>
  </div>
</template>

<style>
.game-container {
  background: #000000;
  color: #FFF9E6;
  min-height: 100vh;
  font-family: Verdana, system-ui, sans-serif;
  padding: 20px;
  box-sizing: border-box;
  line-height: 1.6;
}

.environment-banner {
  background: #00E5FF;
  color: #000;
  padding: 20px;
  text-align: center;
  border-radius: 12px;
  margin-bottom: 18px;
  font-weight: 700;
}

.status-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 18px;
}

.status-box {
  flex: 1 1 220px;
  min-width: 220px;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 12px;
  padding: 16px;
}

.status-label {
  display: block;
  font-weight: 700;
  margin-bottom: 8px;
  color: #7dd3fc;
}

.health-bar {
  display: inline-block;
  font-family: monospace;
  letter-spacing: 0.1em;
}

.narration-box {
  background: rgba(255,255,255,0.03);
  border-radius: 16px;
  padding: 18px;
  margin-bottom: 18px;
  border: 1px solid rgba(255,255,255,0.08);
}

.narration-text {
  margin: 0;
  color: #e6f0fb;
}

.choices-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 14px;
  margin-bottom: 18px;
}

.choice-btn {
  cursor: pointer;
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.08);
  padding: 18px 16px;
  background: rgba(255,255,255,0.04);
  color: #f8fbff;
  transition: transform 200ms ease, border-color 200ms ease, background 200ms ease;
}

.choice-btn:hover,
.choice-btn.focused {
  transform: translateY(-2px);
  border-color: #7dd3fc;
  background: rgba(125,211,252,0.08);
}

.response-section {
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 12px;
  align-items: center;
  margin-bottom: 18px;
}

.response-input {
  width: 100%;
  padding: 14px 16px;
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.08);
  background: rgba(255,255,255,0.04);
  color: #e6f0fb;
}

.submit-btn,
.voice-btn,
.repeat-btn {
  padding: 14px 18px;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  font-weight: 700;
  background: #0ea5e9;
  color: #031025;
  transition: transform 200ms ease, background 200ms ease;
}

.voice-btn.listening {
  background: #22c55e;
}

.submit-btn:hover,
.voice-btn:hover,
.repeat-btn:hover {
  transform: translateY(-2px);
  background: #38bdf8;
}

.controls-row {
  display: flex;
  justify-content: flex-start;
}

.condition-video {
  margin-top: 10px;
  background: rgba(125, 211, 252, 0.06);
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 14px;
  padding: 14px 16px;
}

.condition-title {
  font-weight: 800;
  color: #7dd3fc;
  margin-bottom: 6px;
}

.condition-value {
  font-weight: 900;
  letter-spacing: 0.08em;
  color: #fff;
  margin-bottom: 6px;
}

.condition-hint {
  color: rgba(255, 249, 230, 0.75);
  font-size: 0.95rem;
}

@media (max-width: 820px) {
  .response-section {
    grid-template-columns: 1fr;
  }
  .controls-row {
    justify-content: center;
  }
}

</style>