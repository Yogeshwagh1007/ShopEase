import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef
} from 'react';

import { productAPI, cartAPI, orderAPI, categoryAPI } from '../services/api';
import { products, categories } from '../services/mockData';

const C = createContext(null);

export const useStore = () => useContext(C);

export function Store({ children }) {

  const [cartItems, setCartItems] = useState([]);
  const cartItemsRef = useRef([]);
  const cartQueue = useRef(Promise.resolve());

  const [page, setPage] = useState('home');
  const [catalog, setCatalog] = useState(products);
  const [cats, setCats] = useState(categories);
  const [cart, setCart] = useState({});
  const [wish, setWish] = useState([]);
  const [orders, setOrders] = useState([]);
  const [user, setUser] = useState('Guest');
  const [users, setUsers] = useState(['Demo Customer']);
  const [alerts, setAlerts] = useState([]);

  const [coupons, setCoupons] = useState([
    { code: 'WELCOME10', discount: 10 }
  ]);

  const [reviews, setReviews] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [returns, setReturns] = useState([]);
  const [selected, setSelected] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const [address, setAddress] = useState(
    'Home, Pune, Maharashtra'
  );

  const [payMethod, setPayMethod] = useState('UPI');
  const [coupon, setCoupon] = useState('');
  const [notice, setNotice] = useState('');

  // Navigation
  const go = p => {
    setPage(p);
    window.scrollTo(0, 0);
  };

  // Notification
  const flash = t => {
    setNotice(t);
    setTimeout(() => setNotice(''), 2600);
  };

  // Load products from backend
  useEffect(() => {
    productAPI.getAll()
      .then(data => {
        setCatalog(data);
        console.log('Products loaded:', data);
      })
      .catch(error => {
        console.error('Product API failed:', error);
        flash('Unable to load products');
      });
  }, []);

  // Load categories from backend
useEffect(() => {
  categoryAPI.getAll()
    .then(data => {
      setCats(Array.isArray(data) ? data : []);
      console.log('Categories loaded:', data);
    })
    .catch(error => {
      console.error('Category API failed:', error);
      flash('Unable to load categories');
    });
}, []);

  // Synchronize backend cart items with frontend cart
  const syncCart = data => {
    const loadedItems = Array.isArray(data) ? data : [];

    cartItemsRef.current = loadedItems;
    setCartItems(loadedItems);

    const cartMap = {};

    loadedItems.forEach(item => {
      const id = item.productId;

      cartMap[id] =
        (cartMap[id] || 0) + item.quantity;
    });

    setCart(cartMap);
  };

  // Load cart from backend
  useEffect(() => {
    if (!sessionStorage.getItem('token')) return;

    let active = true;

    cartAPI.getAll()
      .then(data => {
        if (active) {
          syncCart(data);
          console.log('Cart loaded:', data);
        }
      })
      .catch(error => {
        console.error('Cart loading failed:', error);
        flash('Unable to load cart');
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
  if (!sessionStorage.getItem('token')) return;

  orderAPI.getAll()
    .then(data => {
      setOrders(Array.isArray(data) ? data : []);
      console.log('Orders loaded:', data);
    })
    .catch(error => {
      console.error('Orders loading failed:', error);
      flash('Unable to load orders');
    });
}, []);

  // Queue cart operations to prevent overlapping updates
  const runCartOperation = operation => {
    const next = cartQueue.current
      .catch(() => {})
      .then(operation);

    cartQueue.current = next.catch(() => {});
    return next;
  };

  // Add product to cart
  const add = p => runCartOperation(async () => {
    if (!sessionStorage.getItem('token')) {
      flash('Please login first');
      return;
    }

    try {
      const existing = cartItemsRef.current.find(
        item => String(item.productId) === String(p.id)
      );

      if (existing) {
        await cartAPI.update(existing.id, {
          productId: p.id,
          quantity: existing.quantity + 1
        });
      } else {
        await cartAPI.add({
          productId: p.id,
          quantity: 1
        });
      }

      const data = await cartAPI.getAll();
      syncCart(data);

      flash('Added to cart');

    } catch (error) {
      console.error('Add to cart failed:', error);
      flash('Unable to add product');
    }
  });

  // Update cart quantity / remove item
  const changeQty = (id, d) => runCartOperation(async () => {
    if (!sessionStorage.getItem('token')) {
      flash('Please login first');
      return;
    }

    try {
      const existing = cartItemsRef.current.find(
        item => String(item.productId) === String(id)
      );

      if (!existing) return;

      const newQty = existing.quantity + d;

      if (newQty <= 0) {
        await cartAPI.delete(existing.id);
      } else {
        await cartAPI.update(existing.id, {
          productId: existing.productId,
          quantity: newQty
        });
      }

      const data = await cartAPI.getAll();
      syncCart(data);

    } catch (error) {
      console.error('Cart update failed:', error);
      flash('Unable to update cart');
    }
  });

  // Wishlist
  const toggleWish = id => {
    setWish(v =>
      v.includes(id)
        ? v.filter(x => x !== id)
        : [...v, id]
    );
  };

  // Cart calculations
  const items = catalog.filter(p => cart[p.id]);

  const count = items.reduce(
    (s, p) => s + cart[p.id],
    0
  );

  const subtotal = items.reduce(
    (s, p) => s + p.price * cart[p.id],
    0
  );

  const matchedCoupon = coupons.find(
    c => c.code === coupon
  );

  const discount = matchedCoupon
    ? Math.round(
        subtotal * matchedCoupon.discount / 100
      )
    : 0;

  const total = subtotal - discount;

  // Existing demo order functionality
 const placeOrder = async () => {

  if (!count) {
    flash('Cart is empty');
    return;
  }

  if (!address.trim()) {
    flash('Please enter delivery address');
    return;
  }

  try {

    const orderData = {
      items: items.map(p => ({
        productId: p.id,
        quantity: cart[p.id]
      })),

      total: total,
      deliveryAddress: address
    };

    console.log('Placing order:', orderData);

    const savedOrder = await orderAPI.place(orderData);

    console.log('Order placed successfully:', savedOrder);

    setOrders(prev => [
      savedOrder,
      ...prev
    ]);

    setAlerts(prev => [
      `Order #${savedOrder.id} placed successfully`,
      ...prev
    ]);

    setSelected(savedOrder.id);

    // Clear backend cart after successful order
    const existingCart = await cartAPI.getAll();

    await Promise.all(
      existingCart.map(item =>
        cartAPI.delete(item.id)
      )
    );

    setCart({});
    setCartItems([]);
    cartItemsRef.current = [];

    setCoupon('');

    go('orders');

    flash('Order placed successfully!');

  } catch (error) {

    console.error('Place Order failed:', error);

    flash('Unable to place order');
  }
};


  return (
    <C.Provider
      value={{
        page,
        go,
        catalog,
        setCatalog,
        cats,
        setCats,

        cart,
        cartItems,
        items,
        count,
        subtotal,
        discount,
        total,
        add,
        changeQty,

        wish,
        toggleWish,

        orders,
        setOrders,

        user,
        setUser,
        users,
        setUsers,

        alerts,
        setAlerts,

        coupons,
        setCoupons,

        reviews,
        setReviews,

        tickets,
        setTickets,

        returns,
        setReturns,

        selected,
        setSelected,

        search,
        setSearch,

        category,
        setCategory,

        address,
        setAddress,

        payMethod,
        setPayMethod,

        coupon,
        setCoupon,

        notice,
        flash,
        placeOrder
      }}
    >
      {children}
    </C.Provider>
  );
}