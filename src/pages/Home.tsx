import { useEffect } from 'react';
import { bootHausStride } from '../experience/hausStride';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { addItem } from '../redux/cartSlice';

export default function Home() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const stop = bootHausStride((quantity = 1) => {
      dispatch(addItem({ variantId: 'single', quantity }));
    });
    return stop;
  }, [dispatch]);

  return (
    <main className="stride-home">
      <canvas id="gl" aria-hidden="true" />
      <div className="carousel-dof" id="carouselDof" aria-hidden="true">
        <i className="dof-near" />
        <i className="dof-far" />
      </div>

      <section id="flavors" aria-label="Flavours">
        <div className="reveal" id="reveal" />
        <div className="rings" id="rings" />
        <div className="bits" id="bits" />
        <div className="arc" id="arc" />
        <button id="play" type="button" aria-label="Next flavour">
          <svg viewBox="0 0 18 18" fill="none" stroke="#1c1a1f" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2.5 9h12.5" />
            <path d="M10 4l5 5-5 5" />
          </svg>
        </button>
        <h1 id="title" className="disp" aria-live="polite" />
        <div id="count" className="disp" aria-hidden="true">
          02
        </div>
        <button id="auto" type="button" aria-pressed="true">
          <i>
            <svg id="autoIco" viewBox="0 0 10 10" />
          </i>
          Autoplay
        </button>
      </section>

      <section id="inside" aria-label="What's inside">
        <div className="pin">
          <div className="in-dark" id="inDark" />
          <div className="frame" id="backFrame">
            <div className="in-num disp" id="inNum">
              01
            </div>
            <div id="inBar" />
          </div>
        </div>
      </section>
      <div id="inFront" aria-hidden="false">
        <div className="frame" id="frontFrame">
          <h2 className="in-head disp" id="inHead" />
          <div className="in-icons" id="inIcons" />
          <p className="in-cap" id="inCap" />
        </div>
        <div className="storm" id="storm" />
      </div>

      <section id="shop" aria-label="Shop">
        <h2 className="shop-h disp" id="shopH">
          <span className="line">
            <span>GRAB</span>
          </span>
          <span className="line">
            <span>A BOTTLE</span>
          </span>
        </h2>
        <p className="shop-cap" id="shopCap">
          Five Haus of Sauce bottles. Same
          <br />
          table. Pick your favourite
          <br />
          (or try them all).
        </p>
        <div className="cards" id="cards" />
      </section>

      <section id="range" aria-label="Build your 3 pack">
        <div className="glow" id="glow" />
        <h2 className="rg-h disp" id="rgH">
          <span className="line">
            <span>BUILD YOUR</span>
          </span>
          <span className="line">
            <span>
              <i className="three">3</i> PACK
            </span>
          </span>
        </h2>
        <div className="thumbs" id="thumbs" />
        <button id="buy" type="button" disabled>
          <span id="buyL">Pick 3 more</span>
        </button>
      </section>
    </main>
  );
}
