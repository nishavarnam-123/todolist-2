// app.js - To-Do List application logic
// Stores tasks in localStorage under key "todo_tasks_v1".

const STORAGE_KEY = 'todo_tasks_v1'

// DOM elements
const addTaskForm = document.getElementById('addTaskForm')
const taskNameInput = document.getElementById('taskName')
const taskDescInput = document.getElementById('taskDesc')
const taskPrioritySelect = document.getElementById('taskPriority')
const taskDueDateInput = document.getElementById('taskDueDate')
const tasksContainer = document.getElementById('tasks')
const filterButtons = document.querySelectorAll('.filter-btn')
const searchInput = document.getElementById('searchInput')
const totalCountEl = document.getElementById('totalCount')
const completedCountEl = document.getElementById('completedCount')
const toastEl = document.getElementById('toast')

let tasks = []
let currentFilter = 'all'
let searchQuery = ''

// Utility: generate simple id
function uid(){
  return Date.now().toString(36) + Math.random().toString(36).slice(2,8)
}

// Load tasks from localStorage
function loadTasks(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY)
    tasks = raw ? JSON.parse(raw) : []
  }catch(e){
    console.error('Failed to load tasks', e)
    tasks = []
  }
}

// Save tasks to localStorage
function saveTasks(){
  try{
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }catch(e){
    console.error('Failed to save tasks', e)
    showToast('Error saving tasks', true)
  }
}

// Show temporary toast message
function showToast(message, isError=false){
  toastEl.textContent = message
  toastEl.style.backgroundColor = isError ? 'rgba(239,68,68,0.95)' : 'rgba(10,10,20,0.9)'
  toastEl.classList.add('show')
  clearTimeout(toastEl._timeout)
  toastEl._timeout = setTimeout(()=> toastEl.classList.remove('show'), 2800)
}

// Render tasks with filters and search applied
function renderTasks(){
  tasksContainer.innerHTML = ''
  const filtered = tasks.filter(t => {
    // filter by status
    if(currentFilter === 'pending' && t.completed) return false
    if(currentFilter === 'completed' && !t.completed) return false
    if(currentFilter === 'high' && t.priority !== 'High') return false
    // search
    if(searchQuery){
      const q = searchQuery.toLowerCase()
      if(!t.name.toLowerCase().includes(q)) return false
    }
    return true
  })

  if(filtered.length === 0){
    tasksContainer.innerHTML = `<div class="no-tasks" style="color:var(--muted)">No tasks match</div>`
  }

  filtered.sort((a,b)=>{
    // incomplete tasks first, then by due date then by createdAt
    if(a.completed !== b.completed) return a.completed ? 1 : -1
    if(a.dueDate && b.dueDate) return new Date(a.dueDate) - new Date(b.dueDate)
    if(a.dueDate && !b.dueDate) return -1
    if(!a.dueDate && b.dueDate) return 1
    return b.createdAt - a.createdAt
  })

  for(const t of filtered){
    const card = document.createElement('article')
    card.className = 'task-card' + (t.priority === 'High' ? ' badge-high' : '')

    const top = document.createElement('div'); top.className='task-top'
    const left = document.createElement('div'); left.className='left-col'

    const checkbox = document.createElement('button')
    checkbox.className = 'checkbox' + (t.completed ? ' checked' : '')
    checkbox.title = t.completed ? 'Mark pending' : 'Mark completed'
    checkbox.setAttribute('aria-pressed', String(t.completed))
    checkbox.addEventListener('click', ()=> toggleComplete(t.id))
    checkbox.innerHTML = t.completed ? '✓' : ''

    const meta = document.createElement('div')
    meta.style.minWidth = 0

    const title = document.createElement('div')
    title.className = 'task-title' + (t.completed ? ' completed' : '')
    title.textContent = t.name

    const desc = document.createElement('div')
    desc.className = 'task-desc'
    desc.textContent = t.description || ''

    meta.appendChild(title)
    if(t.description) meta.appendChild(desc)

    left.appendChild(checkbox)
    left.appendChild(meta)

    const right = document.createElement('div')
    right.className = 'actions'

    const priority = document.createElement('span')
    priority.className = 'priority ' + (t.priority.toLowerCase())
    priority.textContent = t.priority

    const due = document.createElement('div')
    due.className = 'task-meta'
    if(t.dueDate){
      const dueItem = document.createElement('div')
      dueItem.className = 'meta-item'
      const d = new Date(t.dueDate)
      dueItem.textContent = 'Due ' + d.toLocaleDateString()
      due.appendChild(dueItem)
    }

    const editBtn = document.createElement('button')
    editBtn.className = 'action-btn'
    editBtn.title = 'Edit task'
    editBtn.innerHTML = '✎'
    editBtn.addEventListener('click', ()=> beginEdit(t.id))

    const delBtn = document.createElement('button')
    delBtn.className = 'action-btn'
    delBtn.title = 'Delete task'
    delBtn.innerHTML = '🗑'
    delBtn.addEventListener('click', ()=> deleteTask(t.id))

    right.appendChild(priority)
    right.appendChild(due)
    right.appendChild(editBtn)
    right.appendChild(delBtn)

    top.appendChild(left)
    top.appendChild(right)

    card.appendChild(top)

    const footer = document.createElement('div')
    footer.className = 'task-meta'
    const createdItem = document.createElement('div')
    createdItem.className = 'meta-item'
    const createdDate = new Date(t.createdAt)
    createdItem.textContent = 'Created ' + createdDate.toLocaleString()
    footer.appendChild(createdItem)
    card.appendChild(footer)

    tasksContainer.appendChild(card)
  }

  updateStats()
}

