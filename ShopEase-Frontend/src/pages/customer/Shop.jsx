import React from 'react'; import { currency } from '../../services/mockData'; import { useStore } from '../../context/Store'; import ProductCard from '../../components/ProductCard';
export default function Shop() {
    const s = useStore(); const p = s.catalog.find(x => x.id === s.selected) || s.catalog[0];
    const list = s.catalog.filter(x => {
        const selectedCategory = s.cats.find(
            c => String(c.id) === String(s.category) ||
                c.name === s.category
        );

        const categoryMatch =
            s.category === 'All' ||
            String(x.categoryId) === String(selectedCategory?.id) ||
            x.category === selectedCategory?.name;

        const searchMatch = x.name
            .toLowerCase()
            .includes(s.search.toLowerCase());

        return categoryMatch && searchMatch;
    });

    const grid = a => <div className="grid">{a.map(x => <ProductCard key={x.id} p={x} />)}</div>;
    if (s.page === 'home') return <><div className="hero"><div><span className="tag">MEGA SHOPPING FESTIVAL</span><h1>Big Savings<br /><em>Sale!</em></h1><p>Electronics, Fashion, Home and more, all in one place.</p><button className="btn yellow" onClick={() => s.go('products')}>Shop Now →</button></div><div className="heroemoji">🛍️ 💻 🎧 📱</div></div><h2>Shop by Category</h2><div className="categories">{s.cats.map((c, i) => (
  <button
    key={c.id}
    onClick={() => {
      s.setCategory(String(c.id));
      s.go('products');
    }}
  >
    <span>
      {['💻','👕','🍳','🧴','⚽','📚','🧸'][i % 7]}
    </span>
    {c.name}
  </button>
))}
</div><h2>Popular Products</h2>{grid(s.catalog.slice(0, 8))}</>;
    if (s.page === 'products') return <><div className="row"><h2>Browse Products ({list.length})</h2><select value={s.category} onChange={e => s.setCategory(e.target.value)}><option>All</option>{s.cats.map(c => (
  <option key={c.id} value={String(c.id)}>
    {c.name}
  </option>
))}</select></div>{grid(list)}{!list.length && <p>No products match your search.</p>}</>;
    if (s.page === 'detail') return p ? <div className="detail card"><div className="bigart">{p.emoji}</div><div><small>{p.category}</small><h1>{p.name}</h1><p className="rating">★ {p.rating.toFixed(1)} rating</p><h2>{currency(p.price)}</h2><p className="green">In Stock: {p.stock}</p><p>Quality product for your everyday shopping needs. Demo product details.</p><button className="btn yellow" onClick={() => s.add(p)}>Add to Cart</button> <button className="btn blue" onClick={() => { s.add(p); s.go('cart') }}>Buy Now</button></div></div> : <p>Product not found.</p>;
    if (s.page === 'wishlist') return <><h2>My Wishlist</h2>{s.wish.length ? grid(s.catalog.filter(x => s.wish.includes(x.id))) : <div className="empty">❤️<h3>No saved products yet</h3><button className="btn blue" onClick={() => s.go('products')}>Browse Products</button></div>}</>;
    if (s.page === 'cart') return <><h2>My Cart ({s.count})</h2>{!s.count ? <div className="empty">🛒<h3>Cart is empty</h3><button className="btn blue" onClick={() => s.go('products')}>Shop Products</button></div> : <div className="split"><div className="card">{s.items.map(p => <div className="cartrow" key={p.id}><span className="cartemoji">{p.emoji}</span><div className="grow"><strong>{p.name}</strong><p>{currency(p.price)}</p></div><div className="quantity"><button onClick={() => s.changeQty(p.id, -1)}>−</button>{s.cart[p.id]}<button onClick={() => s.changeQty(p.id, 1)}>+</button></div><button onClick={() => s.changeQty(p.id, -s.cart[p.id])}>Remove</button></div>)}</div><aside className="card"><h3>Order Summary</h3><p>Subtotal: {currency(s.subtotal)}</p><h3>Total: {currency(s.total)}</h3><button className="btn yellow full" onClick={() => s.go('checkout')}>Checkout →</button></aside></div>}</>;
    return null
}
