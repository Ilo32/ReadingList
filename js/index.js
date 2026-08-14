import Book from './models/book.js'
import { renderBooks, sortAndFilter } from './ui.js'
import { initFirebase } from './services/firebaseService.js'

initFirebase()

const booksGrid = document.getElementById('books-grid')
const filterFavoritesEl = document.getElementById('filter-favorites')
const sortSelectEl = document.getElementById('sort-select')
const addForm = document.getElementById('add-form')

let booksCache = []

function applyFiltersAndRender() {
  const filterFavorites = Boolean(filterFavoritesEl?.checked)
  const sortKey = sortSelectEl?.value || 'date-desc'
  const out = sortAndFilter(booksCache, { filterFavorites, sortKey })
  renderBooks(booksGrid, out, {
    onToggleFavorite: async (book) => {
      await book.toggleFavorite()
      const idx = booksCache.findIndex((b) => b.id === book.id)
      if (idx !== -1) booksCache[idx] = book
      applyFiltersAndRender()
    },
    onDelete: async (book) => {
      await book.delete()
      booksCache = booksCache.filter((b) => b.id !== book.id)
      applyFiltersAndRender()
    },
  })
}

async function refresh() {
  const db = window.firebase.firestore()
  const snap = await db.collection('books').orderBy('addedAt', 'desc').get()
  booksCache = snap.docs.map((d) => Book.fromFirestore(d))
  applyFiltersAndRender()
}

filterFavoritesEl?.addEventListener('change', () => applyFiltersAndRender())
sortSelectEl?.addEventListener('change', () => applyFiltersAndRender())

addForm?.addEventListener('submit', async (ev) => {
  ev.preventDefault()
  const title = addForm.querySelector('#title')?.value
  const author = addForm.querySelector('#author')?.value
  if (!title || !author) return
  try {
    const newBook = await Book.create({ title, author })
    booksCache.unshift(newBook)
    applyFiltersAndRender()
    const modalEl = document.getElementById('addBookModal')
    const bs = window.bootstrap?.Modal?.getInstance(modalEl) || new window.bootstrap.Modal(modalEl)
    bs.hide()
    addForm.reset()
  } catch (e) {
    console.error('Failed to add book', e)
  }
})

refresh()
