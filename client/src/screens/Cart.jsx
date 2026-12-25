'use client';
import { useEffect, useMemo, useState } from 'react';
import { Link } from '../lib/navigation';
import api from '../api/axios';
import MarketHeader from '../components/MarketHeader';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=85';
const DRAFT_KEY = 'markethub-checkout-draft';
const money = (value) => `Rs. ${Number(value || 0).toLocaleString('en-PK')}`;

const readCartItems = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem('markethub-cart-items') || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const readDraft = () => {
  try {
    const parsed = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || '{}');
    return {
      customerName: typeof parsed.customerName === 'string' ? parsed.customerName : '',
      phone: typeof parsed.phone === 'string' ? parsed.phone : '',
      address: typeof parsed.address === 'string' ? parsed.address : '',
    };
  } catch {
    return { customerName: '', phone: '', address: '' };
  }
};

export default function Cart() {
  const [items, setItems] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [form, setForm] = useState({ customerName: '', phone: '', address: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const groupedItems = useMemo(() => {
    const groups = new Map();
    items.forEach((item) => {
      const key = String(item.productId || `${item.name}-${item.storeName}`);
      const group = groups.get(key);
      if (group) group.quantity += 1;
      else groups.set(key, { ...item, key, quantity: 1 });
    });
    return [...groups.values()];
  }, [items]);

  const subtotal = groupedItems.reduce((sum, item) => sum + Number(item.price || 0) * item.quantity, 0);

  useEffect(() => {
    const syncFromStorage = () => {
      setItems(readCartItems());
      try {
        setIsLoggedIn(Boolean(localStorage.getItem('token')));
      } catch {
        setIsLoggedIn(false);
      }
    };
    syncFromStorage();
    setForm(readDraft());
    setHydrated(true);

    const handlePageShow = () => syncFromStorage();
    window.addEventListener('storage', syncFromStorage);
    window.addEventListener('pageshow', handlePageShow);
    return () => {
      window.removeEventListener('storage', syncFromStorage);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem('markethub-cart', String(items.length));
      localStorage.setItem('markethub-cart-items', JSON.stringify(items));
    } catch {
      // Ignore storage quota or private-mode errors
    }
    window.dispatchEvent(new Event('market-cart-updated'));
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    } catch {
      // Ignore storage errors
    }
  }, [form, hydrated]);

  const changeQuantity = (key, change) => setItems((current) => {
    const indexes = current
      .map((item, index) => (String(item.productId || `${item.name}-${item.storeName}`) === key ? index : -1))
      .filter((index) => index >= 0);
    if (!indexes.length) return current;
    if (change > 0) return [...current, { ...current[indexes[0]] }];
    if (indexes.length === 1) return current.filter((_, index) => index !== indexes[0]);
    const removeIndex = indexes[indexes.length - 1];
    return current.filter((_, index) => index !== removeIndex);
  });

  const remove = (key) => setItems((current) => current.filter((item) => String(item.productId || `${item.name}-${item.storeName}`) !== key));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    let token = '';
    try {
      token = localStorage.getItem('token') || '';
    } catch {
      token = '';
    }
    if (!token) {
      window.location.href = '/login?next=%2Fcart';
      return;
    }
    setBusy(true);
    try {
      await api.post(
        '/orders',
        { ...form, items: groupedItems.map((i) => ({ productId: i.productId, quantity: i.quantity })) },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // Ignore storage errors
      }
      setItems([]);
      window.location.href = '/orders';
    } catch (err) {
      setError(err.response?.data?.message || 'Your order could not be placed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="marketplace">
      <MarketHeader />
      <main className="cart-page">
        <div className="detail-breadcrumb">
          <Link to="/">Home</Link>
          <span> / </span>
          Your bag
        </div>

        <header className="cart-page-heading">
          <span className="eyebrow">A FEW GOOD FINDS</span>
          <h1>Your bag <em>({items.length})</em></h1>
          <p>Good things are better when they find their way home.</p>
        </header>

        {!hydrated ? (
          <section className="cart-empty cart-page-empty" aria-busy="true">
            <p>Loading your bag…</p>
          </section>
        ) : items.length ? (
          <>
            <a className="cart-mobile-jump" href="#delivery-details">
              <span>{items.length} {items.length === 1 ? 'item' : 'items'} · <strong>{money(subtotal)}</strong></span>
              <span>Delivery details ↓</span>
            </a>

            <div className="cart-layout">
              <section className="cart-list" aria-label="Items in your bag">
                {groupedItems.map((item) => (
                  <article className="cart-page-item" key={item.key}>
                    <img
                      src={item.imageUrl || FALLBACK_IMAGE}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                    />
                    <div className="cart-item-summary">
                      <span className="eyebrow">{item.storeName || 'INDEPENDENT SHOP'}</span>
                      <h2>{item.name}</h2>
                      <span className="cart-item-unit">{money(item.price)} each</span>
                      <div className="cart-item-controls">
                        <div className="cart-item-quantity">
                          <button type="button" onClick={() => changeQuantity(item.key, -1)} aria-label={`Remove one ${item.name}`}>−</button>
                          <span aria-live="polite">{item.quantity}</span>
                          <button type="button" onClick={() => changeQuantity(item.key, 1)} aria-label={`Add one ${item.name}`}>＋</button>
                        </div>
                        <strong className="cart-item-line-total">{money(Number(item.price) * item.quantity)}</strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="cart-item-remove"
                      onClick={() => remove(item.key)}
                      aria-label={`Remove all ${item.name} from bag`}
                    >
                      Remove ×
                    </button>
                  </article>
                ))}
                <Link className="text-link cart-keep-discovering" to="/discover">← Keep discovering</Link>
              </section>

              <form className="cart-checkout" id="delivery-details" onSubmit={submit}>
                <div className="cart-total">
                  <span>Subtotal · {items.length} {items.length === 1 ? 'item' : 'items'}</span>
                  <strong>{money(subtotal)}</strong>
                </div>
                <p>Delivery details</p>
                <label>
                  Your name
                  <input
                    required
                    type="text"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  />
                </label>
                <label>
                  Phone number
                  <input
                    required
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="03XX-XXXXXXX"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </label>
                <label>
                  Delivery address
                  <textarea
                    required
                    autoComplete="street-address"
                    rows="3"
                    placeholder="House / street, area, city"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                  />
                </label>
                <span className="payment-label">Payment method</span>
                <div className="payment-choice">Cash on delivery</div>
                {error && <div className="form-alert" role="alert">{error}</div>}
                <button type="submit" className="create-submit" disabled={busy}>
                  {busy ? 'Placing your order…' : isLoggedIn ? `Place order · ${money(subtotal)}` : 'Log in to continue'}
                </button>
                {!isLoggedIn && (
                  <small className="cart-login-note">
                    We’ll keep your bag when you <Link to="/login?next=%2Fcart">log in</Link>.
                  </small>
                )}
              </form>
            </div>
          </>
        ) : (
          <section className="cart-empty cart-page-empty">
            <span>🛍️</span>
            <h2>Your bag is waiting for something lovely.</h2>
            <p>Find thoughtful pieces from independent shops and makers.</p>
            <Link className="button button-dark" to="/discover">Explore the marketplace <span>→</span></Link>
          </section>
        )}
      </main>
    </div>
  );
}
