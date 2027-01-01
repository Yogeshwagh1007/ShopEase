// import React, { useState, useEffect } from 'react';
// import { useStore } from '../../context/Store';
// import { currency } from '../../services/mockData';
// import { orderAPI, productAPI, inventoryAPI, userAPI} from '../../services/api';

// export default function Admin() {
//   const s = useStore();

//   const [edit, setEdit] = useState(null);
//   const [backendOrders, setBackendOrders] = useState([]);
//   const [ordersLoading, setOrdersLoading] = useState(false);
//   const [ordersError, setOrdersError] = useState('');
//   const [productSaving, setProductSaving] = useState(false);
//   const [deletingId, setDeletingId] = useState(null);

//   const [inventory, setInventory] = useState({});
//   const [stockDrafts, setStockDrafts] = useState({});
//   const [stockSaving, setStockSaving] = useState(null);
//   const [stockLoading, setStockLoading] = useState(false);
//   const [stockErrors, setStockErrors] = useState({});

//   const [backendUsers, setBackendUsers] = useState([]);
//   const [usersLoading, setUsersLoading] = useState(false);
//   const [usersError, setUsersError] = useState('');

//   // Load products
//   const refreshProducts = async () => {
//     const data = await productAPI.getAll();

//     if (!Array.isArray(data)) {
//       throw new Error('Invalid products response');
//     }

//     s.setCatalog(data);
//   };

//   // Load admin orders
//   const refreshOrders = async () => {
//     if (sessionStorage.getItem('role') !== 'ADMIN') return;

//     setOrdersLoading(true);
//     setOrdersError('');

//     try {
//       const data = await orderAPI.getAllAdmin();

//       if (!Array.isArray(data)) {
//         throw new Error('Invalid orders response');
//       }

//       setBackendOrders(data);
//     } catch (error) {
//       console.error('Admin orders API failed:', error);
//       setOrdersError('Unable to load orders from backend');
//     } finally {
//       setOrdersLoading(false);
//     }
//   };

//   useEffect(() => {
//     refreshOrders();
//   }, []);

//   // Load inventory when inventory page opens
//   useEffect(() => {
//     if (
//       s.page !== 'inventory' ||
//       sessionStorage.getItem('role') !== 'ADMIN'
//     ) {
//       return;
//     }

//     let cancelled = false;

//     const load = async () => {
//       setStockLoading(true);

//       const results = await Promise.all(
//         s.catalog.map(async p => {
//           try {
//             const stock = await inventoryAPI.getByProduct(p.id);

//             return {
//               id: p.id,
//               stock,
//               error: null
//             };
//           } catch (error) {
//             console.error(
//               'Inventory load failed for product',
//               p.id,
//               error
//             );

//             return {
//               id: p.id,
//               stock: null,
//               error: error.message
//             };
//           }
//         })
//       );

//       if (cancelled) return;

//       const records = {};
//       const errors = {};

//       results.forEach(r => {
//         records[r.id] = r.stock;

//         if (r.error) {
//           errors[r.id] = r.error;
//         }
//       });

//       setInventory(records);
//       setStockErrors(errors);
//       setStockDrafts({});
//       setStockLoading(false);
//     };

//     load();

//     return () => {
//       cancelled = true;
//     };
//   }, [s.page, s.catalog]);


// //users load
//   useEffect(() => {
//   if (
//     s.page !== 'manage-users' ||
//     sessionStorage.getItem('role') !== 'ADMIN'
//   ) return;

//   const loadUsers = async () => {
//     setUsersLoading(true);
//     setUsersError('');

//     try {
//       const data = await userAPI.getAll();

//       if (!Array.isArray(data)) {
//         throw new Error('Invalid users response');
//       }

//       setBackendUsers(data);
//       console.log('Users loaded:', data);

//     } catch (error) {
//       console.error('Users API failed:', error);
//       setUsersError('Unable to load users');

//     } finally {
//       setUsersLoading(false);
//     }
//   };

//   loadUsers();
// }, [s.page]);

//   // Save inventory stock
//   const saveStock = async productId => {
//     if (stockSaving !== null || stockLoading) return;

//     if (stockErrors[productId]) {
//       s.flash('Stock loading failed. Cannot save safely.');
//       return;
//     }

//     const draft = stockDrafts[productId];
//     const quantity = Number(draft);

