<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import GameButton from '../../components/ui/GameButton.vue'
import CreatureArt from '../../components/art/CreatureArt.vue'
import { BESTIARY, getCreature } from '../../data/creatures.js'
import { api } from '../../lib/api.js'

const route = useRoute()
const router = useRouter()
const quiz = ref(null)
const error = ref('')
const saving = ref(false)
const preview = ref(null)
const activeEncounter = ref(0)
const bankOpen = ref(false)
const bankQuestions = ref([])
const bankSelected = ref([])
const bankError = ref('')

const encounter = computed(() => quiz.value?.encounters[activeEncounter.value] || null)

onMounted(async () => {
  try {
    if (route.params.id) {
      const data = await api(`/api/quizzes/${route.params.id}`)
      quiz.value = data.quiz
    } else {
      const data = await api('/api/quizzes', { method: 'POST', body: { title: 'New Adventure Quiz' } })
      quiz.value = data.quiz
      router.replace(`/teacher/quizzes/${data.quiz.id}`)
    }
  } catch (err) {
    error.value = err.message
  }
})

function addEncounter() {
  quiz.value.encounters.push({ creatureId: 'aswang', questions: [] })
  activeEncounter.value = quiz.value.encounters.length - 1
}

function removeEncounter(index) {
  quiz.value.encounters.splice(index, 1)
  activeEncounter.value = Math.max(0, activeEncounter.value - 1)
}

function addQuestion() {
  encounter.value.questions.push({
    prompt: '',
    choices: ['', '', '', ''],
    answer: 0,
    fact: '',
    topic: '',
    image: null,
  })
}

async function openBank() {
  bankError.value = ''
  bankSelected.value = []
  bankOpen.value = true
  try {
    const data = await api('/api/question-bank')
    bankQuestions.value = data.questions
  } catch (err) {
    bankError.value = err.message
  }
}

function toggleBank(id) {
  if (bankSelected.value.includes(id)) bankSelected.value = bankSelected.value.filter((item) => item !== id)
  else bankSelected.value = [...bankSelected.value, id]
}

function addFromBank() {
  const chosen = bankQuestions.value.filter((question) => bankSelected.value.includes(question.id))
  chosen.forEach((question) => {
    encounter.value.questions.push({
      prompt: question.prompt,
      choices: [...question.choices],
      answer: question.answer,
      fact: question.fact,
      topic: question.topic || question.subject,
      image: question.image,
    })
  })
  bankOpen.value = false
}

function removeQuestion(index) {
  encounter.value.questions.splice(index, 1)
}

async function onImage(question, event) {
  const file = event.target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    question.image = reader.result
  }
  reader.readAsDataURL(file)
}

async function save(status) {
  saving.value = true
  error.value = ''
  try {
    const { quiz: saved } = await api(`/api/quizzes/${quiz.value.id}`, {
      method: 'PUT',
      body: { ...quiz.value, status },
    })
    quiz.value = saved
  } catch (err) {
    error.value = err.message
  } finally {
    saving.value = false
  }
}

async function launch() {
  await save('ready')
  if (error.value) return
  try {
    const { session } = await api(`/api/quizzes/${quiz.value.id}/launch`, { method: 'POST' })
    router.push(`/teacher/sessions/${session.id}`)
  } catch (err) {
    error.value = err.message
  }
}
</script>

