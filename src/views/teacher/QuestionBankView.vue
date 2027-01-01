<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import GameButton from '../../components/ui/GameButton.vue'
import { api } from '../../lib/api.js'
import { GRADE_LEVELS, QUARTERS, SUBJECTS } from '../../../shared/questionBank.js'

const router = useRouter()
const questions = ref([])
const selected = ref([])
const error = ref('')
const notice = ref('')
const saving = ref(false)
const creating = ref(false)
const quizTitle = ref('Quiz from Question Database')
const showAdd = ref(false)
const filters = reactive({
  gradeLevel: '',
  subject: '',
  quarter: '',
  q: '',
})

const blankQuestion = () => ({
  prompt: '',
  choices: ['', '', '', ''],
  answer: 0,
  fact: '',
  topic: '',
  gradeLevel: 'Grade 3',
  subject: 'Filipino',
  quarter: 'Quarter 1',
  image: null,
})

const draft = ref(blankQuestion())
const selectedCount = computed(() => selected.value.length)

async function load() {
  error.value = ''
  const params = new URLSearchParams()
  if (filters.gradeLevel) params.set('gradeLevel', filters.gradeLevel)
  if (filters.subject) params.set('subject', filters.subject)
  if (filters.quarter) params.set('quarter', filters.quarter)
  if (filters.q.trim()) params.set('q', filters.q.trim())
  const query = params.toString()
  const data = await api(`/api/question-bank${query ? `?${query}` : ''}`)
  questions.value = data.questions
}

function toggle(id) {
  if (selected.value.includes(id)) selected.value = selected.value.filter((item) => item !== id)
  else selected.value = [...selected.value, id]
}

function selectVisible() {
  const ids = new Set(selected.value)
  questions.value.forEach((question) => ids.add(question.id))
  selected.value = [...ids]
}

function clearSelection() {
  selected.value = []
}

async function onImage(event) {
  const file = event.target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    draft.value.image = reader.result
  }
  reader.readAsDataURL(file)
}

async function addQuestion() {
  saving.value = true
  error.value = ''
  notice.value = ''
  try {
    const { question } = await api('/api/question-bank', { method: 'POST', body: draft.value })
    draft.value = blankQuestion()
    showAdd.value = false
    notice.value = 'Question added to the database.'
    selected.value = [...selected.value, question.id]
    await load()
  } catch (err) {
    error.value = err.message
  } finally {
    saving.value = false
  }
}

async function removeQuestion(question) {
  if (!confirm('Delete this question from the database?')) return
  try {
    await api(`/api/question-bank/${question.id}`, { method: 'DELETE' })
    selected.value = selected.value.filter((id) => id !== question.id)
    await load()
  } catch (err) {
    error.value = err.message
  }
}

async function createQuiz() {
  creating.value = true
  error.value = ''
  try {
    const { quiz } = await api('/api/quizzes/from-bank', {
      method: 'POST',
      body: { title: quizTitle.value, questionIds: selected.value },
    })
    router.push(`/teacher/quizzes/${quiz.id}`)
  } catch (err) {
    error.value = err.message
  } finally {
    creating.value = false
  }
}

watch(filters, () => {
  load().catch((err) => {
    error.value = err.message
  })
})

onMounted(async () => {
  try {
    await load()
  } catch (err) {
    error.value = err.message
  }
})
</script>

