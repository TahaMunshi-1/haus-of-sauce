import { FormEvent, useState } from 'react';
import { Link } from 'react-router';
import { brand, formatPrice, getVariant } from '../data/catalog';
import { useAppSelector } from '../hooks/useAppDispatch';
import { selectCartItems, selectCartSubtotal } from '../redux/cartSlice';

export default function Checkout() {
  const items = useAppSelector(selectCartItems);
  const subtotal = useAppSelector(selectCartSubtotal);
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  if (items.length === 0) {
    return (
      <main className="page">
        <h1>Checkout</h1>
        <p>Your cart is empty.</p>
        <Link to="/shop" className="btn btn-solid">
          Shop the OG
        </Link>
      </main>
    );
  }

  return (
    <main className="page checkout-page">
      <header className="page-hero">
        <p className="eyebrow">Checkout prototype</p>
        <h1>Review your table.</h1>
        <p>
          This checkout is a functional prototype. Payments are not processed here.
          Complete a live order on the Haus of Sauce shop when you are ready to pay.
        </p>
      </header>

      <div className="checkout-layout">
        <form className="stack-form" onSubmit={onSubmit}>
          <label>
            Full name
            <input name="name" required />
          </label>
          <label>
            Email
            <input name="email" type="email" required />
          </label>
          <label>
            U.S. shipping address
            <input name="address" required />
          </label>
          <label>
            City
            <input name="city" required />
          </label>
          <label>
            State
            <input name="state" required />
          </label>
          <label>
            ZIP
            <input name="zip" required />
          </label>
          <button className="btn btn-solid" type="submit">
            Continue prototype checkout
          </button>
        </form>

        <aside className="checkout-summary">
          <h2>Order summary</h2>
          <ul>
            {items.map((item) => {
              const variant = getVariant(item.variantId);
              return (
                <li key={item.key}>
                  <span>
                    {variant.name} × {item.quantity}
                  </span>
                  <strong>{formatPrice(variant.price * item.quantity)}</strong>
                </li>
              );
            })}
          </ul>
          <p>
            Subtotal <strong>{formatPrice(subtotal)}</strong>
          </p>
          <p>Shipping is calculated on the live shop. Haus of Sauce currently ships only within the U.S.</p>
        </aside>
      </div>

      {submitted ? (
        <div className="checkout-notice" role="status">
          <h2>Payment not processed</h2>
          <p>
            Your details were captured in this prototype only. No charge was made and
            no order was placed. To complete a real purchase, continue on the live
            Haus of Sauce shop.
          </p>
          <a className="btn btn-solid" href={brand.liveShop} target="_blank" rel="noreferrer">
            Continue on hausofsauce.com
          </a>
        </div>
      ) : null}
    </main>
  );
}
