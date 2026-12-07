import { useEffect, useMemo, useState } from 'react'
import './App.css'

import Login from './components/Login'
import { getCurrentUser, logoutUser } from './api/authService'
import { getTasks, createTask, updateTask, deleteTask } from './api/taskService'

/* ---------- Constants ---------- */

const VIEWS = [
  { key: 'All', label: 'All tasks', icon: '▦' },
  { key: 'Pending', label: 'Pending', icon: '◷' },
  { key: 'Completed', label: 'Completed', icon: '✓' },
]

const PRIORITIES = ['low', 'medium', 'high']
const RANK = { high: 3, medium: 2, low: 1 }
const EMPTY_FORM = { title: '', description: '', priority: 'medium', due_date: '' }
const MAX_TITLE_LENGTH = 100

/* ---------- Helpers ---------- */

const priorityOf = (t) => t.priority || 'medium'
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

const SORTS = {
  newest: (a, b) => b.id - a.id,
  oldest: (a, b) => a.id - b.id,
  az: (a, b) => a.title.localeCompare(b.title),
  pending: (a, b) => Number(a.is_completed) - Number(b.is_completed) || b.id - a.id,
  priority: (a, b) => RANK[priorityOf(b)] - RANK[priorityOf(a)] || b.id - a.id,
  priorityAsc: (a, b) => RANK[priorityOf(a)] - RANK[priorityOf(b)] || b.id - a.id,
}

const errMsg = (err, fallback) => {
  const detail = err.response?.data?.detail

  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) return detail.map((item) => item.msg || 'Invalid input').join(', ')

  return fallback
}

// Today's date as YYYY-MM-DD in the user's local time zone
const todayISO = () => {
  const d = new Date()
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}

const isOverdue = (task, today = todayISO()) =>
  !task.is_completed && Boolean(task.due_date) && task.due_date < today

const formatDueDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

const validateTask = (formData) => {
  const title = formData.title.trim()

  if (!title) return 'Task title is required.'
  if (title.length > MAX_TITLE_LENGTH) {
    return `Task title cannot exceed ${MAX_TITLE_LENGTH} characters.`
  }

  if (formData.due_date) {
    const invalid = 'Please enter a valid due date.'

    if (!/^\d{4}-\d{2}-\d{2}$/.test(formData.due_date)) return invalid

    const [year, month, day] = formData.due_date.split('-').map(Number)
    const parsed = new Date(year, month - 1, day)

    if (
      parsed.getFullYear() !== year ||
      parsed.getMonth() !== month - 1 ||
      parsed.getDate() !== day
    ) {
      return invalid
    }
  }

  return ''
}

