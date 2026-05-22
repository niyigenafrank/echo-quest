import { defineStore } from 'pinia'

export const usePlayerStore = defineStore('player', {
  state: () => ({
    name: 'Adventurer',
    health: 100,
    maxHealth: 100,
    currentLocation: 'forest_entrance',
    inventory: [],
    level: 1,
    score: 0,
    questProgress: 0,
    currentMission: '',
    gameStarted: false,
    lastNarration: '',
    userResponses: []
  }),
  actions: {
    takeDamage(amount) {
      this.health = Math.max(0, this.health - amount)
      if (this.health <= 0) {
        this.gameOver = true
      }
    },
    heal(amount) {
      this.health = Math.min(this.maxHealth, this.health + amount)
    },
    addToInventory(item) {
      this.inventory.push(item)
    },
    removeFromInventory(item) {
      const index = this.inventory.indexOf(item)
      if (index > -1) this.inventory.splice(index, 1)
    },
    setLocation(location) {
      this.currentLocation = location
    },
    addScore(points) {
      this.score += points
    },
    setMission(mission) {
      this.currentMission = mission
    },
    updateQuestProgress(progress) {
      this.questProgress = progress
    },
    addResponse(response) {
      this.userResponses.push({
        text: response,
        timestamp: new Date()
      })
    },
    setLastNarration(text) {
      this.lastNarration = text
    },
    resetGame() {
      this.health = this.maxHealth
      this.currentLocation = 'forest_entrance'
      this.inventory = []
      this.level = 1
      this.score = 0
      this.questProgress = 0
      this.currentMission = ''
      this.gameStarted = true
      this.userResponses = []
    }
  }
})