<template>
  <div class="bank">
    <div class="head">
      <div>
        <h1>Question Database</h1>
        <p>Browse questions by grade level, subject, and quarter. Select items to build a quiz.</p>
      </div>
      <GameButton @click="showAdd = !showAdd">{{ showAdd ? 'Close form' : '+ Add question' }}</GameButton>
    </div>

    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="notice" class="notice">{{ notice }}</p>

    <section v-if="showAdd" class="panel add">
      <h2>Add a new question</h2>
      <div class="meta">
        <label>Grade level
          <select v-model="draft.gradeLevel">
            <option v-for="grade in GRADE_LEVELS" :key="grade" :value="grade">{{ grade }}</option>
          </select>
        </label>
        <label>Subject
          <select v-model="draft.subject">
            <option v-for="subject in SUBJECTS" :key="subject" :value="subject">{{ subject }}</option>
          </select>
        </label>
        <label>Quarter
          <select v-model="draft.quarter">
            <option v-for="quarter in QUARTERS" :key="quarter" :value="quarter">{{ quarter }}</option>
          </select>
        </label>
      </div>
      <input v-model="draft.prompt" placeholder="Question prompt" />
      <input v-model="draft.topic" placeholder="Topic (optional)" />
      <div class="choices">
        <label v-for="(choice, index) in draft.choices" :key="index">
          <input v-model="draft.answer" type="radio" :value="index" />
          <input v-model="draft.choices[index]" :placeholder="`Choice ${index + 1}`" />
        </label>
      </div>
      <input v-model="draft.fact" placeholder="Fun fact (optional)" />
      <label class="file">
        Question image
        <input type="file" accept="image/*" @change="onImage" />
      </label>
      <img v-if="draft.image" :src="draft.image" alt="" class="thumb" />
      <GameButton :disabled="saving" @click="addQuestion">Save to database</GameButton>
    </section>

    <section class="panel filters">
      <label>Grade level
        <select v-model="filters.gradeLevel">
          <option value="">All grades</option>
          <option v-for="grade in GRADE_LEVELS" :key="grade" :value="grade">{{ grade }}</option>
        </select>
      </label>
      <label>Subject
        <select v-model="filters.subject">
          <option value="">All subjects</option>
          <option v-for="subject in SUBJECTS" :key="subject" :value="subject">{{ subject }}</option>
        </select>
      </label>
      <label>Quarter
        <select v-model="filters.quarter">
          <option value="">All quarters</option>
          <option v-for="quarter in QUARTERS" :key="quarter" :value="quarter">{{ quarter }}</option>
        </select>
      </label>
      <label>Search
        <input v-model="filters.q" placeholder="Search prompt or topic" />
      </label>
    </section>

    <section class="panel toolbar">
      <p>{{ questions.length }} shown · {{ selectedCount }} selected</p>
      <div class="toolbar-actions">
        <GameButton variant="ghost" @click="selectVisible">Select shown</GameButton>
        <GameButton variant="ghost" @click="clearSelection">Clear selection</GameButton>
      </div>
      <div class="create">
        <input v-model="quizTitle" placeholder="Quiz title" />
        <GameButton :disabled="creating || !selectedCount" @click="createQuiz">Create quiz from selected</GameButton>
      </div>
    </section>

    <p v-if="!questions.length" class="empty panel">No questions match these filters.</p>

    <article v-for="question in questions" :key="question.id" class="question panel" :class="{ on: selected.includes(question.id) }">
      <label class="pick">
        <input type="checkbox" :checked="selected.includes(question.id)" @change="toggle(question.id)" />
        <div>
          <p class="tags">{{ question.gradeLevel }} · {{ question.subject }} · {{ question.quarter }}</p>
          <h2>{{ question.prompt }}</h2>
          <ul>
            <li v-for="(choice, index) in question.choices" :key="index" :class="{ correct: index === question.answer }">
              {{ choice }}
            </li>
          </ul>
        </div>
      </label>
      <GameButton v-if="!question.seeded" variant="ghost" @click="removeQuestion(question)">Delete</GameButton>
    </article>
  </div>
</template>

<style scoped>
.bank { display: flex; flex-direction: column; gap: 0.8rem; }
.head, .toolbar, .toolbar-actions, .create { display: flex; justify-content: space-between; gap: 0.6rem; flex-wrap: wrap; align-items: center; }
.filters, .add, .toolbar, .question, .empty { padding: 0.9rem; }
.filters, .meta { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.6rem; }
.meta { grid-template-columns: repeat(3, 1fr); margin-bottom: 0.6rem; }
.add { display: flex; flex-direction: column; gap: 0.5rem; }
label { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.82rem; }
input, select {
  width: 100%;
  border: 2px solid rgba(255,255,255,0.18);
  background: rgba(0,0,0,0.28);
  color: white;
  border-radius: 12px;
  padding: 0.55rem 0.7rem;
  font: inherit;
}
.choices { display: grid; gap: 0.35rem; }
.choices label { display: grid; grid-template-columns: auto 1fr; align-items: center; }
.question { display: flex; justify-content: space-between; gap: 0.7rem; }
.question.on { border-color: var(--gold); }
.pick { display: flex; gap: 0.7rem; flex-direction: row; align-items: start; width: 100%; }
.pick input { width: auto; margin-top: 0.3rem; }
.tags { font-size: 0.78rem; color: #ffe9a8; }
.question h2 { font-size: 1.05rem; margin: 0.2rem 0 0.45rem; }
.question ul { margin: 0; padding-left: 1.1rem; }
.question li.correct { color: var(--leaf); }
.thumb { max-width: 160px; border-radius: 10px; }
.error { color: #ffb3c1; }
.notice { color: var(--leaf); }
@media (max-width: 800px) {
  .filters, .meta { grid-template-columns: 1fr; }
}
</style>