//     if (
//       draft === undefined ||
//       String(draft).trim() === '' ||
//       !Number.isInteger(quantity) ||
//       quantity < 0
//     ) {
//       s.flash('Enter valid stock quantity');
//       return;
//     }

//     setStockSaving(productId);

//     try {
//       const existing = inventory[productId];

//       if (existing?.id == null) {
//         s.flash('No stock record found. Cannot update.');
//         return;
//       }

//       const saved = await inventoryAPI.update(existing.id, {
//         productId,
//         quantity
//       });

//       setInventory(prev => ({
//         ...prev,
//         [productId]: saved
//       }));

//       setStockDrafts(prev => {
//         const next = { ...prev };
//         delete next[productId];
//         return next;
//       });

//       s.flash('Stock updated successfully');
//     } catch (error) {
//       console.error('Stock update failed:', error);
//       s.flash('Unable to update stock');
//     } finally {
//       setStockSaving(null);
//     }
//   };

//   // Add or update product
//   const saveProduct = async e => {
//     e.preventDefault();

//     if (productSaving) return;

//     const form = e.currentTarget;
//     const data = new FormData(form);

//     const fields = {
//       name: String(data.get('name') || '').trim(),
//       category: String(data.get('category') || ''),
//       price: Number(data.get('price')),
//       stock: Number(data.get('stock')),
//       emoji: String(data.get('emoji') || '📦'),
//       rating: 4.5
//     };

//     if (
//       !fields.name ||
//       !Number.isFinite(fields.price) ||
//       fields.price <= 0 ||
//       !Number.isInteger(fields.stock) ||
//       fields.stock < 0
//     ) {
//       s.flash('Enter valid product details');
//       return;
//     }

//     setProductSaving(true);

//     try {
//       if (edit !== null) {
//         await productAPI.update(edit, fields);
//         s.flash('Product updated successfully');
//       } else {
//         await productAPI.create(fields);
//         s.flash('Product added successfully');
//       }

//       await refreshProducts();

//       setEdit(null);
//       form.reset();
//     } catch (error) {
//       console.error('Product save failed:', error);
//       s.flash('Product save failed');
//     } finally {
//       setProductSaving(false);
//     }
//   };

//   // Delete product
//   const deleteProduct = async id => {
//     if (deletingId !== null) return;

//     const confirmed = window.confirm(
//       'Are you sure you want to delete this product?'
//     );

//     if (!confirmed) return;

//     setDeletingId(id);

//     try {
//       await productAPI.delete(id);
//       await refreshProducts();

//       if (edit === id) {
//         setEdit(null);
//       }

//       s.flash('Product deleted successfully');
//     } catch (error) {
//       console.error('Product delete failed:', error);
//       s.flash('Product delete failed');
//     } finally {
//       setDeletingId(null);
//     }
//   };

//   const submit = (e, fn) => {
//     e.preventDefault();
//     fn(new FormData(e.currentTarget));
//     e.currentTarget.reset();
//   };

//   const orderCount = backendOrders.length;

//   const totalRevenue = backendOrders.reduce(
//     (sum, order) => sum + Number(order.total || 0),
//     0
//   );

//   const averageOrder = orderCount
//     ? totalRevenue / orderCount
//     : 0;

//   const recentOrders = [...backendOrders]
//     .sort((a, b) => Number(b.id) - Number(a.id))
//     .slice(0, 5);

//   // ADMIN DASHBOARD
//   if (s.page === 'admin') {
//     return (
//       <>
//         <h2>Admin Dashboard</h2>

//         {ordersLoading && <p>Loading orders...</p>}

//         {ordersError && (
//           <p style={{ color: 'red' }}>{ordersError}</p>
//         )}

//         <div className="stats">
//           {[
//             ['Total Orders', orderCount],
//             ['Total Order Value', currency(totalRevenue)],
//             ['Users (Demo)', s.users.length],
//             ['Products', s.catalog.length]
//           ].map(([title, value]) => (
//             <div className="card" key={title}>
//               <p>{title}</p>
//               <h2>{value}</h2>
//             </div>
//           ))}
//         </div>

//         <div className="card">
//           <h3>Recent Orders</h3>

//           {recentOrders.length ? (
//             recentOrders.map(order => (
//               <p key={order.id}>
//                 #{order.id} ·{' '}
//                 {currency(Number(order.total || 0))}
//                 {' · '}
//                 {order.status}
//               </p>
//             ))
//           ) : (
//             !ordersLoading && <p>No orders yet.</p>
//           )}
//         </div>
//       </>
//     );
//   }

