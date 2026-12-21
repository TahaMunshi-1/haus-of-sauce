import { CutoutImg } from '../components/CutoutImg';
import { story } from '../data/catalog';
import { assetUrl } from '../utils/assetUrl';

export default function Story() {
  return (
    <main className="page story-page">
      <header className="page-hero" data-reveal>
        <p className="eyebrow">About Haus of Sauce</p>
        <h1>Flavor tells a story.</h1>
        <p>Born out of tradition and innovation. There’s always room for you.</p>
      </header>

      <section className="story-editorial">
        <img src={assetUrl('/lifestyle/about-1.webp')} alt="Haus of Sauce at a farmers market" />
        <div>
          <h2>About Haus of Sauce</h2>
          <p>{story.origin}</p>
          <p>{story.farm}</p>
        </div>
      </section>

      <section className="story-editorial reverse">
        <CutoutImg
          className="product-still"
          src="/provided/bourbon.png"
          alt="Haus of Sauce Smoked Bourbon BBQ bottle"
        />
        <div>
          <h2>Born out of tradition and innovation</h2>
          <p>{story.born}</p>
          <p>{story.og}</p>
        </div>
      </section>

      <section className="story-quote">
        <blockquote>
          {story.table}
          <cite>There’s room at the table.</cite>
        </blockquote>
        <img src={assetUrl('/brand/deandre-sig.svg')} alt="DeAndre signature" />
      </section>

      <section className="story-editorial">
        <CutoutImg
          className="product-still"
          src="/provided/lineup.png"
          alt="Haus of Sauce bottle lineup"
        />
        <div>
          <h2>Made to complement, not overwhelm</h2>
          <p>
            Each sauce we craft is made to complement, not overwhelm. Whether you’re
            brushing it on ribs, tossing it over roasted vegetables, or using it as a
            dip for nuggets, it’s designed to elevate what’s already there.
          </p>
          <p>{story.firstBottle}</p>
        </div>
      </section>
    </main>
  );
}
