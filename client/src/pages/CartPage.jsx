import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Layers,
  Minus,
  PackageCheck,
  Plus,
  ReceiptText,
  ShoppingCart,
  Trash2,
} from 'lucide-react'
import { SLOT_BY_KEY, formatUSD, getSlotForPart, parsePrice } from '@shared/buildEngine.js'
import { useCart } from '../context/CartContext.jsx'
import { usePageContext } from '../context/AgentContext.jsx'
import PageHeader from '../components/PageHeader.jsx'
import PartVisual from '../components/PartVisual.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import './CartPage.css'

export default function CartPage() {
  const {
    lines,
    itemCount,
    subtotal,
    updateQty,
    removeEntry,
    clearCart,
  } = useCart()
  const [confirmClear, setConfirmClear] = useState(false)
  const [confirmCheckout, setConfirmCheckout] = useState(false)
  const [order, setOrder] = useState(null)

  const lineCount = lines.length

  usePageContext({
    page: 'cart',
    pageLabel: 'Cart',
    itemCount,
    lineCount,
    subtotal,
    items: lines.map((line) => (line.kind === 'part'
      ? { kind: 'part', name: line.part.name, qty: line.qty, total: line.total }
      : { kind: 'build', name: line.name, parts: line.parts.length, total: line.total })),
    suggestions: [
      'What should I check before buying?',
      'Which games and software does my build suit?',
      'Review my current build',
    ],
  })

  function placeDemoOrder() {
    if (!lines.length) return
    const snapshot = lines.map((line) => (line.kind === 'part'
      ? { key: line.id, kind: 'part', name: line.part.name, qty: line.qty, total: line.total }
      : { key: line.id, kind: 'build', name: line.name, qty: 1, total: line.total, partCount: line.parts.length }))
    setOrder({
      ref: `FRG-${Date.now().toString(36).toUpperCase()}`,
      items: snapshot,
      itemCount,
      subtotal,
      placedAt: new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }),
    })
    setConfirmCheckout(false)
    clearCart()
  }

  function handleClear() {
    clearCart()
    setConfirmClear(false)
  }

  return (
    <>
      <PageHeader
        compact
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Cart' }]}
        eyebrow="Cart"
        title="Your cart,"
        accent="ready to review."
        description="Buy individual demo components or add a complete compatibility-checked PC build as one package. Prices are fictional demo amounts and checkout is a local simulation."
        meta={(
          <>
            <strong>{itemCount} {itemCount === 1 ? 'item' : 'items'} in cart</strong>
            Demo subtotal {formatUSD(subtotal)} · No real payment is processed
          </>
        )}
      />

      <section className="page-section cart-page">
        <div className="page-container">
          {order && (
            <section className="cart-order panel" aria-labelledby="cart-order-title">
              <div className="cart-order__head">
                <span className="cart-order__icon" aria-hidden="true"><PackageCheck size={22} /></span>
                <div>
                  <p className="eyebrow">Demo order confirmed</p>
                  <h2 id="cart-order-title">Your demo order is recorded</h2>
                  <p>
                    Reference <strong>{order.ref}</strong> · {order.placedAt} · {order.itemCount} {order.itemCount === 1 ? 'item' : 'items'} · {formatUSD(order.subtotal)}
                  </p>
                </div>
              </div>
              <ul className="cart-order__items">
                {order.items.map((item) => (
                  <li key={item.key}>
                    <span>
                      <strong>{item.name}</strong>
                      {item.kind === 'build' ? ` · Complete PC package (${item.partCount} parts)` : ` · Single component × ${item.qty}`}
                    </span>
                    <span>{formatUSD(item.total)}</span>
                  </li>
                ))}
              </ul>
              <div className="notice notice--warning">
                <ReceiptText size={16} aria-hidden="true" />
                <p>
                  No payment was processed, no order was sent, and nothing will ship. This confirmation only simulates the buying flow using fictional demo parts and prices.
                </p>
              </div>
              <div className="cart-order__actions">
                <Link className="btn btn--primary btn--sm" to="/products">
                  Continue browsing <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link className="btn btn--secondary btn--sm" to="/budget">Plan another build</Link>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setOrder(null)}>
                  Dismiss confirmation
                </button>
              </div>
            </section>
          )}

          {!order && lineCount === 0 && (
            <div className="cart-empty panel">
              <span className="cart-empty__icon" aria-hidden="true"><ShoppingCart size={24} /></span>
              <h2>Your cart is empty</h2>
              <p>
                Add a single component from the catalog, or use the Budget finder and PC Builder to add a complete checked build as one package.
              </p>
              <div className="cart-empty__actions">
                <Link className="btn btn--primary btn--sm" to="/products">
                  Browse components <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link className="btn btn--secondary btn--sm" to="/budget">Find a plan by budget</Link>
                <Link className="btn btn--ghost btn--sm" to="/builder">Open PC Builder</Link>
              </div>
            </div>
          )}

          {!order && lineCount > 0 && (
            <div className="cart-layout">
              <div className="cart-lines">
                <div className="cart-lines__head">
                  <h2>Cart items</h2>
                  <span className="tag">{lineCount} {lineCount === 1 ? 'line' : 'lines'}</span>
                </div>

                {lines.map((line) => (
                  line.kind === 'part' ? (
                    <article className="cart-line cart-line--part" key={line.id}>
                      <Link className="cart-line__thumb" to={`/products/part/${line.part.id}`} aria-label={`View ${line.part.name}`}>
                        <PartVisual product={line.part} size="sm" />
                      </Link>
                      <div className="cart-line__info">
                        <span className="cart-line__kind">{line.part.category} · Single component</span>
                        <h3><Link to={`/products/part/${line.part.id}`}>{line.part.name}</Link></h3>
                        <p>{line.part.specs}</p>
                        <span className="cart-line__unit">{formatUSD(line.unitPrice)} demo price each</span>
                      </div>
                      <div className="cart-line__side">
                        <strong>{formatUSD(line.total)}</strong>
                        <div className="cart-qty" role="group" aria-label={`Quantity for ${line.part.name}`}>
                          <button
                            type="button"
                            onClick={() => updateQty(line.id, line.qty - 1)}
                            aria-label={`Decrease quantity of ${line.part.name}`}
                          >
                            <Minus size={14} aria-hidden="true" />
                          </button>
                          <span aria-live="polite">{line.qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(line.id, line.qty + 1)}
                            disabled={line.qty >= 10}
                            aria-label={`Increase quantity of ${line.part.name}`}
                          >
                            <Plus size={14} aria-hidden="true" />
                          </button>
                        </div>
                        <button
                          type="button"
                          className="cart-line__remove"
                          onClick={() => removeEntry(line.id)}
                          aria-label={`Remove ${line.part.name} from cart`}
                        >
                          <Trash2 size={14} aria-hidden="true" /> Remove
                        </button>
                      </div>
                    </article>
                  ) : (
                    <article className="cart-line cart-line--build" key={line.id}>
                      <div className="cart-line__build-head">
                        <span className="cart-line__kind"><Layers size={13} aria-hidden="true" /> Complete PC build · {line.useCaseLabel}</span>
                        <h3>{line.name}</h3>
                        <p>{line.strategyName} · {line.parts.length} parts · Demo package price {formatUSD(line.total)}</p>
                      </div>
                      <ul className="cart-build-parts">
                        {line.parts.map((part) => {
                          const slot = getSlotForPart(part)
                          return (
                            <li key={part.id}>
                              <span className="cart-build-parts__slot">{SLOT_BY_KEY[slot]?.label ?? part.category}</span>
                              <Link to={`/products/part/${part.id}`}>{part.name}</Link>
                              <span className="cart-build-parts__price">{formatUSD(parsePrice(part.price))}</span>
                            </li>
                          )
                        })}
                      </ul>
                      <div className="cart-line__build-foot">
                        <span><CheckCircle2 size={14} aria-hidden="true" /> Added as one complete, compatibility-checked build package</span>
                        <div className="cart-line__build-actions">
                          <strong>{formatUSD(line.total)}</strong>
                          <button
                            type="button"
                            className="cart-line__remove"
                            onClick={() => removeEntry(line.id)}
                            aria-label={`Remove ${line.name} from cart`}
                          >
                            <Trash2 size={14} aria-hidden="true" /> Remove
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                ))}
              </div>

              <aside className="cart-summary panel" aria-label="Cart summary">
                <p className="eyebrow">Demo summary</p>
                <h2>Order total</h2>
                <dl className="cart-summary__rows">
                  <div><dt>Items</dt><dd>{itemCount}</dd></div>
                  <div><dt>Subtotal</dt><dd>{formatUSD(subtotal)}</dd></div>
                  <div><dt>Shipping &amp; tax</dt><dd>Not calculated</dd></div>
                  <div className="cart-summary__total"><dt>Demo total</dt><dd>{formatUSD(subtotal)}</dd></div>
                </dl>
                <button type="button" className="btn btn--primary cart-summary__checkout" onClick={() => setConfirmCheckout(true)}>
                  <CreditCard size={16} aria-hidden="true" /> Demo checkout
                </button>
                <button type="button" className="btn btn--ghost btn--sm cart-summary__clear" onClick={() => setConfirmClear(true)}>
                  Clear cart
                </button>
                <p className="cart-summary__note">
                  Demo checkout simulates placing an order. No payment details are requested, no payment is taken, and nothing ships. All parts, prices, and availability are fictional sample data.
                </p>
                <div className="cart-summary__links">
                  <Link to="/products">Keep browsing components</Link>
                  <Link to="/budget">Open Budget finder</Link>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>

      <ConfirmDialog
        open={confirmCheckout}
        title="Place this demo order?"
        description={`This simulates checking out ${itemCount} ${itemCount === 1 ? 'item' : 'items'} for ${formatUSD(subtotal)}. No payment details are requested, no charge is made, and nothing will ship.`}
        confirmLabel="Place demo order"
        cancelLabel="Back to cart"
        onConfirm={placeDemoOrder}
        onCancel={() => setConfirmCheckout(false)}
      />

      <ConfirmDialog
        open={confirmClear}
        title="Clear your cart?"
        description="This removes every single component and complete build package from your cart on this device."
        confirmLabel="Clear cart"
        cancelLabel="Keep items"
        tone="danger"
        onConfirm={handleClear}
        onCancel={() => setConfirmClear(false)}
      />
    </>
  )
}