//   // PRODUCT MANAGEMENT
//   if (s.page === 'manage-products') {
//     const editingProduct = s.catalog.find(
//       p => p.id === edit
//     );

//     return (
//       <>
//         <h2>Add / Edit Products</h2>

//         <div className="card">
//           <form onSubmit={saveProduct}>
//             <div className="formgrid">

//               <label>
//                 Product Name
//                 <input
//                   name="name"
//                   key={'n' + edit}
//                   defaultValue={editingProduct?.name || ''}
//                   required
//                 />
//               </label>

//               <label>
//                 Category
//                 <select
//                   name="category"
//                   key={'c' + edit}
//                   defaultValue={
//                     editingProduct?.category || s.cats[0]
//                   }
//                 >
//                   {s.cats.map(c => (
//                     <option key={c}>{c}</option>
//                   ))}
//                 </select>
//               </label>

//               <label>
//                 Price
//                 <input
//                   name="price"
//                   type="number"
//                   min="1"
//                   step="0.01"
//                   key={'p' + edit}
//                   defaultValue={editingProduct?.price ?? ''}
//                   required
//                 />
//               </label>

//               <label>
//                 Stock
//                 <input
//                   name="stock"
//                   type="number"
//                   min="0"
//                   key={'s' + edit}
//                   defaultValue={editingProduct?.stock ?? 10}
//                   required
//                 />
//               </label>

//               <label>
//                 Emoji
//                 <input
//                   name="emoji"
//                   key={'e' + edit}
//                   defaultValue={editingProduct?.emoji || '📦'}
//                 />
//               </label>
//             </div>

//             <button
//               className="btn blue"
//               disabled={productSaving}
//             >
//               {productSaving
//                 ? 'Saving...'
//                 : edit !== null
//                   ? 'Update Product'
//                   : 'Add Product'}
//             </button>

//             {edit !== null && (
//               <button
//                 type="button"
//                 className="btn outline"
//                 onClick={() => setEdit(null)}
//               >
//                 Cancel Edit
//               </button>
//             )}
//           </form>
//         </div>

//         {s.catalog.map(p => (
//           <div className="listitem row" key={p.id}>
//             <span>
//               {p.emoji || '📦'} {p.name} ·{' '}
//               {currency(Number(p.price || 0))}
//             </span>

//             <div>
//               <button
//                 onClick={() => setEdit(p.id)}
//                 disabled={productSaving}
//               >
//                 Edit
//               </button>

//               <button
//                 onClick={() => deleteProduct(p.id)}
//                 disabled={
//                   deletingId !== null || productSaving
//                 }
//               >
//                 {deletingId === p.id
//                   ? 'Deleting...'
//                   : 'Delete'}
//               </button>
//             </div>
//           </div>
//         ))}
//       </>
//     );
//   }

//   // ORDER MANAGEMENT
//   if (s.page === 'manage-orders') {
//     return (
//       <>
//         <h2>Manage Orders</h2>

//         {ordersLoading && <p>Loading orders...</p>}
//         {ordersError && <p>{ordersError}</p>}

//         {backendOrders.length ? (
//           backendOrders.map(order => (
//             <div
//               className="card row order"
//               key={order.id}
//             >
//               <div>
//                 <strong>#{order.id}</strong>
//                 <p>
//                   {currency(Number(order.total || 0))}
//                 </p>
//               </div>

//               <span>{order.status}</span>
//             </div>
//           ))
//         ) : (
//           !ordersLoading && (
//             <div className="card">No orders yet.</div>
//           )
//         )}
//       </>
//     );
//   }

//   // USER MANAGEMENT
//   if (s.page === 'manage-users') {
//   return (
//     <>
//       <h2>Manage Users</h2>

//       {usersLoading && <p>Loading users...</p>}

//       {usersError && (
//         <p style={{ color: 'red' }}>{usersError}</p>
//       )}

//       <div className="card">
//         {backendUsers.length ? (
//           backendUsers.map(u => (
//             <div className="listitem row" key={u.id}>
//               <div>
//                 <strong>{u.name || 'Unnamed User'}</strong>
//                 <p>{u.email}</p>
//                 <small>User ID: {u.id}</small>
//               </div>

