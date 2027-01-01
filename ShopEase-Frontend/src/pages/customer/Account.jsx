import React, { useState } from 'react';
import { useStore } from '../../context/Store';
import { currency } from '../../services/mockData';

// Convert backend itemsJson into an array
const getOrderItems = (order) => {
  if (Array.isArray(order.items)) {
    return order.items;
  }

  try {
    const parsed = JSON.parse(order.itemsJson || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Invalid order items:', error);
    return [];
  }
};

export default function Account() {
  const s = useStore();
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState('');

  const submit = (e, fn) => {
    e.preventDefault();
    fn(new FormData(e.currentTarget));
    e.currentTarget.reset();
  };

  // CHECKOUT
  if (s.page === 'checkout') {
    return (
      <>
        <h2>Checkout</h2>

        <div className="steps">
          {['Address', 'Payment', 'Review'].map((v, i) => (
            <button
              key={v}
              className={step === i + 1 ? 'on' : ''}
              onClick={() => setStep(i + 1)}
            >
              {i + 1}. {v}
            </button>
          ))}
        </div>

        <div className="split">
          <div className="card">
            <h3>
              {['Delivery Address', 'Payment Method', 'Review Order'][step - 1]}
            </h3>

            {step === 1 ? (
              <>
                <label>
                  Delivery Address
                  <input
                    value={s.address}
                    onChange={e => s.setAddress(e.target.value)}
                  />
                </label>

                <button
                  className="btn blue"
                  onClick={() => setStep(2)}
                >
                  Continue →
                </button>
              </>
            ) : step === 2 ? (
              <>
                {[
                  'UPI',
                  'Credit / Debit Card',
                  'Net Banking',
                  'Cash on Delivery'
                ].map(m => (
                  <label className="option" key={m}>
                    <input
                      type="radio"
                      checked={s.payMethod === m}
                      onChange={() => s.setPayMethod(m)}
                    />
                    {m}
                  </label>
                ))}

                <button
                  className="btn blue"
                  onClick={() => setStep(3)}
                >
                  Review Order →
                </button>
              </>
            ) : (
              <>
                <p>{s.address}</p>
                <p>Payment: {s.payMethod}</p>

                {s.items.map(p => (
                  <p key={p.id}>
                    {p.name} × {s.cart[p.id]}
                  </p>
                ))}

                <button
                  className="btn yellow"
                  onClick={s.placeOrder}
                  disabled={!s.count}
                >
                  Place Order
                </button>
              </>
            )}
          </div>

          <aside className="card">
            <h3>Price Details</h3>

            <p>Subtotal: {currency(s.subtotal)}</p>

            <label>
              Coupon code
              <input
                placeholder="WELCOME10"
                value={s.coupon}
                onChange={e =>
                  s.setCoupon(e.target.value.toUpperCase())
                }
              />
            </label>

            <p>Discount: {currency(s.discount)}</p>
            <h2>Total: {currency(s.total)}</h2>
          </aside>
        </div>
      </>
    );
  }

  // PAYMENT
  if (s.page === 'payment') {
    return (
      <div className="card narrow">
        <h2>Payment Methods</h2>

        {[
          'UPI',
          'Credit / Debit Card',
          'Net Banking',
          'Cash on Delivery'
        ].map(m => (
          <label className="option" key={m}>
            <input
              type="radio"
              checked={s.payMethod === m}
              onChange={() => s.setPayMethod(m)}
            />
            {m}
          </label>
        ))}

        <p>Demo selection only. No real payments are processed.</p>
      </div>
    );
  }

  // MY ORDERS - BACKEND FIX
  if (s.page === 'orders') {
    return (
      <>
        <h2>My Orders</h2>

        {s.orders.length ? (
          s.orders.map(o => (
            <div className="card order" key={o.id}>

              <div className="row">
                <strong>Order #{o.id}</strong>
                <span className="tag">{o.status}</span>
              </div>

              <p>
                {o.date || 'Order placed'} · {currency(o.total)}
              </p>

              {getOrderItems(o).map((p, index) => {
                const product = s.catalog.find(
                  item =>
                    String(item.id) ===
                    String(p.productId ?? p.id)
                );

                return (
                  <p key={index}>
                    {product?.emoji || p.emoji || '📦'}{' '}
                    {product?.name || p.name || `Product #${p.productId ?? p.id}`}
                    {' × '}
                    {p.quantity ?? p.qty}
                  </p>
                );
              })}

              <button
                className="btn blue"
                onClick={() => {
                  s.setSelected(o.id);
                  s.go('tracking');
                }}
              >
                Track Order
              </button>

              <button
                className="btn outline"
                onClick={() => {
                  s.setSelected(o.id);
                  s.go('returns');
                }}
              >
                Return / Refund
              </button>
            </div>
          ))
        ) : (
          <div className="empty">
            📦
            <h3>No orders yet</h3>

            <button
              className="btn blue"
              onClick={() => s.go('products')}
            >
              Shop Now
            </button>
          </div>
        )}
      </>
    );
  }

  // ORDER TRACKING
  if (s.page === 'tracking') {
    const o =
      s.orders.find(x => x.id === s.selected) ||
      s.orders[0];

    return (
      <div className="card">
        <h2>Order Tracking</h2>

        {o ? (
          <>
            <p>
              Order #{o.id} · <strong>{o.status}</strong>
            </p>

            {[
              'Placed',
              'Packed',
              'Shipped',
              'Out for Delivery',
              'Delivered'
            ].map((v, i) => (
              <div
                className={'track ' + (i === 0 ? 'green' : '')}
                key={v}
              >
                ● {v} {i === 0 ? '(Completed)' : '(Pending in demo)'}
              </div>
            ))}
          </>
        ) : (
          <p>No order selected. Place an order to track it.</p>
        )}
      </div>
    );
  }

  // PROFILE
  if (s.page === 'profile') {
    return (
      <div className="card narrow">
        <h2>My Profile</h2>

        <form
          onSubmit={e =>
            submit(e, d => {
              s.setUser(d.get('name'));
              s.flash('Profile updated');
            })
          }
        >
          <label>
            Name
            <input
              name="name"
              defaultValue={s.user === 'Guest' ? '' : s.user}
              required
            />
          </label>

          <label>
            Email
            <input type="email" placeholder="you@example.com" />
          </label>

          <label>
            Phone
            <input placeholder="Phone number" />
          </label>

          <button className="btn blue">Save Profile</button>
        </form>

        <button
          className="btn outline"
          onClick={() => {
            s.setUser('Guest');
            s.go('home');
          }}
        >
          Sign Out
        </button>
      </div>
    );
  }

  // ADDRESSES
  if (s.page === 'addresses') {
    return (
      <div className="card narrow">
        <h2>My Addresses</h2>

        <form
          onSubmit={e =>
            submit(e, d => {
              s.setAddress(d.get('address'));
              s.flash('Address saved');
            })
          }
        >
          <label>
            Delivery Address
            <textarea
              name="address"
              defaultValue={s.address}
              required
            />
          </label>

          <button className="btn blue">Save Address</button>
        </form>
      </div>
    );
  }

  // REVIEWS
  if (s.page === 'reviews') {
    return (
      <div className="card">
        <h2>Product Reviews & Ratings</h2>

        <form
          onSubmit={e =>
            submit(e, d => {
              s.setReviews(v => [
                {
                  product: d.get('product'),
                  rating: d.get('rating'),
                  text: d.get('text'),
                  author: s.user
                },
                ...v
              ]);

              s.flash('Review added');
            })
          }
        >
          <label>
            Product
            <select name="product">
              {s.catalog.map(p => (
                <option key={p.id}>{p.name}</option>
              ))}
            </select>
          </label>

          <label>
            Rating
            <select name="rating">
              {[5, 4, 3, 2, 1].map(n => (
                <option key={n} value={n}>
                  {n} Stars
                </option>
              ))}
            </select>
          </label>

          <label>
            Review
            <textarea name="text" required />
          </label>

          <button className="btn blue">Submit Review</button>
        </form>

        {s.reviews.map((r, i) => (
          <div className="listitem" key={i}>
            <strong>
              {r.product} · {'★'.repeat(+r.rating)}
            </strong>
            <p>{r.text}</p>
            <small>By {r.author}</small>
          </div>
        ))}
      </div>
    );
  }

  // OFFERS
  if (s.page === 'offers') {
    return (
      <>
        <h2>Coupons & Offers</h2>

        <div className="grid">
          {s.coupons.map(c => (
            <div className="card" key={c.code}>
              <h3>{c.code}</h3>
              <p>{c.discount}% off your demo cart</p>

              <button
                className="btn blue"
                onClick={() => {
                  s.setCoupon(c.code);
                  s.go('checkout');
                }}
              >
                Apply Coupon
              </button>
            </div>
          ))}
        </div>
      </>
    );
  }

  // NOTIFICATIONS
  if (s.page === 'notifications') {
    return (
      <div className="card">
        <h2>Notifications</h2>

        {s.alerts.length ? (
          s.alerts.map((a, i) => (
            <div className="listitem" key={i}>
              🔔 {a}
            </div>
          ))
        ) : (
          <p>No notifications yet. Place an order to see updates.</p>
        )}

        <button
          className="btn outline"
          onClick={() => s.setAlerts([])}
        >
          Clear Notifications
        </button>
      </div>
    );
  }

  // SUPPORT
  if (s.page === 'support') {
    return (
      <div className="card narrow">
        <h2>Help & Support</h2>

        <p>
          FAQs: How to order? Add products to cart,
          proceed to checkout, and place an order.
        </p>

        <form
          onSubmit={e =>
            submit(e, d => {
              s.setTickets(v => [
                {
                  id: Date.now(),
                  message: d.get('message'),
                  status: 'Open'
                },
                ...v
              ]);

              s.flash('Support ticket created');
            })
          }
        >
          <label>
            Your Question
            <textarea
              name="message"
              required
              placeholder="Describe your issue"
            />
          </label>

          <button className="btn blue">Send Request</button>
        </form>

        {s.tickets.map(t => (
          <p key={t.id}>
            Ticket #{t.id}: {t.message} · {t.status}
          </p>
        ))}
      </div>
    );
  }

  // RETURNS
  if (s.page === 'returns') {
    return (
      <div className="card narrow">
        <h2>Returns & Refunds</h2>

        <p>
          Request a demo return for a placed order.
          No real refunds occur.
        </p>

        <form
          onSubmit={e =>
            submit(e, d => {
              s.setReturns(v => [
                {
                  id: Date.now(),
                  order: d.get('order'),
                  reason: d.get('reason'),
                  status: 'Requested'
                },
                ...v
              ]);

              s.flash('Return request submitted');
            })
          }
        >
          <label>
            Order
            <select name="order" required>
              {s.orders.map(o => (
                <option key={o.id} value={o.id}>
                  #{o.id}
                </option>
              ))}
            </select>
          </label>

          <label>
            Reason
            <textarea name="reason" required />
          </label>

          <button
            className="btn blue"
            disabled={!s.orders.length}
          >
            Request Return
          </button>
        </form>

        {s.returns.map(r => (
          <p key={r.id}>
            Order #{r.order}: {r.reason} ({r.status})
          </p>
        ))}
      </div>
    );
  }

  return null;
}