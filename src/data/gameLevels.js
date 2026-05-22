export const gameLevels = [
  {
    id: 'forest_entrance',
    name: 'Forest Entrance',
    description: 'Welcome to EchoQuest. You stand at the edge of an enchanted forest. The Echo Crystal is hidden deep within.',
    narrator: 'You find yourself at a forest entrance. Ancient trees tower above you, their leaves rustling in the wind. Somewhere in this forest lies the Echo Crystal you seek. You can hear the sound of a stream to your left and what sounds like footsteps ahead. What would you like to do?',
    choices: [
      { text: 'Follow the stream to the left', next: 'hidden_meadow', response: 'You head toward the sound of running water.' },
      { text: 'Investigate the footsteps ahead', next: 'talking_tree', response: 'You cautiously move toward the source of footsteps.' },
      { text: 'Call out to see who is there', next: 'goblin_bridge', response: 'You shout into the forest, announcing your presence.' }
    ],
    background: '/audio/forest_ambience.mp3'
  },
  {
    id: 'talking_tree',
    name: 'Talking Tree',
    description: 'A wise old tree speaks to you with ancient knowledge.',
    narrator: 'An ancient oak tree blocks your path. Its bark shifts and forms a face that speaks: \"Traveler, to pass you must answer my riddle: What has roots as nobody sees, is taller than trees...\"',
    choices: [
      { text: 'Answer: A mountain', next: 'forest_entrance', response: 'The tree considers your answer...' },
      { text: 'Answer: A secret', next: 'forest_entrance', response: 'The tree considers your answer...' },
      { text: 'Answer: An echo', next: 'cave_of_trials', response: 'The tree smiles and steps aside.' },
      { text: 'Walk away', next: 'forest_entrance', response: 'You decide not to engage with the talking tree.' }
    ],
    background: '/audio/mystical_ambience.mp3'
  },
  {
    id: 'hidden_meadow',
    name: 'Hidden Meadow',
    description: 'A peaceful meadow with magical creatures.',
    narrator: 'You discover a sunny meadow where fireflies dance in the air. A friendly sprite offers you a healing potion. Do you accept?',
    choices: [
      { text: 'Accept the healing potion', next: 'goblin_bridge', heal: 30, response: 'The sprite hands you a glowing potion.' },
      { text: 'Politely decline', next: 'goblin_bridge', response: 'You thank the sprite but continue on your way.' }
    ],
    background: '/audio/peaceful_meadow.mp3'
  },
  {
    id: 'goblin_bridge',
    name: 'Goblin Bridge',
    description: 'A rickety bridge guarded by goblins.',
    narrator: 'A stone bridge spans a deep chasm. Three goblins block your path, demanding payment. What do you do?',
    choices: [
      { text: 'Fight the goblins', next: 'cave_of_trials', damage: 20, response: 'You engage the goblins in combat.' },
      { text: 'Attempt to sneak past', next: 'cave_of_trials', damage: 10, response: 'You try to quietly slip by unnoticed.' },
      { text: 'Negotiate peacefully', next: 'cave_of_trials', response: 'You try to reason with the goblins.' }
    ],
    background: '/audio/suspicious_bridge.mp3'
  },
  {
    id: 'cave_of_trials',
    name: 'Cave of Trials',
    description: 'Ancient puzzles guard the path forward.',
    narrator: 'You enter a dark cave filled with puzzles. You must solve three riddles to proceed.',
    choices: [
      { text: 'Solve riddle one', next: 'echo_crystal_chamber', response: 'The first riddle proves challenging but you persist.' },
      { text: 'Search for clues', next: 'echo_crystal_chamber', response: 'You carefully examine the cave walls for hints.' }
    ],
    background: '/audio/cave_ambience.mp3'
  },
  {
    id: 'echo_crystal_chamber',
    name: 'Echo Crystal Chamber',
    description: 'The final chamber containing the Echo Crystal.',
    narrator: 'You have reached the inner sanctum. The Echo Crystal glows before you, but a shadowy guardian materializes. This is the final test!',
    choices: [
      { text: 'Grab the crystal and run', next: 'victory', damage: 30, response: 'You make a desperate dash for the crystal.' },
      { text: 'Stand your ground and fight', next: 'victory', damage: 50, response: 'You prepare for a final confrontation.' },
      { text: 'Use wit to outsmart the guardian', next: 'victory', response: 'You think carefully about how to proceed.' }
    ],
    background: '/audio/final_chamber.mp3'
  },
  {
    id: 'victory',
    name: 'Victory!',
    description: 'You have obtained the Echo Crystal.',
    narrator: 'Congratulations! You have claimed the Echo Crystal! The guardian nods in respect as you hold the legendary artifact. Your adventure is complete, but many mysteries remain in the world of EchoQuest.',
    choices: [
      { text: 'Play again', next: 'forest_entrance', response: 'A new adventure begins!' }
    ],
    background: '/audio/victory_fanfare.mp3'
  }
]

export const getLevelById = (id) => {
  return gameLevels.find(level => level.id === id)
}
