// The home page: a grid of meal category cards, each with a picture
// and a short description, plus the "Surprise me" button.
export default function CategoryGrid({ categories, onPickCategory, onSurprise, surpriseLoading }) {
  return (
    <section>
      <div className="section-head">
        <div>
          <h2>Browse by category</h2>
          <p>Pick a craving — every recipe comes live from TheMealDB.</p>
        </div>
        <button className="btn btn-surprise" onClick={onSurprise} disabled={surpriseLoading}>
          {surpriseLoading ? 'Cooking something up…' : '🎲 Surprise me'}
        </button>
      </div>

      <div className="category-grid">
        {categories.map((cat) => (
          <button key={cat.idCategory} className="category-card" onClick={() => onPickCategory(cat.strCategory)}>
            <span className="img-wrap">
              <img src={cat.strCategoryThumb} alt={cat.strCategory} loading="lazy" />
            </span>
            <div className="category-card-body">
              <h3>{cat.strCategory}</h3>
              <p>{cat.strCategoryDescription.slice(0, 110)}…</p>
              <span className="category-link">Explore recipes →</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}
