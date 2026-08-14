function createCard(book, onToggle, onDelete) {
    const container = document.createElement('div')
    container.className = 'book-card card text-bg-dark p-3'
    if (book.favorite) container.classList.add('favorite-border')

    const title = document.createElement('div')
    title.className = 'book-title'
    title.textContent = book.title

    const author = document.createElement('div')
    author.className = 'book-author'
    author.textContent = `by ${book.author}`

    const meta = document.createElement('div')
    meta.className = 'meta'

    const left = document.createElement('div')
    left.appendChild(title)
    left.appendChild(author)

    const btn = document.createElement('button')
    btn.className = 'fav-btn'
    if (book.favorite) btn.classList.add('favorited')
    btn.innerHTML = `<i class="fa fa-heart"></i>`
    btn.addEventListener('click', async () => {
        const willBeFav = !Boolean(book.favorite)
        if (willBeFav) {
          container.classList.add('favorite-border')
          btn.classList.add('favorited')
        } else {
          container.classList.remove('favorite-border')
          btn.classList.remove('favorited')
        }

        if (typeof onToggle === 'function') {
          try {
            await onToggle(book)
          } catch (e) {
            if (willBeFav) {
              container.classList.remove('favorite-border')
              btn.classList.remove('favorited')
            } else {
              container.classList.add('favorite-border')
              btn.classList.add('favorited')
            }
          }
        }
    })

    const del = document.createElement('button')
    del.className = 'del-btn'
    del.innerHTML = `<i class="fa fa-trash"></i>`
    del.title = 'Delete'
    del.addEventListener('click', async () => {
      if (typeof onDelete === 'function') await onDelete(book)
    })

    meta.appendChild(left)
    const right = document.createElement('div')
    right.appendChild(btn)
    right.appendChild(del)
    meta.appendChild(right)

    container.appendChild(meta)
    const added = document.createElement('div')
    added.className = 'text-muted small'
    added.textContent = new Date(book.addedAt).toLocaleString()
    container.appendChild(added)

    return container
}

export function renderBooks(targetEl, books = [], handlers = {}) {
    targetEl.innerHTML = ''
    books.forEach((b) => {
      const card = createCard(b, handlers.onToggleFavorite, handlers.onDelete)
      targetEl.appendChild(card)
    })
}

export function sortAndFilter(books, { filterFavorites = false, sortKey = 'date-desc' } = {}) {
    let out = Array.from(books)
    if (filterFavorites) out = out.filter((b) => b.favorite)

    const byTitleAsc = (a, b) => a.title.localeCompare(b.title)
    const byDateAsc = (a, b) => a.addedAt - b.addedAt

    switch (sortKey) {
      case 'title-asc':
        out.sort(byTitleAsc)
        break
      case 'title-desc':
        out.sort((a, b) => byTitleAsc(b, a))
        break
      case 'date-asc':
        out.sort(byDateAsc)
        break
      case 'date-desc':
        out.sort((a, b) => byDateAsc(b, a))
        break
      default:
        out.sort((a, b) => b.addedAt - a.addedAt)
    }

    return out
}
