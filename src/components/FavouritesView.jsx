import MealCard from './MealCard'

// The Favourites tab: every meal the user hearted, saved in localStorage.
// Removing a meal here only removes it from favourites, not from the API.
export default function FavouritesView({ favourites, onOpen, onToggleFav }) {
  if (favourites.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">♡</div>
        <h2>No favourites yet</h2>
        <p>Tap the heart on any recipe and it will wait for you here.</p>
      </div>
    )
  }

  return (
    <section>
      <div className="section-head">
        <div>
          <h2>Your favourites</h2>
          <p>{favourites.length} saved recipe{favourites.length === 1 ? '' : 's'} — tap the heart again to remove one.</p>
        </div>
      </div>

      <div className="meal-grid">
        {favourites.map((meal) => (
          <MealCard
            key={meal.idMeal}
            meal={meal}
            isFav
            onOpen={onOpen}
            onToggleFav={onToggleFav}
          />
        ))}
      </div>
    </section>
  )
}
