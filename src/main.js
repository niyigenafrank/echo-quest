import { createApp } from 'vue'
import { createPinia } from 'pinia' // Import Pinia
import App from './App.vue'

// 1. Create the Vue app instance
const app = createApp(App)

// 2. Create the Pinia instance
const pinia = createPinia()

// 3. Tell Vue to use Pinia
app.use(pinia)

// 4. Mount the app to the HTML
app.mount('#app')