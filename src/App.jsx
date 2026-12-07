import { useEffect, useState } from 'react'
import {
  fetchAreas,
  fetchByArea,
  fetchByCategory,
  fetchCategories,
  fetchCategoryNames,
  fetchMealById,
  fetchRandomMeal,
  searchMeals,
} from './api'
import { load, save } from './storage'
import CategoryGrid from './components/CategoryGrid'
import FavouritesView from './components/FavouritesView'
import MealCard from './components/MealCard'
import MealDetail from './components/MealDetail'
import { SkeletonCategories, SkeletonGrid } from './components/Skeleton'
import Spinner from './components/Spinner'

// TasteTrail — a recipe explorer powered by the free TheMealDB API.
// Views: 'home' (categories), 'browse' (a grid of meals), 'detail' (one recipe), 'favourites'.
export default function App() {
  // Theme + favourites are remembered in the browser.
  const [dark, setDark] = useState(() => load('tastetrail-dark', false))
  const [favourites, setFavourites] = useState(() => load('tastetrail-favourites', []))

  // Data from the API.
  const [categories, setCategories] = useState([])
  const [categoryNames, setCategoryNames] = useState([])
  const [areas, setAreas] = useState([])

  // What the user is looking at right now.
  const [view, setView] = useState('home')
  const [meals, setMeals] = useState([])
  const [mealsTitle, setMealsTitle] = useState('')
  const [selectedMeal, setSelectedMeal] = useState(null)

  // Search + filters.
  const [query, setQuery] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [filterArea, setFilterArea] = useState('')

  // Loading / error states.
  const [loading, setLoading] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)
  const [surpriseLoading, setSurpriseLoading] = useState(false)
  const [error, setError] = useState('')

  // Load the category cards, filter lists and theme once when the app starts.
  useEffect(() => {
    async function loadHome() {
      setLoading(true)
      setError('')
      try {
        const [cats, names, areaList] = await Promise.all([
          fetchCategories(),
          fetchCategoryNames(),
          fetchAreas(),
        ])
        setCategories(cats)
        setCategoryNames(names)
        setAreas(areaList)
      } catch {
        setError('Could not load recipes. Check your internet and try again.')
      } finally {
        setLoading(false)
      }
    }
    loadHome()
  }, [])

  // Keep dark mode + favourites saved whenever they change.
  useEffect(() => {
    save('tastetrail-dark', dark)
    document.body.classList.toggle('dark', dark)
  }, [dark])
  useEffect(() => save('tastetrail-favourites', favourites), [favourites])

  // --- Favourites ---------------------------------------------------------
  const isFav = (meal) => favourites.some((f) => f.idMeal === meal.idMeal)

  function toggleFav(meal) {
    if (isFav(meal)) {
      setFavourites(favourites.filter((f) => f.idMeal !== meal.idMeal))
    } else {
      // Only keep the fields a card needs, so storage stays small.
      setFavourites([
        ...favourites,
        {
          idMeal: meal.idMeal,
          strMeal: meal.strMeal,
          strMealThumb: meal.strMealThumb,
          strCategory: meal.strCategory || '',
          strArea: meal.strArea || '',
        },
      ])
    }
  }

  // --- Opening a recipe ---------------------------------------------------
  async function openMeal(meal) {
    setView('detail')
    setDetailLoading(true)
    setError('')
    try {
      // Fetch the full recipe (ingredients, steps, video) by its id.
      const full = await fetchMealById(meal.idMeal)
      setSelectedMeal(full || meal)
    } catch {
      setError('Could not open that recipe. Please try again.')
      setSelectedMeal(meal)
    } finally {
      setDetailLoading(false)
    }
  }

  // --- Search + filters ---------------------------------------------------
  // The API has no single "search + filter" call, so we fetch the widest
  // matching set and narrow it down in the browser.
  async function runSearch({ q = query, category = filterCategory, area = filterArea } = {}) {
    setLoading(true)
    setError('')
    setView('browse')
    try {
      let results = []
      if (q.trim()) {
        results = await searchMeals(q.trim())
      } else if (category) {
        results = await fetchByCategory(category)
      } else if (area) {
        results = await fetchByArea(area)
      }
      if (category && q.trim()) results = results.filter((m) => m.strCategory === category)
      if (area && (q.trim() || category)) results = results.filter((m) => m.strArea === area)
      setMeals(results)
      setMealsTitle(
        q.trim()
          ? `Results for “${q.trim()}”`
          : category
            ? `${category} recipes`
            : `${area} recipes`
      )
    } catch {
      setError('Search failed. Check your internet and try again.')
      setMeals([])
    } finally {
      setLoading(false)
    }
  }

  function pickCategory(category) {
    setQuery('')
    setFilterCategory(category)
    setFilterArea('')
    runSearch({ q: '', category, area: '' })
  }

  async function surpriseMe() {
    setSurpriseLoading(true)
    setError('')
    try {
      const meal = await fetchRandomMeal()
      if (meal) openMeal(meal)
    } catch {
      setError('Could not fetch a random recipe. Please try again.')
    } finally {
      setSurpriseLoading(false)
    }
  }

  function goHome() {
    setView('home')
    setSelectedMeal(null)
    setQuery('')
    setFilterCategory('')
    setFilterArea('')
    setMeals([])
  }

  // --- Render -------------------------------------------------------------
  return (
    <div className="app">
      <header className="topbar">
        <button className="logo" onClick={goHome}>
          <span className="logo-mark">🍲</span> TasteTrail
        </button>

        <nav className="topnav">
          <button className={view === 'home' || view === 'browse' ? 'active' : ''} onClick={goHome}>
            Discover
          </button>
          <button className={view === 'favourites' ? 'active' : ''} onClick={() => { setView('favourites'); setSelectedMeal(null) }}>
            ♥ Favourites {favourites.length > 0 && <span className="count-badge">{favourites.length}</span>}
          </button>
          <button
            className="theme-toggle"
            onClick={() => setDark(!dark)}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {dark ? '☀️ Light' : '🌙 Dark'}
          </button>
        </nav>
      </header>

      <main className="main">
        {view !== 'detail' && view !== 'favourites' && (
          <section className="hero">
            <span className="hero-eyebrow">🍲 Real recipes · Free API</span>
            <h1>Find a recipe <em>you&rsquo;ll love.</em></h1>
            <p>Thousands of real recipes from around the world — search by name, or filter by cuisine.</p>

            <form
              className="search-row"
              onSubmit={(e) => { e.preventDefault(); runSearch() }}
            >
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search recipes… try “chicken”, “pasta”, “cake”"
                aria-label="Search recipes by name"
              />
              <button className="btn btn-primary" type="submit">Search</button>
            </form>

            <div className="filter-row">
              <label>
                Category
                <select
                  value={filterCategory}
                  onChange={(e) => { setFilterCategory(e.target.value) }}
                  aria-label="Filter by category"
                >
                  <option value="">All categories</option>
                  {categoryNames.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>

              <label>
                Cuisine
                <select
                  value={filterArea}
                  onChange={(e) => { setFilterArea(e.target.value) }}
                  aria-label="Filter by cuisine"
                >
                  <option value="">All cuisines</option>
                  {areas.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </label>

              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => runSearch()}
                disabled={!query.trim() && !filterCategory && !filterArea}
              >
                Apply filters
              </button>

              {(filterCategory || filterArea || query) && (
                <button
                  className="btn btn-ghost"
                  type="button"
                  onClick={() => { setQuery(''); setFilterCategory(''); setFilterArea(''); setMeals([]); setView('home') }}
                >
                  Clear ✕
                </button>
              )}
            </div>
          </section>
        )}

        {error && <div className="error-banner">⚠️ {error}</div>}

        {view === 'home' && (
          loading
            ? <SkeletonCategories />
            : <CategoryGrid
                categories={categories}
                onPickCategory={pickCategory}
                onSurprise={surpriseMe}
                surpriseLoading={surpriseLoading}
              />
        )}

        {view === 'browse' && (
          <section>
            <div className="section-head">
              <div>
                <h2>{mealsTitle || 'Recipes'}</h2>
                <p>{meals.length} recipe{meals.length === 1 ? '' : 's'} found</p>
              </div>
              <button className="btn btn-ghost" onClick={goHome}>← Back to categories</button>
            </div>

            {loading ? (
              <SkeletonGrid />
            ) : meals.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🍽️</div>
                <h2>No meals found</h2>
                <p>Try a different word, or clear the filters and browse the categories instead.</p>
                <button className="btn btn-primary" onClick={goHome}>Browse categories</button>
              </div>
            ) : (
              <div className="meal-grid">
                {meals.map((meal) => (
                  <MealCard
                    key={meal.idMeal}
                    meal={meal}
                    isFav={isFav(meal)}
                    onOpen={openMeal}
                    onToggleFav={toggleFav}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {view === 'detail' && (
          <MealDetail
            meal={selectedMeal}
            loading={detailLoading}
            isFav={selectedMeal ? isFav(selectedMeal) : false}
            onToggleFav={toggleFav}
            onBack={() => { setView(meals.length ? 'browse' : 'home'); setSelectedMeal(null) }}
          />
        )}

        {view === 'favourites' && (
          <FavouritesView favourites={favourites} onOpen={openMeal} onToggleFav={toggleFav} />
        )}
      </main>

      <footer className="footer">
        <p>Made with ♥ and real recipes from <a href="https://www.themealdb.com" target="_blank" rel="noreferrer">TheMealDB</a> — free public API, no key needed.</p>
      </footer>
    </div>
  )
}
