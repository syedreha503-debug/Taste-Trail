// One recipe shown as a photo card.
// Click the card to open the recipe, click the heart to save it.
export default function MealCard({ meal, isFav, onOpen, onToggleFav }) {
  return (
    <article className="meal-card">
      <button className="meal-card-photo" onClick={() => onOpen(meal)} aria-label={`Open ${meal.strMeal}`}>
        <img src={meal.strMealThumb} alt={meal.strMeal} loading="lazy" />
        {meal.strCategory && <span className="meal-photo-chip">{meal.strCategory}</span>}
      </button>

      <div className="meal-card-body">
        <h3 onClick={() => onOpen(meal)}>{meal.strMeal}</h3>
        <p className="meal-card-meta">
          {meal.strCategory ? `${meal.strCategory}` : ''}
          {meal.strCategory && meal.strArea ? ' · ' : ''}
          {meal.strArea || ''}
        </p>
      </div>

      <button
        className={`heart-btn ${isFav ? 'active' : ''}`}
        onClick={() => onToggleFav(meal)}
        aria-label={isFav ? `Remove ${meal.strMeal} from favourites` : `Save ${meal.strMeal} to favourites`}
        title={isFav ? 'Remove from favourites' : 'Save to favourites'}
      >
        {isFav ? '♥' : '♡'}
      </button>
    </article>
  )
}
