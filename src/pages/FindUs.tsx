import { locations, story } from '../data/catalog';

export default function FindUs() {
  return (
    <main className="page">
      <header className="page-hero" data-reveal>
        <p className="eyebrow">Where to find us</p>
        <h1>There's room at your table too.</h1>
        <p>{story.firstBottle}</p>
      </header>
      <div className="location-grid">
        {locations.map((location) => (
          <article key={location.name}>
            <p className="eyebrow">{location.region}</p>
            <h2>{location.name}</h2>
            <p>{location.address}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