<template>
  <div v-if="quiz" class="editor">
    <div class="head">
      <input v-model="quiz.title" class="title" />
      <div class="head-actions">
        <GameButton variant="ghost" :disabled="saving" @click="save('draft')">Save draft</GameButton>
        <GameButton :disabled="saving" @click="save('ready')">Save as ready</GameButton>
        <GameButton variant="soft" :disabled="saving" @click="launch">Launch game</GameButton>
      </div>
    </div>
    <textarea v-model="quiz.description" rows="2" placeholder="Short description for students" />
    <p v-if="error" class="error">{{ error }}</p>

    <div class="layout">
      <aside class="monsters panel">
        <h2>Monsters</h2>
        <button
          v-for="(item, index) in quiz.encounters"
          :key="index"
          type="button"
          class="monster"
          :class="{ on: index === activeEncounter }"
          @click="activeEncounter = index"
        >
          <div class="art"><CreatureArt :art="getCreature(item.creatureId)?.art || item.creatureId" /></div>
          <div>
            <strong>{{ getCreature(item.creatureId)?.name }}</strong>
            <span>{{ item.questions.length }} questions</span>
          </div>
        </button>
        <GameButton variant="ghost" @click="addEncounter">+ Add monster</GameButton>
      </aside>

      <section v-if="encounter" class="questions panel">
        <div class="encounter-head">
          <label>
            Monster
            <select v-model="encounter.creatureId">
              <option v-for="creature in BESTIARY" :key="creature.id" :value="creature.id">
                {{ creature.name }}
              </option>
            </select>
          </label>
          <GameButton variant="ghost" @click="removeEncounter(activeEncounter)">Remove monster</GameButton>
        </div>

        <article v-for="(question, qIndex) in encounter.questions" :key="qIndex" class="question">
          <div class="q-head">
            <strong>Question {{ qIndex + 1 }}</strong>
            <div>
              <button type="button" @click="preview = question">Preview</button>
              <button type="button" @click="removeQuestion(qIndex)">Delete</button>
            </div>
          </div>
          <input v-model="question.prompt" placeholder="Question prompt" />
          <input v-model="question.topic" placeholder="Topic (optional)" />
          <div class="choices">
            <label v-for="(choice, cIndex) in question.choices" :key="cIndex">
              <input v-model="question.answer" type="radio" :value="cIndex" />
              <input v-model="question.choices[cIndex]" :placeholder="`Choice ${cIndex + 1}`" />
            </label>
          </div>
          <input v-model="question.fact" placeholder="Fun fact shown after answering" />
          <label class="file">
            Question image
            <input type="file" accept="image/*" @change="onImage(question, $event)" />
          </label>
          <img v-if="question.image" :src="question.image" alt="" class="thumb" />
        </article>

        <div class="q-actions">
          <GameButton @click="addQuestion">+ Add question</GameButton>
          <GameButton variant="soft" @click="openBank">Add from Question Database</GameButton>
        </div>
      </section>
    </div>

    <div v-if="bankOpen" class="preview-overlay" @click.self="bankOpen = false">
      <div class="preview panel bank-picker">
        <h3>Add from Question Database</h3>
        <p v-if="bankError" class="error">{{ bankError }}</p>
        <label v-for="question in bankQuestions" :key="question.id" class="bank-item">
          <input type="checkbox" :checked="bankSelected.includes(question.id)" @change="toggleBank(question.id)" />
          <span>
            <small>{{ question.gradeLevel }} · {{ question.subject }} · {{ question.quarter }}</small>
            {{ question.prompt }}
          </span>
        </label>
        <div class="head-actions">
          <GameButton :disabled="!bankSelected.length" @click="addFromBank">Add selected</GameButton>
          <GameButton variant="ghost" @click="bankOpen = false">Cancel</GameButton>
        </div>
      </div>
    </div>

    <div v-if="preview" class="preview-overlay" @click.self="preview = null">
      <div class="preview panel">
        <h3>Preview</h3>
        <img v-if="preview.image" :src="preview.image" alt="" />
        <p>{{ preview.prompt || 'Untitled question' }}</p>
        <ul>
          <li v-for="(choice, index) in preview.choices" :key="index" :class="{ correct: index === preview.answer }">
            {{ choice || `Choice ${index + 1}` }}
          </li>
        </ul>
        <GameButton @click="preview = null">Close</GameButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
.editor { display: flex; flex-direction: column; gap: 0.8rem; }
.head { display: flex; justify-content: space-between; gap: 0.7rem; flex-wrap: wrap; }
.title, textarea, input, select {
  width: 100%;
  border: 2px solid rgba(255,255,255,0.18);
  background: rgba(0,0,0,0.28);
  color: white;
  border-radius: 12px;
  padding: 0.6rem 0.75rem;
  font: inherit;
}
.title { font-family: var(--font-display); font-size: 1.5rem; }
.head-actions { display: flex; flex-wrap: wrap; gap: 0.4rem; }
.layout { display: grid; grid-template-columns: 240px 1fr; gap: 0.8rem; }
.monsters, .questions { padding: 0.9rem; display: flex; flex-direction: column; gap: 0.55rem; }
.monster {
  display: flex; gap: 0.5rem; align-items: center; text-align: left;
  padding: 0.4rem; border-radius: 12px; border: 2px solid transparent;
}
.monster.on { border-color: var(--gold); background: rgba(255,201,77,0.12); }
.art { width: 42px; height: 46px; }
.monster span { display: block; font-size: 0.75rem; opacity: 0.7; }
.encounter-head, .q-head { display: flex; justify-content: space-between; gap: 0.5rem; align-items: end; }
.question { display: flex; flex-direction: column; gap: 0.4rem; padding: 0.7rem; border-radius: 14px; background: rgba(0,0,0,0.22); }
.choices { display: grid; gap: 0.35rem; }
.choices label { display: grid; grid-template-columns: auto 1fr; gap: 0.4rem; align-items: center; }
.thumb, .preview img { max-width: 180px; border-radius: 10px; }
.preview-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.55);
  display: grid; place-items: center; z-index: 20; padding: 1rem;
}
.preview { width: min(460px, 100%); padding: 1rem; display: flex; flex-direction: column; gap: 0.6rem; }
.q-actions { display: flex; flex-wrap: wrap; gap: 0.4rem; }
.bank-picker { width: min(640px, 100%); max-height: 80dvh; overflow: auto; }
.bank-item { display: grid; grid-template-columns: auto 1fr; gap: 0.5rem; align-items: start; padding: 0.4rem 0; }
.bank-item small { display: block; opacity: 0.75; }
.preview li { padding: 0.4rem 0.6rem; border-radius: 10px; background: rgba(255,255,255,0.08); }
.preview li.correct { background: rgba(74,208,124,0.28); }
.error { color: #ffb3c1; }
@media (max-width: 800px) {
  .layout { grid-template-columns: 1fr; }
}
</style>
