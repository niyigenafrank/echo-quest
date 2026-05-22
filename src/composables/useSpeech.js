export function useSpeech() {
  const synth = window.speechSynthesis
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition

  const speak = (text, rate = 1.0) => {
    synth.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = rate
    utterance.pitch = 1.0
    synth.speak(utterance)
  }

  const speakAndWait = (text, rate = 1.0) => {
    return new Promise((resolve) => {
      synth.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = rate
      utterance.pitch = 1.0
      utterance.onend = () => resolve()
      synth.speak(utterance)
    })
  }

  const stop = () => {
    synth.cancel()
  }

  const getVoices = () => {
    return new Promise((resolve) => {
      let voices = synth.getVoices()
      if (voices.length > 0) {
        resolve(voices)
      } else {
        synth.onvoiceschanged = () => {
          voices = synth.getVoices()
          resolve(voices)
        }
      }
    })
  }

  const startListening = (callback) => {
    if (!SpeechRecognition) {
      speak('Sorry, voice recognition is not supported in your browser.')
      callback(null)
      return null
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = 'en-US'

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.trim()
      callback(transcript)
    }

    recognition.onerror = (event) => {
      speak('Voice recognition error. Please try again.')
      callback(null)
    }

    recognition.onend = () => {
      // Recognition ended
    }

    recognition.start()
    return recognition
  }

  const stopListening = (recognition) => {
    if (recognition) {
      recognition.stop()
    }
  }

  return { speak, speakAndWait, stop, getVoices, startListening, stopListening }
}
