import { getIngredients, getSteps } from '../api'
import Spinner from './Spinner'

// The full recipe page: a big hero photo with the title on top,
// then a sticky ingredients box beside numbered cooking steps.
export default function MealDetail({ meal, loading, isFav, onToggleFav, onBack }) {
  if (loading) return <Spinner label="Fetching the recipe…" />
  if (!meal) return null

  const ingredients = getIngredients(meal)
  const steps = getSteps(meal)

  return (
    <article className="detail">
      <button className="btn btn-ghost" onClick={onBack}>← Back to results</button>

      <div className="detail-hero">
        <img src={meal.strMealThumb} alt={meal.strMeal} />
        <div className="detail-hero-text">
          <div className="tags">
            {meal.strCategory && <span className="tag tag-accent">{meal.strCategory}</span>}
            {meal.strArea && <span className="tag">{meal.strArea}</span>}
            {meal.strTags && meal.strTags.split(',').slice(0, 2).map((t) => (
              <span key={t.trim()} className="tag">{t.trim()}</span>
            ))}
          </div>
          <h2>{meal.strMeal}</h2>
          <p>{ingredients.length} ingredients · {steps.length} steps</p>
        </div>
      </div>

      <div className="detail-actions">
        <button className={`btn ${isFav ? 'btn-fav-active' : 'btn-fav'}`} onClick={() => onToggleFav(meal)}>
          {isFav ? '♥ Saved to favourites' : '♡ Save to favourites'}
        </button>
        {meal.strYoutube && (
          <a className="btn btn-video" href={meal.strYoutube} target="_blank" rel="noreferrer">
            ▶ Watch on YouTube
          </a>
        )}
        {meal.strSource && (
          <a className="btn btn-ghost" href={meal.strSource} target="_blank" rel="noreferrer">
            Original source ↗
          </a>
        )}
      </div>

      <div className="detail-columns">
        <section className="detail-box sticky">
          <h3>Ingredients</h3>
          <p className="box-sub">Everything you need, with measures.</p>
          <ul className="ingredient-list">
            {ingredients.map((item) => (
              <li key={item.name}>
                <span>{item.name}</span>
                <strong>{item.measure}</strong>
              </li>
            ))}
          </ul>
        </section>

        <section className="detail-box">
          <h3>How to make it</h3>
          <p className="box-sub">Follow the steps in order — take your time.</p>
          <ol className="step-list">
            {steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </section>
      </div>
    </article>
  )
}