function updateStats(){
  totalCountEl.textContent = `Total: ${tasks.length}`
  const completed = tasks.filter(t=>t.completed).length
  completedCountEl.textContent = `Completed: ${completed}`
}

// Add new task
addTaskForm.addEventListener('submit', (e)=>{
  e.preventDefault()
  const name = taskNameInput.value.trim()
  if(!name){
    showToast('Please enter a task name', true)
    return
  }
  const newTask = {
    id: uid(),
    name,
    description: taskDescInput.value.trim(),
    priority: taskPrioritySelect.value || 'Medium',
    dueDate: taskDueDateInput.value || null,
    completed: false,
    createdAt: Date.now()
  }
  tasks.push(newTask)
  saveTasks()
  renderTasks()
  addTaskForm.reset()
  showToast('Task added')
})

// Toggle complete
function toggleComplete(id){
  const t = tasks.find(x=>x.id===id)
  if(!t) return
  t.completed = !t.completed
  saveTasks()
  renderTasks()
  showToast(t.completed ? 'Task completed' : 'Marked pending')
}

// Begin edit - populate form and remove the old task
function beginEdit(id){
  const tIndex = tasks.findIndex(x=>x.id===id)
  if(tIndex === -1) return
  const t = tasks[tIndex]
  // populate
  taskNameInput.value = t.name
  taskDescInput.value = t.description || ''
  taskPrioritySelect.value = t.priority || 'Medium'
  taskDueDateInput.value = t.dueDate || ''

  // remove the task so submit will create updated version
  tasks.splice(tIndex,1)
  saveTasks()
  renderTasks()
  showToast('Editing task — make changes and press Add Task')
}

// Delete with confirmation
function deleteTask(id){
  const tIndex = tasks.findIndex(x=>x.id===id)
  if(tIndex === -1) return
  const t = tasks[tIndex]
  const ok = confirm(`Delete "${t.name}"? This cannot be undone.`)
  if(!ok) return
  tasks.splice(tIndex,1)
  saveTasks()
  renderTasks()
  showToast('Task deleted')
}

// Filter buttons
filterButtons.forEach(btn=>{
  btn.addEventListener('click', ()=>{
    filterButtons.forEach(b=>b.classList.remove('active'))
    btn.classList.add('active')
    currentFilter = btn.dataset.filter
    renderTasks()
  })
})

// Search
searchInput.addEventListener('input', (e)=>{
  searchQuery = e.target.value.trim()
  renderTasks()
})

// Initialization
function init(){
  loadTasks()
  renderTasks()
}

init()

// Expose for debugging
window._todo = {tasks, saveTasks, loadTasks}
