// All calls to TheMealDB — a free public recipe API. No key needed.
// Docs: https://www.themealdb.com/api.php
const BASE = 'https://www.themealdb.com/api/json/v1/1'

async function getJson(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error('Could not reach the recipe server.')
  return res.json()
}

// Full category info: name, picture and description (for the home page cards).
export async function fetchCategories() {
  const data = await getJson(`${BASE}/categories.php`)
  return data.categories || []
}

// Just the category names (for the filter dropdown).
export async function fetchCategoryNames() {
  const data = await getJson(`${BASE}/list.php?c=list`)
  return (data.meals || []).map((m) => m.strCategory)
}

// All cuisines / areas, e.g. Indian, Italian, Mexican (for the filter dropdown).
export async function fetchAreas() {
  const data = await getJson(`${BASE}/list.php?a=list`)
  return (data.meals || []).map((m) => m.strArea)
}

// Search meals by name. Returns [] when nothing matches.
export async function searchMeals(query) {
  const data = await getJson(`${BASE}/search.php?s=${encodeURIComponent(query)}`)
  return data.meals || []
}

// Meals in one category (only basic info: id, name, picture).
export async function fetchByCategory(category) {
  const data = await getJson(`${BASE}/filter.php?c=${encodeURIComponent(category)}`)
  return data.meals || []
}

// Meals from one area / cuisine.
// Quirk in the free API: the area list and the meals spell some cuisines
// differently — the list says "Indian" but the meals say "India", so
// filter.php?a=Indian returns nothing. We try the other spelling too,
// and as a last resort scan the whole catalogue and match either spelling.
const AREA_ALIASES = {
  Indian: 'India',
  French: 'France',
  Dutch: 'Netherlands',
  Slovak: 'Slovakia',
  American: 'United States',
  Venezuelan: 'Venezuela',
  Argentine: 'Argentina',
  Norwegian: 'Norway',
}

export async function fetchByArea(area) {
  // 1. Try the area exactly as listed.
  let data = await getJson(`${BASE}/filter.php?a=${encodeURIComponent(area)}`)
  if (data.meals && data.meals.length > 0) return data.meals
  // 2. Try the spelling the meals actually use.
  const alias = AREA_ALIASES[area]
  if (alias) {
    data = await getJson(`${BASE}/filter.php?a=${encodeURIComponent(alias)}`)
    if (data.meals && data.meals.length > 0) return data.meals
  }
  // 3. Last resort: scan the whole catalogue and match either spelling.
  const all = await fetchAllMeals()
  return all.filter((m) => m.strArea === area || m.strArea === alias)
}

// The whole catalogue, fetched once (one small request per starting letter)
// and kept in memory, so area fallbacks are instant after the first use.
let allMealsCache = null
export async function fetchAllMeals() {
  if (allMealsCache) return allMealsCache
  const letters = 'abcdefghijklmnopqrstuvwxyz'.split('')
  const pages = await Promise.all(
    letters.map((letter) => getJson(`${BASE}/search.php?f=${letter}`).catch(() => ({ meals: null })))
  )
  const seen = new Set()
  const all = []
  for (const page of pages) {
    for (const meal of page.meals || []) {
      if (!seen.has(meal.idMeal)) {
        seen.add(meal.idMeal)
        all.push(meal)
      }
    }
  }
  allMealsCache = all
  return all
}

// One full meal: ingredients, instructions, video link and more.
export async function fetchMealById(id) {
  const data = await getJson(`${BASE}/lookup.php?i=${id}`)
  return (data.meals || [])[0] || null
}

// One random meal, for the "Surprise me" button.
export async function fetchRandomMeal() {
  const data = await getJson(`${BASE}/random.php`)
  return (data.meals || [])[0] || null
}

// The API stores ingredients as 20 separate fields
// (strIngredient1..20 + strMeasure1..20). Turn them into one clean list.
export function getIngredients(meal) {
  const list = []
  for (let i = 1; i <= 20; i++) {
    const name = meal[`strIngredient${i}`]
    const measure = meal[`strMeasure${i}`]
    if (name && name.trim()) {
      list.push({ name: name.trim(), measure: (measure || '').trim() })
    }
  }
  return list
}

// Split the long instruction text into readable steps.
export function getSteps(meal) {
  const text = (meal.strInstructions || '').trim()
  if (!text) return []
  // Most recipes separate steps with new lines.
  const lines = text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
  if (lines.length > 1) return lines
  // If it is one big paragraph, split it into sentences.
  return text.split(/(?<=[.!?])\s+/).filter((s) => s.length > 3)
}
