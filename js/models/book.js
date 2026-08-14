import { initFirebase } from '../services/firebaseService.js'

initFirebase()

function getDb() {
  if (!window.firebase) throw new Error('Firebase not initialized')
  return window.firebase.firestore()
}

export default class Book {
  #docId
  #title
  #author
  #addedAt
  #favorite

  constructor({ docId, id, title, author, addedAt, favorite = false, isFavorite } = {}) {
    this.#docId = String(docId ?? id ?? '')
    this.#title = title
    this.#author = author
    this.#addedAt = addedAt || Date.now()
    this.#favorite = Boolean(favorite ?? isFavorite)
  }

  static fromFirestore(doc) {
    const data = doc.data() ?? {}
    return new Book({
      docId: doc.id,
      title: data.title,
      author: data.author,
      addedAt: data.addedAt ?? Date.now(),
      favorite: Boolean(data.favorite),
    })
  }

  static async create({ title, author }) {
    const db = getDb()
    const payload = {
      title: String(title ?? '').trim(),
      author: String(author ?? '').trim(),
      addedAt: Date.now(),
      favorite: false,
    }
    const ref = await db.collection('books').add(payload)
    const snap = await ref.get()
    return Book.fromFirestore(snap)
  }

  toPlain() {
    return {
      id: this.#docId,
      title: this.#title,
      author: this.#author,
      addedAt: this.#addedAt,
      favorite: this.#favorite,
    }
  }

  get id() {
    return this.#docId
  }

  get title() { return this.#title }
  get author() { return this.#author }
  get addedAt() { return this.#addedAt }
  get favorite() { return this.#favorite }

  async toggleFavorite() {
    this.#favorite = !this.#favorite
    const db = getDb()
    await db.collection('books').doc(this.#docId).update({ favorite: this.#favorite })
    return this.#favorite
  }

  async delete() {
    const db = getDb()
    await db.collection('books').doc(this.#docId).delete()
  }
}
