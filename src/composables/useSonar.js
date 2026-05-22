import { ref } from 'vue'

export function useSonar() {
  const audioContext = ref(null)
  const isSonarActive = ref(false)
  const sonarSound = ref(null)
  const panner = ref(null)

  const initSonar = () => {
    audioContext.value = new (window.AudioContext || window.webkitAudioContext)()
  }

  const createSonarSound = () => {
    if (!audioContext.value) initSonar()
    
    sonarSound.value = audioContext.value.createOscillator()
    const gainNode = audioContext.value.createGain()
    panner.value = audioContext.value.createPanner()
    
    sonarSound.value.type = 'sine'
    sonarSound.value.frequency.value = 800
    
    panner.value.panningModel = 'HRTF'
    panner.value.distanceModel = 'inverse'
    panner.value.setPosition(0, 0, 0)
    
    sonarSound.value.connect(gainNode)
    gainNode.connect(panner.value)
    panner.value.connect(audioContext.value.destination)
  }

  const startSonarSweep = () => {
    if (!sonarSound.value) createSonarSound()
    
    let angle = 0
    isSonarActive.value = true
    
    sonarSound.value.start()
    
    const sweep = setInterval(() => {
      if (!isSonarActive.value) {
        clearInterval(sweep)
        return
      }
      
      const x = Math.sin(angle)
      const z = Math.cos(angle)
      panner.value.setPosition(x, 0, z)
      angle += 0.1
      
      if (angle > Math.PI * 2) angle = 0
    }, 50)
    
    return () => clearInterval(sweep)
  }

  const stopSonar = () => {
    if (sonarSound.value) {
      sonarSound.value.stop()
      sonarSound.value = null
    }
    isSonarActive.value = false
  }

  const playSpatialSound = (radius, angle, type = 'click') => {
    if (!audioContext.value) initSonar()
    
    const oscillator = audioContext.value.createOscillator()
    const gainNode = audioContext.value.createGain()
    const panner = audioContext.value.createPanner()
    
    panner.panningModel = 'HRTF'
    panner.setPosition(
      Math.sin(angle) * radius,
      0,
      Math.cos(angle) * radius
    )
    
    if (type === 'click') {
      oscillator.type = 'square'
      oscillator.frequency.value = 1000
      gainNode.gain.value = 0.3
    } else if (type === 'chime') {
      oscillator.type = 'sine'
      oscillator.frequency.value = 1200
      gainNode.gain.value = 0.2
    }
    
    oscillator.connect(gainNode)
    gainNode.connect(panner)
    panner.connect(audioContext.value.destination)
    
    oscillator.start()
    oscillator.stop(audioContext.value.currentTime + 0.1)
  }

  return {
    isSonarActive,
    initSonar,
    startSonarSweep,
    stopSonar,
    playSpatialSound
  }
}
