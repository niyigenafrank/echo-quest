<script setup>
import { defineEmits } from 'vue'
import blindImg from '../assets/blind.jpg'
import AmbientPlayer from './AmbientPlayer.vue'

const emit = defineEmits(['start'])
const handleStart = () => emit('start')
</script>

<template>
  <main class="landing" role="main" aria-labelledby="landing-title">
    <div class="container">
      <section class="left">
        <h1 id="landing-title" class="title">ECHOQUEST</h1>
        <p class="subtitle">Audio-Based Adventure Game</p>
        <p class="description">An immersive audio-first adventure designed for blind and visually impaired players — explore with sound, solve puzzles, and seek the Echo Crystal.</p>

        <div class="accent">Disability Is Not Inability</div>

        <div class="mission">
          <strong>Mission:</strong>
          <p class="mission-text">Find the Echo Crystal and restore harmony to the world of EchoQuest.</p>
        </div>

        <!-- Ambient audio player (user can control playback and fallback will try alternatives) -->
        <AmbientPlayer />

        <button class="cta" @click="handleStart" aria-label="Get started with EchoQuest">Get Started</button>
      </section>

      <figure class="right" aria-hidden="false">
        <img
          :src="blindImg"
          alt="Logo reading 'BLIND' representing accessibility focus of EchoQuest"
          class="hero"
          tabindex="0"
        />
      </figure>
    </div>
  </main>
</template>

<style scoped>
:root{
  --bg:#041018;
  --panel:#0c1622;
  --muted:#9fb2c8;
  --accent:#7dd3fc;
  --glass:rgba(255,255,255,0.03);
}

.landing{
  min-height:100vh;
  display:flex;
  align-items:center;
  justify-content:center;
  background:linear-gradient(180deg,var(--bg) 0%, #021018 100%);
  padding:28px;
  box-sizing:border-box;
  color:#e6f0fb;
}

.container{
  width:100%;
  max-width:1100px;
  display:flex;
  gap:36px;
  align-items:center;
  justify-content:space-between;
  background:linear-gradient(180deg, rgba(255,255,255,0.01), transparent);
  padding:36px;
  border-radius:14px;
  box-shadow:0 12px 40px rgba(2,6,23,0.7);
  opacity:0;
  transform:translateY(28px);
  animation: fadeInUp 700ms ease forwards;
}

.left{
  flex:1 1 520px;
  display:flex;
  flex-direction:column;
  gap:16px;
  justify-content:center;
  opacity:0;
  animation: fadeInUp 760ms ease forwards;
  animation-delay: 120ms;
}

.right{
  flex:0 0 420px;
  display:flex;
  align-items:center;
  justify-content:center;
  background:var(--glass);
  padding:18px;
  border-radius:12px;
  opacity:0;
  animation: fadeInUp 760ms ease forwards;
  animation-delay: 220ms;
}

.title{
  margin:0;
  font-size:2.6rem;
  letter-spacing:0.06em;
  color:#f8fbff;
}

.subtitle{
  margin:0;
  color:var(--muted);
  font-weight:600;
}

.description{
  margin:0;
  color:var(--muted);
  line-height:1.5;
  max-width:64ch;
}

.accent{
  margin-top:6px;
  background:var(--panel);
  padding:10px 12px;
  border-radius:10px;
  color:var(--accent);
  width:max-content;
  font-weight:700;
}

.mission{
  margin-top:8px;
  background:var(--glass);
  padding:12px;
  border-radius:10px;
  color:var(--muted);
  max-width:420px;
}

.mission-text{margin:6px 0 0 0}

.cta{
  margin-top:18px;
  padding:12px 22px;
  background:linear-gradient(90deg,#0ea5e9 0%, #38bdf8 100%);
  color:#031025;
  border:none;
  border-radius:10px;
  font-weight:700;
  cursor:pointer;
  transition:transform 200ms ease,box-shadow 200ms ease;
}
.cta:hover{transform:translateY(-4px); box-shadow:0 14px 30px rgba(14,165,233,0.22)}
.cta:focus{outline:3px solid rgba(125,211,252,0.22); outline-offset:4px}

.right{
  flex:0 0 420px;
  display:flex;
  align-items:center;
  justify-content:center;
  background:var(--glass);
  padding:18px;
  border-radius:12px;
}

.hero{
  display:block;
  width:100%;
  max-width:380px;
  height:auto;
  border-radius:10px;
  box-shadow:0 8px 28px rgba(2,6,23,0.6);
  transition:transform 420ms cubic-bezier(.2,.9,.2,1), box-shadow 420ms ease, filter 420ms ease;
  animation: float 7s ease-in-out infinite;
}

@media (prefers-reduced-motion:no-preference){
  .hero:hover, .hero:focus{
    transform:translateY(-8px) scale(1.03) rotate(-0.6deg);
    filter:brightness(1.03) saturate(1.02);
    box-shadow:0 22px 44px rgba(2,6,23,0.7);
  }
}

/* Responsive: stack vertically on small screens */
@media (max-width:880px){
  .container{flex-direction:column-reverse; gap:18px; padding:28px}
  .right{width:100%;}
  .left{align-items:center; text-align:center}
  .description{max-width:60ch}
  .mission{max-width:100%}
  .cta{width:100%; max-width:360px}
}

@keyframes fadeInUp{
  from{opacity:0; transform:translateY(28px)}
  to{opacity:1; transform:translateY(0)}
}

@keyframes float{
  0%,100%{transform:translateY(0)}
  50%{transform:translateY(-10px)}
}
</style>