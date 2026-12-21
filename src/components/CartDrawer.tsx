import { Link } from 'react-router';
import { CutoutImg } from './CutoutImg';
import { formatPrice, getVariant } from '../data/catalog';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import {
  closeCart,
  removeItem,
  selectCartItems,
  selectCartOpen,
  selectCartSubtotal,
  setQuantity,
} from '../redux/cartSlice';

export function CartDrawer() {
  const open = useAppSelector(selectCartOpen);
  const items = useAppSelector(selectCartItems);
  const subtotal = useAppSelector(selectCartSubtotal);
  const dispatch = useAppDispatch();

  return (
    <>
      <button
        className={`cart-backdrop ${open ? 'is-open' : ''}`}
        aria-label="Close cart"
        onClick={() => dispatch(closeCart())}
      />
      <aside className={`cart-drawer ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <div className="cart-head">
          <h2>Your table</h2>
          <button type="button" onClick={() => dispatch(closeCart())}>
            Close
          </button>
        </div>

        {items.length === 0 ? (
          <div className="cart-empty">
            <p>Your cart is empty.</p>
            <Link to="/shop" onClick={() => dispatch(closeCart())}>
              Shop the OG
            </Link>
          </div>
        ) : (
          <ul className="cart-list">
            {items.map((item) => {
              const variant = getVariant(item.variantId);
              return (
                <li key={item.key}>
                  <CutoutImg src={variant.image} alt={variant.alt} />
                  <div>
                    <p>OG Smokey BBQ Sauce</p>
                    <span>
                      {variant.name} · {formatPrice(variant.price)}
                    </span>
                    <div className="qty-row">
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(
                            setQuantity({ key: item.key, quantity: item.quantity - 1 }),
                          )
                        }
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(
                            setQuantity({ key: item.key, quantity: item.quantity + 1 }),
                          )
                        }
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="text-link"
                        onClick={() => dispatch(removeItem(item.key))}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div className="cart-foot">
          <div>
            <span>Subtotal</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>
          <Link
            to="/checkout"
            className="btn btn-solid"
            onClick={() => dispatch(closeCart())}
          >
            Checkout
          </Link>
        </div>
      </aside>
    </>
  );
}
