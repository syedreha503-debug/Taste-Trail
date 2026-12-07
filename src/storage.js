// Tiny helpers to save things in the browser (localStorage),
// so favourites and dark mode survive a page reload.

// Read a saved value, or use the fallback when nothing is saved yet.
export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

// Save a value under a key.
export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // If storage is full or blocked, just carry on without saving.
  }
}