const greeting = (date) => {
  const h = date.getHours()

  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function ProgressRing({ value }) {
  const r = 46
  const c = 2 * Math.PI * r

  return (
    <div className="ring" role="img" aria-label={`${value}% complete`}>
      <svg viewBox="0 0 110 110">
        <circle className="ring-track" cx="55" cy="55" r={r} />
        <circle
          className="ring-fill"
          cx="55"
          cy="55"
          r={r}
          strokeDasharray={c}
          strokeDashoffset={c - (c * value) / 100}
        />
      </svg>
      <span>{value}%</span>
    </div>
  )
}

/* ---------- App ---------- */

function App() {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [currentTime, setCurrentTime] = useState(() => new Date())

  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [view, setView] = useState('All')
  const [sort, setSort] = useState('newest')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [showOverdueOnly, setShowOverdueOnly] = useState(false)

  const [quickTitle, setQuickTitle] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [formData, setFormData] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const [deleting, setDeleting] = useState(null)
  const [toast, setToast] = useState(null)

  const notify = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() })
  }

  // Keep the clock and greeting fresh
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])

  // Auto-dismiss toasts
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(t)
  }, [toast])

  // Restore the session on first load
  useEffect(() => {
    const checkAuthentication = async () => {
      if (!localStorage.getItem('access_token')) {
        setAuthLoading(false)
        return
      }
      try {
        setUser(await getCurrentUser())
      } catch {
        logoutUser()
        setUser(null)
      } finally {
        setAuthLoading(false)
      }
    }
    checkAuthentication()
  }, [])

  // Load every task once; filtering, search and sorting happen locally
  // so the stats always reflect the full list.
  const fetchTasks = async (silent = false) => {
    try {
      if (!silent) setLoading(true)
      setError('')
      const data = await getTasks({
        skip: 0,
        limit: 100,
        sort_by: 'id',
        sort_order: 'desc',
      })
      setTasks(data.items)
    } catch (err) {
      setError(errMsg(err, 'Unable to load tasks. Check your connection and try again.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) fetchTasks()
  }, [user])

  // Close any open dialog with Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setDeleting(null)
      if (!saving) closeForm()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [saving])

  const completedCount = tasks.filter((t) => t.is_completed).length
  const pendingCount = tasks.length - completedCount
  const completionRate = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0
  const counts = { All: tasks.length, Pending: pendingCount, Completed: completedCount }

  const visibleTasks = useMemo(() => {
    const q = search.trim().toLowerCase()
    const today = todayISO()

    return tasks
      .filter((t) => {
        if (view === 'Completed' && !t.is_completed) return false
        if (view === 'Pending' && t.is_completed) return false
        if (priorityFilter !== 'All' && priorityOf(t) !== priorityFilter) return false
        if (showOverdueOnly && !isOverdue(t, today)) return false
        if (!q) return true

        return (
          t.title.toLowerCase().includes(q) ||
          (t.description || '').toLowerCase().includes(q) ||
          priorityOf(t).includes(q)
        )
      })
      .sort(SORTS[sort])
  }, [tasks, search, view, sort, priorityFilter, showOverdueOnly])

  /* ----- Auth ----- */

  const handleLogin = (userData) => setUser(userData)

  const handleLogout = () => {
    logoutUser()
    setUser(null)
    setTasks([])
    setSearch('')
    setView('All')
    setSort('newest')
    setPriorityFilter('All')
    setShowOverdueOnly(false)
    closeForm()
  }

  /* ----- Task form ----- */

  function closeForm() {
    setShowForm(false)
    setEditingTask(null)
    setFormData(EMPTY_FORM)
    setFormError('')
  }

  const openCreate = () => {
    setEditingTask(null)
    setFormData(EMPTY_FORM)
    setFormError('')
    setShowForm(true)
  }

  const openEdit = (task) => {
    setEditingTask(task)
    setFormData({
      title: task.title,
      description: task.description || '',
      priority: priorityOf(task),
      due_date: task.due_date || '',
    })
    setFormError('')
    setShowForm(true)
  }

  const updateField = (field) => (e) => setFormData({ ...formData, [field]: e.target.value })

  /* ----- Task actions ----- */

  const handleQuickAdd = async (e) => {
    e.preventDefault()

    const title = quickTitle.trim()
    if (!title) return

    if (title.length > MAX_TITLE_LENGTH) {
      notify(`Task title cannot exceed ${MAX_TITLE_LENGTH} characters.`, 'error')
      return
    }

    try {
      await createTask({ title, description: null, priority: 'medium' })

      setQuickTitle('')
      setView((v) => (v === 'Completed' ? 'All' : v))
      await fetchTasks(true)
      notify('Task added')
    } catch (err) {
      notify(errMsg(err, 'Unable to add task.'), 'error')
    }
  }

  const handleSubmitTask = async (e) => {
    e.preventDefault()
    if (saving) return

    const validationError = validateTask(formData)
    if (validationError) {
      setFormError(validationError)
      return
    }

    try {
      setSaving(true)
      setFormError('')

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        priority: formData.priority,
        due_date: formData.due_date || null,
      }

      if (editingTask) {
        await updateTask(editingTask.id, { ...payload, is_completed: editingTask.is_completed })
      } else {
        await createTask(payload)
      }

      notify(editingTask ? 'Changes saved' : 'Task created')
      closeForm()
      await fetchTasks(true)
    } catch (err) {
      setFormError(errMsg(err, `Unable to ${editingTask ? 'save changes to' : 'create'} task.`))
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    const task = deleting
    setDeleting(null)
    try {
      await deleteTask(task.id)
      setTasks((prev) => prev.filter((t) => t.id !== task.id))
      notify('Task deleted')
    } catch (err) {
      notify(errMsg(err, 'Unable to delete task.'), 'error')
    }
  }

  // Optimistic toggle: update the UI first, roll back if the API fails
  const handleToggleTask = async (task) => {
    const next = !task.is_completed
    const setCompleted = (value) =>
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, is_completed: value } : t)))

    setCompleted(next)
    try {
      await updateTask(task.id, {
        title: task.title,
        description: task.description,
        priority: priorityOf(task),
        due_date: task.due_date || null,
        is_completed: next,
      })
    } catch (err) {
      setCompleted(!next)
      notify(errMsg(err, 'Unable to update task status.'), 'error')
    }
  }

  const handleClearCompleted = async () => {
    const done = tasks.filter((t) => t.is_completed)
    if (!done.length) return

    try {
      await Promise.all(done.map((t) => deleteTask(t.id)))
      notify(`Cleared ${done.length} completed ${done.length === 1 ? 'task' : 'tasks'}`)
    } catch (err) {
      notify(errMsg(err, 'Some tasks could not be cleared.'), 'error')
    } finally {
      await fetchTasks(true)
    }
  }

  /* ----- Render ----- */

  if (authLoading) return <div className="boot">Checking your session…</div>
  if (!user) return <Login onLogin={handleLogin} />

  const emptyCopy = search.trim()
    ? { title: 'No matches', body: `Nothing matches “${search.trim()}”. Try a different word.` }
    : view === 'Completed'
      ? { title: 'Nothing completed yet', body: 'Tick a task off and it will show up here.' }
      : view === 'Pending'
        ? { title: 'All caught up', body: 'No pending tasks. Add one above to keep going.' }
        : { title: 'Your list is empty', body: 'Add your first task above to get started.' }

  const today = todayISO()

  return (
    <div className="app">
      <aside className="sidebar">
        <h2 className="logo">
          Task<span>Flow</span>
        </h2>

        <p className="menu-label">Views</p>
        <nav>
          {VIEWS.map((v) => (
            <button
              key={v.key}
              type="button"
              className={`nav-item ${view === v.key ? 'active' : ''}`}
              onClick={() => setView(v.key)}
            >
              <span className="nav-icon" aria-hidden="true">{v.icon}</span>
              <span className="nav-text">{v.label}</span>
              <span className="nav-count">{counts[v.key]}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">{user.username?.charAt(0).toUpperCase() || 'U'}</div>
            <div className="profile-text">
              <strong>{user.username}</strong>
              <small>{user.email}</small>
            </div>
          </div>
          <button type="button" className="logout-button" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </aside>

      <main className="main-content">
        <section className="hero">
          <div className="hero-text">
            <h1>
              {greeting(currentTime)}, {user.username}
            </h1>

            <p className="hero-time">
              {currentTime.toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
                timeZone: 'Asia/Kolkata',
              })} IST
            </p>
            <p>
              {tasks.length === 0
                ? 'Your workspace is clear. Add a task to begin.'
                : pendingCount === 0
                  ? 'Every task is done. Nice work.'
                  : `You have ${pendingCount} ${pendingCount === 1 ? 'task' : 'tasks'} left to finish.`}
            </p>
            <div className="hero-stats">
              <div><strong>{tasks.length}</strong><span>Total</span></div>
              <div><strong>{pendingCount}</strong><span>Pending</span></div>
              <div><strong>{completedCount}</strong><span>Done</span></div>
            </div>
          </div>
          <ProgressRing value={completionRate} />
        </section>

        <section className="panel">
          <form className="quick-add" onSubmit={handleQuickAdd}>
            <input
              type="text"
              placeholder="Add a task and press Enter"
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              maxLength={MAX_TITLE_LENGTH}
              aria-label="Quick add task"
            />
            <button type="submit" className="btn btn-primary" disabled={!quickTitle.trim()}>
              Add task
            </button>
            <button type="button" className="btn btn-ghost" onClick={openCreate}>
              Add with details
            </button>
          </form>

          <div className="toolbar">
            <div className="tabs" role="tablist">
              {VIEWS.map((v) => (
                <button
                  key={v.key}
                  type="button"
                  role="tab"
                  aria-selected={view === v.key}
                  className={view === v.key ? 'tab active' : 'tab'}
                  onClick={() => setView(v.key)}
                >
                  {v.label}
                </button>
              ))}
            </div>

            <div className="toolbar-right">
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                aria-label="Filter by priority"
              >
                <option value="All">All priorities</option>
                <option value="high">High priority</option>
                <option value="medium">Medium priority</option>
                <option value="low">Low priority</option>
              </select>
              <button
                type="button"
                className={`btn ${showOverdueOnly ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setShowOverdueOnly((prev) => !prev)}
                aria-pressed={showOverdueOnly}
              >
                Overdue
              </button>
              <input
                type="search"
                className="search"
                placeholder="Search tasks"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search tasks"
              />
              <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort tasks">
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="pending">Pending first</option>
                <option value="priority">Highest priority</option>
                <option value="priorityAsc">Lowest priority</option>
                <option value="az">Title A to Z</option>
              </select>
            </div>
          </div>

          <div className="task-list">
            {loading ? (
              [0, 1, 2].map((i) => <div key={i} className="skeleton" />)
            ) : error ? (
              <div className="empty">
                <h3>Couldn’t load tasks</h3>
                <p>{error}</p>
                <button type="button" className="btn btn-primary" onClick={() => fetchTasks()}>
                  Try again
                </button>
              </div>
            ) : visibleTasks.length === 0 ? (
              <div className="empty">
                <h3>{emptyCopy.title}</h3>
                <p>{emptyCopy.body}</p>
              </div>
            ) : (
              visibleTasks.map((task) => {
                const overdue = isOverdue(task, today)

                return (
                  <article
                    className={`task-item p-${priorityOf(task)} ${task.is_completed ? 'is-done' : ''}`}
                    key={task.id}
                  >
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={task.is_completed}
                        onChange={() => handleToggleTask(task)}
                        aria-label={`Mark “${task.title}” as ${task.is_completed ? 'pending' : 'completed'}`}
                      />
                      <span className="box" aria-hidden="true" />
                    </label>

                    <div className="task-body">
                      <h3 className="task-title">{task.title}</h3>

                      {task.description && <p className="task-desc">{task.description}</p>}

                      {task.due_date && (
                        <p className={`task-due-date ${overdue ? 'overdue' : ''}`}>
                          Due: {formatDueDate(task.due_date)}
                          {overdue && ' · Overdue'}
                        </p>
                      )}
                    </div>

                    <span className={`priority-badge ${priorityOf(task)}`}>
                      {cap(priorityOf(task))}
                    </span>

                    <div className="task-actions">
                      <button type="button" className="icon-btn" onClick={() => openEdit(task)}>
                        Edit
                      </button>
                      <button type="button" className="icon-btn danger" onClick={() => setDeleting(task)}>
                        Delete
                      </button>
                    </div>
                  </article>
                )
              })
            )}
          </div>

          {!loading && !error && tasks.length > 0 && (
            <footer className="panel-footer">
              <span>
                Showing {visibleTasks.length} of {tasks.length}
              </span>
              {completedCount > 0 && (
                <button type="button" className="link-btn" onClick={handleClearCompleted}>
                  Clear {completedCount} completed
                </button>
              )}
            </footer>
          )}
        </section>
      </main>

      {showForm && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => e.target === e.currentTarget && !saving && closeForm()}
        >
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="form-title">
            <h2 id="form-title">{editingTask ? 'Edit task' : 'New task'}</h2>
            <form onSubmit={handleSubmitTask}>
              <label htmlFor="task-title">Title</label>
              <input
                id="task-title"
                type="text"
                placeholder="What needs to be done?"
                value={formData.title}
                onChange={updateField('title')}
                required
                maxLength={MAX_TITLE_LENGTH}
                autoFocus
              />
              <div className="field-hint">{formData.title.length}/{MAX_TITLE_LENGTH}</div>

              <label htmlFor="task-description">Description</label>
              <textarea
                id="task-description"
                placeholder="Add notes or details (optional)"
                value={formData.description}
                onChange={updateField('description')}
                rows={4}
              />

              <span className="field-label" id="priority-label">Priority</span>
              <div className="seg" role="radiogroup" aria-labelledby="priority-label">
                {PRIORITIES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    role="radio"
                    aria-checked={formData.priority === p}
                    className={`seg-btn ${p} ${formData.priority === p ? 'on' : ''}`}
                    onClick={() => setFormData({ ...formData, priority: p })}
                  >
                    {cap(p)}
                  </button>
                ))}
              </div>

              <div className="form-group">
                <label htmlFor="due_date">Due Date</label>
                <input
                  id="due_date"
                  type="date"
                  value={formData.due_date}
                  onChange={updateField('due_date')}
                />
              </div>

              {formError && <p className="form-error">{formError}</p>}

              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={closeForm} disabled={saving}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving || !formData.title.trim()}>
                  {saving ? 'Saving…' : editingTask ? 'Save changes' : 'Create task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleting && (
        <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && setDeleting(null)}>
          <div className="modal modal-sm" role="alertdialog" aria-modal="true">
            <h2>Delete this task?</h2>
            <p className="modal-text">“{deleting.title}” will be removed permanently.</p>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setDeleting(null)}>
                Cancel
              </button>
              <button type="button" className="btn btn-danger" onClick={confirmDelete}>
                Delete task
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div key={toast.id} className={`toast ${toast.type}`} role="status">
          {toast.message}
        </div>
      )}
    </div>
  )
}

export default App