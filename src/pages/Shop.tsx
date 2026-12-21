import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import gsap from 'gsap';
import { formatPrice, product, type PackId } from '../data/catalog';
import { flavors, providedShots } from '../data/flavors';
import { CutoutImg } from '../components/CutoutImg';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { addItem } from '../redux/cartSlice';

export default function Shop() {
  const [query, setQuery] = useState('');
  const [pack, setPack] = useState<'all' | PackId>('all');
  const dispatch = useAppDispatch();

  const variants = useMemo(() => {
    return product.variants.filter((variant) => {
      const matchesPack = pack === 'all' || variant.id === pack;
      const haystack = `${product.name} ${product.shortDescription} ${variant.name}`.toLowerCase();
      return matchesPack && haystack.includes(query.toLowerCase());
    });
  }, [pack, query]);

  const visibleFlavors = useMemo(() => {
    const q = query.toLowerCase();
    return flavors.filter((flavor) => `${flavor.name} ${flavor.notes}`.toLowerCase().includes(q));
  }, [query]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.shop-hero, .grab-card', {
        y: 36,
        duration: 0.9,
        stagger: 0.08,
        ease: 'power3.out',
      });
    });
    return () => ctx.revert();
  }, [variants.length, visibleFlavors.length]);

  return (
    <main className="page">
      <header className="shop-hero">
        <div>
          <p className="eyebrow">Shop</p>
          <h1>Grab a bottle.</h1>
          <p>
            Haus of Sauce bottles for the table. Packs from {formatPrice(product.priceFrom)} to{' '}
            {formatPrice(product.priceTo)}.
          </p>
        </div>
        <CutoutImg src="/provided/lineup.png" alt="Haus of Sauce bottle lineup" />
      </header>

      <div className="shop-toolbar">
        <label>
          Search
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search sauces"
          />
        </label>
        <div className="filter-row" role="group" aria-label="Filter by pack">
          {(['all', 'single', '4-pack', '6-pack'] as const).map((option) => (
            <button
              key={option}
              type="button"
              className={pack === option ? 'is-active' : ''}
              onClick={() => setPack(option)}
            >
              {option === 'all'
                ? 'All packs'
                : option === 'single'
                  ? 'Single'
                  : option === '4-pack'
                    ? '4 Pack'
                    : '6 Pack'}
            </button>
          ))}
        </div>
      </div>

      {pack === 'all' && visibleFlavors.length > 0 ? (
        <div className="grab-rail flavor-rail">
          {visibleFlavors.map((flavor) => (
            <article className="grab-card" key={flavor.id} style={{ background: flavor.color }}>
              <Link to={`/product/${product.slug}?pack=single`}>
                <CutoutImg src={flavor.image} alt={flavor.name} />
              </Link>
              <div>
                <p className="eyebrow">Haus of Sauce</p>
                <h3>{flavor.name}</h3>
                <p>{flavor.notes}</p>
                <strong>{formatPrice(product.variants[0].price)}</strong>
                <button
                  type="button"
                  className="grab-add"
                  aria-label={`Add ${flavor.name} to the cart`}
                  onClick={() => dispatch(addItem({ variantId: 'single' }))}
                >
                  +
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {variants.length === 0 && visibleFlavors.length === 0 ? (
        <p className="empty-state">No sauces match that search.</p>
      ) : (
        <div className="grab-rail">
          {variants.map((variant) => (
            <article className="grab-card" key={variant.id} style={{ background: '#efe4d8' }}>
              <Link to={`/product/${product.slug}?pack=${variant.id}`}>
                <CutoutImg src={variant.image} alt={variant.alt} />
              </Link>
              <div>
                <p className="eyebrow">{variant.name}</p>
                <h3>{product.shortName}</h3>
                <p>
                  {variant.bottles} {variant.bottles === 1 ? 'bottle' : 'bottles'} · {variant.weight}
                </p>
                <strong>{formatPrice(variant.price)}</strong>
                <button
                  type="button"
                  className="grab-add"
                  aria-label={`Add ${variant.name} to the cart`}
                  onClick={() => dispatch(addItem({ variantId: variant.id }))}
                >
                  +
                </button>
              </div>
            </article>
          ))}
          {pack === 'all' ? (
            <article className="grab-card" style={{ background: '#2a2420', color: '#f0e8e0' }}>
              <CutoutImg src={providedShots.triple} alt="Haus of Sauce Craft Triple Pack" />
              <div>
                <p className="eyebrow">Craft Triple Pack</p>
                <h3>The Craft Triple Pack</h3>
                <p>Smoked Garlic Verde, Original Smoked Chili, and Mango Ghost.</p>
                <Link className="btn btn-ghost" to="/#range">
                  Build a 3 pack
                </Link>
              </div>
            </article>
          ) : null}
        </div>
      )}
    </main>
  );
}
