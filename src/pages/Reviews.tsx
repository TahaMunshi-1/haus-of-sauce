import { reviews } from '../data/catalog';

export default function Reviews() {
  return (
    <main className="page">
      <header className="page-hero" data-reveal>
        <p className="eyebrow">Reviews</p>
        <h1>What’s the word</h1>
      </header>
      <div className="review-grid">
        {reviews.map((review) => (
          <blockquote key={review.quote}>
            <p>“{review.quote}”</p>
            <cite>{review.name}</cite>
          </blockquote>
        ))}
      </div>
    </main>
  );
}
