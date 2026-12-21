import { faqs } from '../data/catalog';

export default function Faqs() {
  return (
    <main className="page">
      <header className="page-hero" data-reveal>
        <p className="eyebrow">FAQs</p>
        <h1>Everything you need to know</h1>
      </header>
      <section className="faq-list">
        {faqs.map((item) => (
          <details key={item.q}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </section>
    </main>
  );
}