//               <span className="tag">{u.role}</span>
//             </div>
//           ))
//         ) : (
//           !usersLoading &&
//           !usersError &&
//           <p>No users found.</p>
//         )}
//       </div>
//     </>
//   );
// }

//   // INVENTORY MANAGEMENT
//   if (s.page === 'inventory') {
//     return (
//       <>
//         <h2>Inventory Management</h2>

//         {stockLoading && (
//           <p>Loading inventory...</p>
//         )}

//         <div className="card">
//           {s.catalog.map(p => {
//             const stock = inventory[p.id];
//             const loadError = stockErrors[p.id];

//             return (
//               <div
//                 className="listitem row"
//                 key={p.id}
//               >
//                 <span>
//                   {p.emoji || '📦'} {p.name}
//                 </span>

//                 <label>
//                   Stock

//                   <input
//                     type="number"
//                     min="0"
//                     value={
//                       stockDrafts[p.id] ??
//                       stock?.quantity ??
//                       ''
//                     }
//                     disabled={
//                       stockLoading ||
//                       !!loadError ||
//                       stockSaving !== null
//                     }
//                     onChange={e =>
//                       setStockDrafts(prev => ({
//                         ...prev,
//                         [p.id]: e.target.value
//                       }))
//                     }
//                   />
//                 </label>

//                 {loadError && (
//                   <small style={{ color: 'red' }}>
//                     Unable to load stock: {loadError}
//                   </small>
//                 )}

//                 <button
//                   type="button"
//                   className="btn blue"
//                   disabled={
//                     stockLoading ||
//                     stockSaving !== null ||
//                     !!loadError ||
//                     !stock?.id
//                   }
//                   onClick={() => saveStock(p.id)}
//                 >
//                   {stockSaving === p.id
//                     ? 'Saving...'
//                     : 'Save Stock'}
//                 </button>
//               </div>
//             );
//           })}
//         </div>
//       </>
//     );
//   }

//   // SALES REPORTS
//   if (s.page === 'reports') {
//     return (
//       <>
//         <h2>Sales Reports</h2>

//         <div className="stats">
//           {[
//             ['Orders', orderCount],
//             [
//               'Total Order Value',
//               currency(totalRevenue)
//             ],
//             [
//               'Average Order',
//               currency(averageOrder)
//             ]
//           ].map(([title, value]) => (
//             <div className="card" key={title}>
//               <p>{title}</p>
//               <h2>{value}</h2>
//             </div>
//           ))}
//         </div>

//         <div className="card">
//           <h3>Order Breakdown</h3>

//           {backendOrders.map(order => (
//             <div
//               className="listitem row"
//               key={order.id}
//             >
//               <span>#{order.id}</span>
//               {currency(Number(order.total || 0))}
//             </div>
//           ))}

//           {!backendOrders.length &&
//             !ordersLoading && (
//               <p>No orders yet.</p>
//             )}
//         </div>
//       </>
//     );
//   }

//   // CATEGORY MANAGEMENT
//   if (s.page === 'manage-categories') {
//     return (
//       <>
//         <h2>Category Management</h2>

//         <div className="card">
//           <form
//             onSubmit={e =>
//               submit(e, d => {
//                 const c = String(
//                   d.get('category') || ''
//                 ).trim();

//                 if (c && !s.cats.includes(c)) {
//                   s.setCats(v => [...v, c]);
//                 }
//               })
//             }
//           >
//             <label>
//               New Category
//               <input
//                 name="category"
//                 required
//               />
//             </label>

//             <button className="btn blue">
//               Add Category
//             </button>
//           </form>

//           {s.cats.map(c => (
//             <div
//               className="listitem row"
//               key={c}
//             >
//               {c}

//               <button
//                 onClick={() =>
//                   s.setCats(v =>
//                     v.filter(x => x !== c)
//                   )
//                 }
//               >
//                 Remove
//               </button>
//             </div>
//           ))}
//         </div>
//       </>
//     );
//   }

//   return null;
// }

import React, { useState, useEffect } from 'react';
import { useStore } from '../../context/Store';
import { currency } from '../../services/mockData';
import { orderAPI, productAPI, inventoryAPI, userAPI, categoryAPI } from '../../services/api';

