import { createContext, useContext, useEffect, useState } from "react";
import { Routes, Route, Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { api, img, upload } from "./api.js";

const Ctx = createContext();
const useApp = () => useContext(Ctx);
const money = (n) => `$${Number(n).toFixed(2)}`;

function Provider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem("cart") || "[]"));
  useEffect(() => localStorage.setItem("cart", JSON.stringify(cart)), [cart]);
  const login = (u) => { localStorage.setItem("user", JSON.stringify(u)); setUser(u); };
  const logout = () => { localStorage.removeItem("user"); setUser(null); };
  const add = (p, qty = 1) =>
    setCart((c) => {
      const f = c.find((i) => i._id === p._id);
      return f
        ? c.map((i) => (i._id === p._id ? { ...i, qty: Math.min(i.qty + qty, p.countInStock) } : i))
        : [...c, { ...p, qty }];
    });
  const setQty = (id, qty) => setCart((c) => c.map((i) => (i._id === id ? { ...i, qty } : i)));
  const remove = (id) => setCart((c) => c.filter((i) => i._id !== id));
  const clear = () => setCart([]);
  return <Ctx.Provider value={{ user, login, logout, cart, add, setQty, remove, clear }}>{children}</Ctx.Provider>;
}

function Nav() {
  const { user, logout, cart } = useApp();
  const nav = useNavigate();
  const count = cart.reduce((s, i) => s + i.qty, 0);
  return (
    <nav>
      <div className="wrap">
        <Link to="/" className="logo">🛍️ Syntecxhub Store</Link>
        <Link to="/cart">Cart ({count})</Link>
        {user ? (
          <>
            {user.isAdmin && <Link to="/admin">Admin</Link>}
            <Link to="/orders">My Orders</Link>
            <button onClick={() => { logout(); nav("/"); }}>Logout ({user.name})</button>
          </>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </div>
    </nav>
  );
}

function Home() {
  const { add } = useApp();
  const [data, setData] = useState({ products: [], pages: 1 });
  const [cats, setCats] = useState([]);
  const [q, setQ] = useState({ keyword: "", category: "", sort: "newest", page: 1 });
  useEffect(() => { api("/products/categories").then(setCats).catch(() => {}); }, []);
  useEffect(() => {
    const qs = new URLSearchParams(Object.entries(q).filter(([, v]) => v)).toString();
    api(`/products?${qs}&limit=8`).then(setData).catch(() => {});
  }, [q]);
  const set = (k, v) => setQ({ ...q, [k]: v, page: k === "page" ? v : 1 });
  return (
    <div className="wrap">
      <div className="row">
        <input placeholder="Search products..." value={q.keyword} onChange={(e) => set("keyword", e.target.value)} />
        <select value={q.category} onChange={(e) => set("category", e.target.value)}>
          <option value="">All categories</option>
          {cats.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={q.sort} onChange={(e) => set("sort", e.target.value)}>
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
      </div>
      <div className="grid">
        {data.products.map((p) => (
          <div className="card" key={p._id}>
            <Link to={`/product/${p._id}`}><img src={img(p.image)} alt={p.name} /><h3>{p.name}</h3></Link>
            <div className="muted">{p.category}</div>
            <div className="price">{money(p.price)}</div>
            <button className="btn" disabled={!p.countInStock} onClick={() => add(p)} style={{ marginTop: 8 }}>
              {p.countInStock ? "Add to cart" : "Out of stock"}
            </button>
          </div>
        ))}
      </div>
      {!data.products.length && <p className="muted">No products found.</p>}
      <div className="row" style={{ marginTop: 20, justifyContent: "center" }}>
        {Array.from({ length: data.pages }, (_, i) => (
          <button key={i} className={`btn ${q.page === i + 1 ? "" : "gray"}`} style={{ flex: "none" }} onClick={() => set("page", i + 1)}>{i + 1}</button>
        ))}
      </div>
    </div>
  );
}

function ProductPage() {
  const { id } = useParams();
  const { add } = useApp();
  const nav = useNavigate();
  const [p, setP] = useState(null);
  const [qty, setQty] = useState(1);
  useEffect(() => { api(`/products/${id}`).then(setP).catch(() => setP(false)); }, [id]);
  if (p === false) return <div className="wrap">Product not found</div>;
  if (!p) return <div className="wrap">Loading...</div>;
  return (
    <div className="wrap two">
      <img src={img(p.image)} alt={p.name} style={{ width: "100%", borderRadius: 12 }} />
      <div>
        <h1>{p.name}</h1>
        <div className="muted">{p.brand} · {p.category}</div>
        <h2 className="price">{money(p.price)}</h2>
        <p>{p.description}</p>
        <p className={p.countInStock ? "ok" : "err"}>{p.countInStock ? `${p.countInStock} in stock` : "Out of stock"}</p>
        {p.countInStock > 0 && (
          <div className="row">
            <select value={qty} onChange={(e) => setQty(Number(e.target.value))}>
              {Array.from({ length: Math.min(p.countInStock, 10) }, (_, i) => <option key={i}>{i + 1}</option>)}
            </select>
            <button className="btn" onClick={() => { add(p, qty); nav("/cart"); }}>Add to cart</button>
          </div>
        )}
      </div>
    </div>
  );
}

function Cart() {
  const { cart, setQty, remove, user } = useApp();
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  return (
    <div className="wrap">
      <h2>Shopping Cart</h2>
      {!cart.length && <p>Cart is empty. <Link to="/" className="price">Go shopping</Link></p>}
      {cart.map((i) => (
        <div className="cartrow" key={i._id}>
          <img src={img(i.image)} alt="" />
          <div className="grow"><Link to={`/product/${i._id}`}>{i.name}</Link><div className="price">{money(i.price)}</div></div>
          <select style={{ width: 80 }} value={i.qty} onChange={(e) => setQty(i._id, Number(e.target.value))}>
            {Array.from({ length: Math.min(i.countInStock, 10) }, (_, n) => <option key={n}>{n + 1}</option>)}
          </select>
          <button className="btn red" onClick={() => remove(i._id)}>Remove</button>
        </div>
      ))}
      {cart.length > 0 && (
        <>
          <h3>Total: {money(total)}</h3>
          <Link className="btn" to={user ? "/checkout" : "/login?next=/checkout"}>Proceed to checkout</Link>
        </>
      )}
    </div>
  );
}

function Auth({ mode }) {
  const { login } = useApp();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const next = new URLSearchParams(location.search).get("next") || "/";
  const submit = async (e) => {
    e.preventDefault();
    try { login(await api(`/auth/${mode}`, "POST", f)); nav(next); } catch (e) { setErr(e.message); }
  };
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <form className="box" onSubmit={submit}>
      <h2>{mode === "login" ? "Login" : "Register"}</h2>
      {mode === "register" && <input placeholder="Name" value={f.name} onChange={on("name")} required />}
      <input type="email" placeholder="Email" value={f.email} onChange={on("email")} required />
      <input type="password" placeholder="Password" value={f.password} onChange={on("password")} required />
      {err && <div className="err">{err}</div>}
      <button className="btn">{mode === "login" ? "Login" : "Create account"}</button>
      {mode === "login" ? <Link to="/register">New here? Register</Link> : <Link to="/login">Already have an account? Login</Link>}
    </form>
  );
}

function Checkout() {
  const { cart, clear } = useApp();
  const nav = useNavigate();
  const [a, setA] = useState({ address: "", city: "", postalCode: "", country: "" });
  const [err, setErr] = useState("");
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const on = (k) => (e) => setA({ ...a, [k]: e.target.value });
  const place = async (e) => {
    e.preventDefault();
    try {
      await api("/orders", "POST", { items: cart.map((i) => ({ product: i._id, qty: i.qty })), shippingAddress: a, paymentMethod: "Cash on Delivery" });
      clear(); nav("/orders");
    } catch (e) { setErr(e.message); }
  };
  if (!cart.length) return <Navigate to="/cart" />;
  return (
    <form className="box" onSubmit={place}>
      <h2>Checkout</h2>
      <input placeholder="Address" value={a.address} onChange={on("address")} required />
      <input placeholder="City" value={a.city} onChange={on("city")} required />
      <input placeholder="Postal code" value={a.postalCode} onChange={on("postalCode")} required />
      <input placeholder="Country" value={a.country} onChange={on("country")} required />
      <div className="muted">Payment: Cash on Delivery</div>
      <h3>Total: {money(total)}</h3>
      {err && <div className="err">{err}</div>}
      <button className="btn">Place order</button>
    </form>
  );
}

function OrderTable({ orders, admin, onStatus }) {
  return (
    <table>
      <thead><tr><th>Date</th>{admin && <th>Customer</th>}<th>Items</th><th>Total</th><th>Status</th></tr></thead>
      <tbody>
        {orders.map((o) => (
          <tr key={o._id}>
            <td>{new Date(o.createdAt).toLocaleDateString()}</td>
            {admin && <td>{o.user?.name}<br /><span className="muted">{o.user?.email}</span></td>}
            <td>{o.items.map((i) => `${i.name} x${i.qty}`).join(", ")}</td>
            <td>{money(o.total)}</td>
            <td>
              {admin ? (
                <select value={o.status} onChange={(e) => onStatus(o._id, e.target.value)}>
                  {["Pending", "Shipped", "Delivered", "Cancelled"].map((s) => <option key={s}>{s}</option>)}
                </select>
              ) : o.status}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function MyOrders() {
  const [orders, setOrders] = useState([]);
  useEffect(() => { api("/orders/mine").then(setOrders).catch(() => {}); }, []);
  return <div className="wrap"><h2>My Orders</h2>{orders.length ? <OrderTable orders={orders} /> : <p>No orders yet.</p>}</div>;
}

const empty = { name: "", description: "", price: "", category: "", brand: "", image: "", countInStock: "" };

function Admin() {
  const [tab, setTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [f, setF] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState("");
  const loadP = () => api("/products?limit=50").then((d) => setProducts(d.products));
  const loadO = () => api("/orders").then(setOrders);
  useEffect(() => { loadP(); loadO(); }, []);
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const pick = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try { const url = await upload(file); setF((x) => ({ ...x, image: url })); setMsg(""); } catch (err) { setMsg(err.message); }
  };
  const save = async (e) => {
    e.preventDefault();
    const body = { ...f, price: Number(f.price), countInStock: Number(f.countInStock) };
    try {
      editId ? await api(`/products/${editId}`, "PUT", body) : await api("/products", "POST", body);
      setF(empty); setEditId(null); setMsg(""); loadP();
    } catch (e) { setMsg(e.message); }
  };
  const del = async (id) => { if (confirm("Delete this product?")) { await api(`/products/${id}`, "DELETE"); loadP(); } };
  const status = async (id, s) => { await api(`/orders/${id}/status`, "PUT", { status: s }); loadO(); };
  return (
    <div className="wrap">
      <h2>Admin Dashboard</h2>
      <div className="tabs">
        <button className={`btn ${tab === "products" ? "on" : "gray"}`} onClick={() => setTab("products")}>Products ({products.length})</button>
        <button className={`btn ${tab === "orders" ? "on" : "gray"}`} onClick={() => setTab("orders")}>Orders ({orders.length})</button>
      </div>
      {tab === "orders" ? <OrderTable orders={orders} admin onStatus={status} /> : (
        <>
          <form className="card" onSubmit={save} style={{ marginBottom: 20 }}>
            <h3>{editId ? "Edit product" : "Add product"}</h3>
            <div className="row">
              <input placeholder="Name" value={f.name} onChange={on("name")} required />
              <input type="number" step="0.01" placeholder="Price" value={f.price} onChange={on("price")} required />
              <input type="number" placeholder="Stock" value={f.countInStock} onChange={on("countInStock")} required />
            </div>
            <div className="row">
              <input placeholder="Category" value={f.category} onChange={on("category")} required />
              <input placeholder="Brand" value={f.brand} onChange={on("brand")} />
              <input placeholder="Image URL" value={f.image} onChange={on("image")} />
            </div>
            <div className="row" style={{ alignItems: "center" }}>
              <input type="file" accept="image/*" onChange={pick} />
              {f.image && <img src={img(f.image)} alt="" style={{ width: 70, height: 70, objectFit: "cover", borderRadius: 8, flex: "none", minWidth: 0 }} />}
            </div>
            <textarea placeholder="Description" value={f.description} onChange={on("description")} required />
            {msg && <div className="err">{msg}</div>}
            <div className="row" style={{ marginTop: 10 }}>
              <button className="btn">{editId ? "Update" : "Add"}</button>
              {editId && <button type="button" className="btn gray" onClick={() => { setF(empty); setEditId(null); }}>Cancel</button>}
            </div>
          </form>
          <table>
            <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>{p.name}</td><td>{p.category}</td><td>{money(p.price)}</td><td>{p.countInStock}</td>
                  <td>
                    <button className="btn" onClick={() => { setEditId(p._id); setF(p); window.scrollTo(0, 0); }}>Edit</button>{" "}
                    <button className="btn red" onClick={() => del(p._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}

const Guard = ({ admin, children }) => {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" />;
  if (admin && !user.isAdmin) return <Navigate to="/" />;
  return children;
};

export default function App() {
  return (
    <Provider>
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/register" element={<Auth mode="register" />} />
        <Route path="/checkout" element={<Guard><Checkout /></Guard>} />
        <Route path="/orders" element={<Guard><MyOrders /></Guard>} />
        <Route path="/admin" element={<Guard admin><Admin /></Guard>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Provider>
  );
}
