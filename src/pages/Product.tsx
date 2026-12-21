import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { CutoutImg } from '../components/CutoutImg';
import { assetUrl } from '../utils/assetUrl';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { addItem } from '../redux/cartSlice';
import {
  faqs,
  formatPrice,
  getVariant,
  product,
  type PackId,
} from '../data/catalog';

export default function ProductPage() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const dispatch = useAppDispatch();
  const initial = (params.get('pack') as PackId) || 'single';
  const [pack, setPack] = useState<PackId>(
    product.variants.some((variant) => variant.id === initial) ? initial : 'single',
  );
  const [qty, setQty] = useState(1);
  const variant = useMemo(() => getVariant(pack), [pack]);

  useEffect(() => {
    const next = params.get('pack') as PackId | null;
    if (next && product.variants.some((option) => option.id === next)) {
      setPack(next);
    }
  }, [params]);

  if (slug !== product.slug) {
    return (
      <main className="page">
        <h1>Sauce not found</h1>
        <Link to="/shop">Back to shop</Link>
      </main>
    );
  }

  return (
    <main className="page product-page">
      <div className="product-layout">
        <div>
          <div className="product-visual">
            <CutoutImg src={variant.image} alt={variant.alt} className="product-fallback" />
          </div>
          <div className="product-thumbs">
            {product.variants.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  setPack(option.id);
                  setParams({ pack: option.id });
                }}
                aria-label={`Show ${option.name}`}
              >
                <CutoutImg src={option.image} alt={option.alt} />
              </button>
            ))}
          </div>
        </div>
        <div className="product-info">
          <p className="eyebrow">{product.category}</p>
          <h1>{product.name}</h1>
          <p className="price-line">
            {formatPrice(variant.price)} · {variant.name} · {variant.weight}
          </p>
          <p>{product.shortDescription}</p>

          <div className="variant-row" role="group" aria-label="Choose a pack">
            {product.variants.map((option) => (
              <button
                key={option.id}
                type="button"
                className={pack === option.id ? 'is-active' : ''}
                onClick={() => {
                  setPack(option.id);
                  setParams({ pack: option.id });
                }}
              >
                {option.name}
                <span>{formatPrice(option.price)}</span>
              </button>
            ))}
          </div>

          <div className="qty-row">
            <button type="button" onClick={() => setQty((value) => Math.max(1, value - 1))}>
              −
            </button>
            <span>{qty}</span>
            <button type="button" onClick={() => setQty((value) => value + 1)}>
              +
            </button>
          </div>

          <button
            type="button"
            className="btn btn-solid"
            onClick={() => dispatch(addItem({ variantId: pack, quantity: qty }))}
          >
            Add to cart
          </button>

          <ul className="claim-row">
            {product.claims.map((claim) => (
              <li key={claim}>{claim}</li>
            ))}
          </ul>
        </div>
      </div>

      <section className="product-copy">
        <h2>Introducing the OG</h2>
        {product.description.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </section>

      <section className="ingredient-stage product-ingredients">
        <div>
          <h2>What’s in the OG</h2>
          <p>{product.ingredients}</p>
          <ul className="note-pills">
            {product.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
        <div className="ingredient-mosaic">
          <figure className="tall">
            <img src={assetUrl('/ingredients/tomato.jpg')} alt="Tomatoes" />
            <figcaption>Tomato</figcaption>
          </figure>
          <figure>
            <img src={assetUrl('/ingredients/garlic.jpg')} alt="Garlic" />
            <figcaption>Garlic</figcaption>
          </figure>
          <figure>
            <img src={assetUrl('/ingredients/ginger.jpg')} alt="Ginger" />
            <figcaption>Ginger</figcaption>
          </figure>
          <figure className="wide">
            <CutoutImg src="/provided/lineup.png" alt="Haus of Sauce bottle lineup" />
            <figcaption>The sauce</figcaption>
          </figure>
        </div>
      </section>

      <section className="faq-list">
        {faqs.slice(0, 5).map((item) => (
          <details key={item.q}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </section>

      <section className="related-band">
        <p className="eyebrow">More for the table</p>
        <h2>Other ways to bring the OG home</h2>
        <div className="pack-rail">
          {product.variants
            .filter((option) => option.id !== pack)
            .map((option) => (
              <article className="pack-stage" key={option.id}>
                <Link to={`/product/${product.slug}?pack=${option.id}`}>
                  <CutoutImg src={option.image} alt={option.alt} />
                </Link>
                <div>
                  <p className="eyebrow">{option.name}</p>
                  <h3>{product.shortName}</h3>
                  <strong>{formatPrice(option.price)}</strong>
                  <Link
                    className="btn btn-ghost"
                    to={`/product/${product.slug}?pack=${option.id}`}
                  >
                    View {option.name}
                  </Link>
                </div>
              </article>
            ))}
        </div>
      </section>
    </main>
  );
}