export default function Admin() {
  const s = useStore();
  const [edit, setEdit] = useState(null);
  const [categoryEdit, setCategoryEdit] = useState(null);
  const [categorySaving, setCategorySaving] = useState(false);
  const [categoryDeleting, setCategoryDeleting] = useState(null);
  const [backendOrders, setBackendOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const [productSaving, setProductSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [inventory, setInventory] = useState({});
  const [stockDrafts, setStockDrafts] = useState({});
  const [stockSaving, setStockSaving] = useState(null);
  const [stockLoading, setStockLoading] = useState(false);
  const [stockErrors, setStockErrors] = useState({});
  const [backendUsers, setBackendUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState('');

  const cats = s.cats.map(c => typeof c === 'string' ? { id: c, name: c } : c);
  const refreshProducts = async () => {
    const data = await productAPI.getAll();
    if (!Array.isArray(data)) throw new Error('Invalid products response');
    s.setCatalog(data);
  };
  const refreshCategories = async () => {
    const data = await categoryAPI.getAll();
    if (!Array.isArray(data)) throw new Error('Invalid categories response');
    s.setCats(data);
  };
  const saveCategory = async e => {
    e.preventDefault();
    if (categorySaving) return;
    const form = e.currentTarget;
    const name = String(new FormData(form).get('category') || '').trim();
    if (!name) { s.flash('Enter category name'); return; }
    setCategorySaving(true);
    try {
      if (categoryEdit !== null) await categoryAPI.update(categoryEdit, { name });
      else await categoryAPI.create({ name });
      await refreshCategories();
      setCategoryEdit(null);
      form.reset();
      s.flash('Category saved successfully');
    } catch (error) {
      console.error('Category save failed:', error);
      s.flash('Unable to save category');
    } finally { setCategorySaving(false); }
  };
  const deleteCategory = async id => {
    if (categoryDeleting !== null || !window.confirm('Delete this category?')) return;
    setCategoryDeleting(id);
    try {
      await categoryAPI.delete(id);
      await refreshCategories();
      if (categoryEdit === id) setCategoryEdit(null);
      s.flash('Category deleted successfully');
    } catch (error) {
      console.error('Category delete failed:', error);
      s.flash('Unable to delete category');
    } finally { setCategoryDeleting(null); }
  };

  const refreshOrders = async () => {
    if (sessionStorage.getItem('role') !== 'ADMIN') return;
    setOrdersLoading(true);
    setOrdersError('');
    try {
      const data = await orderAPI.getAllAdmin();
      if (!Array.isArray(data)) throw new Error('Invalid orders response');
      setBackendOrders(data);
    } catch (error) {
      console.error('Admin orders API failed:', error);
      setOrdersError('Unable to load orders from backend');
    } finally { setOrdersLoading(false); }
  };
  useEffect(() => { refreshOrders(); }, []);

  useEffect(() => {
    if (s.page !== 'inventory' || sessionStorage.getItem('role') !== 'ADMIN') return;
    let cancelled = false;
    const load = async () => {
      setStockLoading(true);
      const results = await Promise.all(s.catalog.map(async p => {
        try { return { id: p.id, stock: await inventoryAPI.getByProduct(p.id), error: null }; }
        catch (error) { console.error('Inventory load failed:', p.id, error); return { id: p.id, stock: null, error: error.message }; }
      }));
      if (cancelled) return;
      const records = {}, errors = {};
      results.forEach(r => { records[r.id] = r.stock; if (r.error) errors[r.id] = r.error; });
      setInventory(records);
      setStockErrors(errors);
      setStockDrafts({});
      setStockLoading(false);
    };
    load();
    return () => { cancelled = true; };
  }, [s.page, s.catalog]);

  useEffect(() => {
    if (s.page !== 'manage-users' || sessionStorage.getItem('role') !== 'ADMIN') return;
    let active = true;
    const loadUsers = async () => {
      setUsersLoading(true); setUsersError('');
      try {
        const data = await userAPI.getAll();
        if (!Array.isArray(data)) throw new Error('Invalid users response');
        if (active) setBackendUsers(data);
      } catch (error) {
        console.error('Users API failed:', error);
        if (active) setUsersError('Unable to load users');
      } finally { if (active) setUsersLoading(false); }
    };
    loadUsers();
    return () => { active = false; };
  }, [s.page]);

  const saveStock = async productId => {
    if (stockSaving !== null || stockLoading) return;
    if (stockErrors[productId]) { s.flash('Stock loading failed. Cannot save safely.'); return; }
    const draft = stockDrafts[productId];
    const quantity = Number(draft);
    if (draft === undefined || String(draft).trim() === '' || !Number.isInteger(quantity) || quantity < 0) {
      s.flash('Enter valid stock quantity'); return;
    }
    setStockSaving(productId);
    try {
      const existing = inventory[productId];
      if (existing?.id == null) { s.flash('No stock record found. Cannot update.'); return; }
      const saved = await inventoryAPI.update(existing.id, { productId, quantity });
      setInventory(prev => ({ ...prev, [productId]: saved }));
      setStockDrafts(prev => { const next = { ...prev }; delete next[productId]; return next; });
      s.flash('Stock updated successfully');
    } catch (error) {
      console.error('Stock update failed:', error);
      s.flash('Unable to update stock');
    } finally { setStockSaving(null); }
  };

  const saveProduct = async e => {
    e.preventDefault();
    if (productSaving) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const fields = {
      name: String(data.get('name') || '').trim(),
      category: String(data.get('category') || '').trim(),
      price: Number(data.get('price')),
      description: String(data.get('description') || '').trim(),
      imageUrl: String(data.get('imageUrl') || '').trim() || null
    };
    if (!fields.name || !fields.category || !Number.isFinite(fields.price) || fields.price <= 0) {
      s.flash('Enter valid product details'); return;
    }
    setProductSaving(true);
    try {
      if (edit !== null) await productAPI.update(edit, fields);
      else await productAPI.create(fields);
      await refreshProducts();
      setEdit(null);
      form.reset();
      s.flash('Product saved successfully');
    } catch (error) {
      console.error('Product save failed:', error);
      s.flash('Product save failed');
    } finally { setProductSaving(false); }
  };
  const deleteProduct = async id => {
    if (deletingId !== null || !window.confirm('Are you sure you want to delete this product?')) return;
    setDeletingId(id);
    try {
      await productAPI.delete(id);
      await refreshProducts();
      if (edit === id) setEdit(null);
      s.flash('Product deleted successfully');
    } catch (error) {
      console.error('Product delete failed:', error);
      s.flash('Product delete failed');
    } finally { setDeletingId(null); }
  };

  const orderCount = backendOrders.length;
  const totalRevenue = backendOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const averageOrder = orderCount ? totalRevenue / orderCount : 0;
  const recentOrders = [...backendOrders].sort((a, b) => Number(b.id) - Number(a.id)).slice(0, 5);

  if (s.page === 'admin') return <>
    <h2>Admin Dashboard</h2>
    {ordersLoading && <p>Loading orders...</p>}
    {ordersError && <p style={{ color: 'red' }}>{ordersError}</p>}
    <div className="stats">{[
      ['Total Orders', orderCount], ['Total Order Value', currency(totalRevenue)],
      ['Users (Demo)', s.users.length], ['Products', s.catalog.length]
    ].map(([title, value]) => <div className="card" key={title}><p>{title}</p><h2>{value}</h2></div>)}</div>
    <div className="card"><h3>Recent Orders</h3>{recentOrders.length ? recentOrders.map(order =>
      <p key={order.id}>#{order.id} · {currency(Number(order.total || 0))} · {order.status}</p>
    ) : !ordersLoading && <p>No orders yet.</p>}</div>
  </>;

  if (s.page === 'manage-products') {
    const editingProduct = s.catalog.find(p => String(p.id) === String(edit));
    return <>
      <h2>Add / Edit Products</h2>
      <div className="card"><form onSubmit={saveProduct} key={edit ?? 'new'}>
        <div className="formgrid">
          <label>Product Name<input name="name" defaultValue={editingProduct?.name || ''} required /></label>
          <label>Category<select name="category" defaultValue={editingProduct?.category || cats[0]?.name || ''} required>
            {cats.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select></label>
          <label>Price<input name="price" type="number" min="0.01" step="0.01" defaultValue={editingProduct?.price ?? ''} required /></label>
          <label>Description<textarea name="description" defaultValue={editingProduct?.description || ''} /></label>
          <label>Image URL<input name="imageUrl" type="url" defaultValue={editingProduct?.imageUrl || ''} /></label>
        </div>
        <button className="btn blue" disabled={productSaving || !cats.length}>{productSaving ? 'Saving...' : edit !== null ? 'Update Product' : 'Add Product'}</button>
        {edit !== null && <button type="button" className="btn outline" onClick={() => setEdit(null)}>Cancel Edit</button>}
      </form></div>
      {s.catalog.map(p => <div className="listitem row" key={p.id}>
        <span>{p.emoji || '📦'} {p.name} · {currency(Number(p.price || 0))}</span>
        <div><button type="button" onClick={() => setEdit(p.id)} disabled={productSaving}>Edit</button>
        <button type="button" onClick={() => deleteProduct(p.id)} disabled={deletingId !== null || productSaving}>{deletingId === p.id ? 'Deleting...' : 'Delete'}</button></div>
      </div>)}
    </>;
  }

  if (s.page === 'manage-orders') return <>
    <h2>Manage Orders</h2>{ordersLoading && <p>Loading orders...</p>}{ordersError && <p>{ordersError}</p>}
    {backendOrders.length ? backendOrders.map(order => <div className="card row order" key={order.id}>
      <div><strong>#{order.id}</strong><p>{currency(Number(order.total || 0))}</p></div><span>{order.status}</span>
    </div>) : !ordersLoading && <div className="card">No orders yet.</div>}
  </>;

  if (s.page === 'manage-users') return <>
    <h2>Manage Users</h2>{usersLoading && <p>Loading users...</p>}
    {usersError && <p style={{ color: 'red' }}>{usersError}</p>}
    <div className="card">{backendUsers.length ? backendUsers.map(u => <div className="listitem row" key={u.id}>
      <div><strong>{u.name || 'Unnamed User'}</strong><p>{u.email}</p><small>User ID: {u.id}</small></div>
      <span className="tag">{u.role}</span>
    </div>) : !usersLoading && !usersError && <p>No users found.</p>}</div>
  </>;

  if (s.page === 'inventory') return <>
    <h2>Inventory Management</h2>{stockLoading && <p>Loading inventory...</p>}
    <div className="card">{s.catalog.map(p => {
      const stock = inventory[p.id], loadError = stockErrors[p.id];
      return <div className="listitem row" key={p.id}>
        <span>{p.emoji || '📦'} {p.name}</span>
        <label>Stock<input type="number" min="0" value={stockDrafts[p.id] ?? stock?.quantity ?? ''}
          disabled={stockLoading || !!loadError || stockSaving !== null}
          onChange={e => setStockDrafts(prev => ({ ...prev, [p.id]: e.target.value }))} /></label>
        {loadError && <small style={{ color: 'red' }}>Unable to load stock: {loadError}</small>}
        <button type="button" className="btn blue" disabled={stockLoading || stockSaving !== null || !!loadError || !stock?.id}
          onClick={() => saveStock(p.id)}>{stockSaving === p.id ? 'Saving...' : 'Save Stock'}</button>
      </div>;
    })}</div>
  </>;

  if (s.page === 'reports') return <>
    <h2>Sales Reports</h2><div className="stats">{[
      ['Orders', orderCount], ['Total Order Value', currency(totalRevenue)], ['Average Order', currency(averageOrder)]
    ].map(([title, value]) => <div className="card" key={title}><p>{title}</p><h2>{value}</h2></div>)}</div>
    <div className="card"><h3>Order Breakdown</h3>{backendOrders.map(order =>
      <div className="listitem row" key={order.id}><span>#{order.id}</span>{currency(Number(order.total || 0))}</div>
    )}{!backendOrders.length && !ordersLoading && <p>No orders yet.</p>}</div>
  </>;

  if (s.page === 'manage-categories') {
    const editingCategory = cats.find(c => String(c.id) === String(categoryEdit));
    return <>
      <h2>Category Management</h2>
      <div className="card">
        <form onSubmit={saveCategory} key={categoryEdit ?? 'new'}>
          <label>Category Name<input name="category" defaultValue={editingCategory?.name || ''} required /></label>
          <button className="btn blue" disabled={categorySaving}>{categorySaving ? 'Saving...' : categoryEdit !== null ? 'Update Category' : 'Add Category'}</button>
          {categoryEdit !== null && <button type="button" className="btn outline" onClick={() => setCategoryEdit(null)}>Cancel Edit</button>}
        </form>
        {cats.map(c => <div className="listitem row" key={c.id}>
          <span>{c.name}</span><div>
            <button type="button" onClick={() => setCategoryEdit(c.id)} disabled={categorySaving}>Edit</button>
            <button type="button" onClick={() => deleteCategory(c.id)} disabled={categoryDeleting !== null || categorySaving}>
              {categoryDeleting === c.id ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>)}
      </div>
    </>;
  }
  return null;
}
