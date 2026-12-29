import { useEffect, useMemo, useState } from 'react'
import './App.css'

const starterTasks = [
  { id: 1, title: 'Plan my day', completed: false },
  { id: 2, title: 'Study React fundamentals', completed: true },
  { id: 3, title: 'Build a small project', completed: false },
]

function readTasks() {
  try {
    const saved = localStorage.getItem('taskflow-tasks')
    return saved ? JSON.parse(saved) : starterTasks
  } catch {
    return starterTasks
  }
}

export default function App() {
  const [tasks, setTasks] = useState(readTasks)
  const [newTask, setNewTask] = useState('')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    localStorage.setItem('taskflow-tasks', JSON.stringify(tasks))
  }, [tasks])

  const visibleTasks = useMemo(() => {
    if (filter === 'active') return tasks.filter((task) => !task.completed)
    if (filter === 'completed') return tasks.filter((task) => task.completed)
    return tasks
  }, [tasks, filter])

  const remaining = tasks.filter((task) => !task.completed).length

  function addTask(event) {
    event.preventDefault()
    const title = newTask.trim()
    if (!title) return
    setTasks((current) => [
      { id: Date.now(), title, completed: false },
      ...current,
    ])
    setNewTask('')
  }

  function toggleTask(id) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    )
  }

  function deleteTask(id) {
    setTasks((current) => current.filter((task) => task.id !== id))
  }

  function clearCompleted() {
    setTasks((current) => current.filter((task) => !task.completed))
  }

  return (
    <main className="page">
      <section className="app-card" aria-labelledby="app-title">
        <header className="header">
          <div className="brand-mark" aria-hidden="true">✓</div>
          <p className="eyebrow">YOUR PERSONAL PRODUCTIVITY SPACE</p>
          <h1 id="app-title">TaskFlow</h1>
          <p className="subtitle">Make space for what matters.</p>
        </header>

        <form className="add-form" onSubmit={addTask}>
          <label className="sr-only" htmlFor="new-task">Add a task</label>
          <input
            id="new-task"
            value={newTask}
            onChange={(event) => setNewTask(event.target.value)}
            placeholder="What needs to get done?"
            maxLength={100}
          />
          <button type="submit" className="add-button" disabled={!newTask.trim()}>
            Add task
          </button>
        </form>

        <div className="toolbar">
          <div className="filters" aria-label="Filter tasks">
            {['all', 'active', 'completed'].map((option) => (
              <button
                key={option}
                type="button"
                className={filter === option ? 'filter active-filter' : 'filter'}
                onClick={() => setFilter(option)}
                aria-pressed={filter === option}
              >
                {option[0].toUpperCase() + option.slice(1)}
              </button>
            ))}
          </div>
          <span className="count">{remaining} left</span>
        </div>

        <ul className="task-list">
          {visibleTasks.length === 0 ? (
            <li className="empty-state">
              <span aria-hidden="true">✦</span>
              <strong>{tasks.length === 0 ? 'A fresh start!' : 'Nothing here yet'}</strong>
              <p>
                {tasks.length === 0
                  ? 'Add your first task above.'
                  : 'Try another filter or add a new task.'}
              </p>
            </li>
          ) : (
            visibleTasks.map((task) => (
              <li className="task-item" key={task.id}>
                <label className="task-label">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                  />
                  <span className="custom-check" aria-hidden="true">
                    {task.completed ? '✓' : ''}
                  </span>
                  <span className={task.completed ? 'task-title completed' : 'task-title'}>
                    {task.title}
                  </span>
                </label>
                <button
                  className="delete-button"
                  type="button"
                  onClick={() => deleteTask(task.id)}
                  aria-label={`Delete ${task.title}`}
                  title="Delete task"
                >
                  ×
                </button>
              </li>
            ))
          )}
        </ul>

        <footer className="footer">
          <span>Small steps. Big progress.</span>
          <button type="button" onClick={clearCompleted} disabled={!tasks.some((task) => task.completed)}>
            Clear completed
          </button>
        </footer>
      </section>
      <p className="page-note">Your tasks are saved automatically on this device.</p>
    </main>
  )
}
