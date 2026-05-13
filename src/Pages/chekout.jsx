import { useContext, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ShopContext } from "../Context/ShopContext";
import { backend_url, currency } from "../App";
import "./checkout.css";

const emptyAddr = { name: "", phone: "", address: "", city: "", state: "", pin: "" };

export default function Checkout() {
  const nav = useNavigate();

  // ---- use your context cart/products ----
  const { products, cartItems, addToCart, removeFromCart, getTotalCartAmount } = useContext(ShopContext);

  // build a flat cart array from context (id, title, price, image, qty)
  const cart = useMemo(() => {
    if (!Array.isArray(products)) return [];
    return products
      .filter(p => cartItems[p.id] > 0)
      .map(p => ({
        id: p.id,
        title: p.name,
        price: Number(p.new_price || 0),
        image: backend_url + p.image,
        qty: cartItems[p.id]
      }));
  }, [products, cartItems]);

  // compute totals (keeps your free-shipping rule)
  const totals = useMemo(() => {
    const subtotal = cart.reduce((s, i) => s + (i.price * i.qty), 0);
    const shipping = subtotal > 999 ? 0 : (cart.length ? 69 : 0);
    const discount = 0;
    const total = subtotal + shipping - discount;
    return { subtotal, shipping, discount, total };
  }, [cart]);

  // ---- local checkout state ----
  const [addr, setAddr] = useState(emptyAddr);
  const [payment, setPayment] = useState("cod");
  const [note, setNote] = useState("");
  const [agree, setAgree] = useState(false);

  // qty controls using your context methods
  const decQty = (id) => removeFromCart(id);
  const incQty = (id) => addToCart(id);

  const canPlace =
    cart.length > 0 &&
    Object.values(addr).every(v => String(v).trim().length > 2) &&
    /^\d{10}$/.test(addr.phone) &&
    /^\d{6}$/.test(addr.pin) &&
    agree;

  const placeOrder = (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (!canPlace) {
      alert("Please complete address, valid phone (10 digits), PIN (6 digits), and agree to terms.");
      return;
    }

    const orderId = "ORD" + Math.floor(100000 + Math.random() * 899999);
    const payload = {
      orderId,
      total: totals.total,
      addr,
      payment,
      note,
      items: cart,
      ts: Date.now(),
    };

    // store last order for success page fallback
    localStorage.setItem("lastOrder", JSON.stringify(payload));

    // (Optional) clear cart on backend if you have an API; otherwise the success page just shows “thank you”.
    // For now, we rely on your context flow (cart will be zeroed as user navigates away/comes back if you implement a clear endpoint).

    nav(`/ordersuccess?oid=${orderId}&total=${totals.total}`, {
      replace: true,
      state: payload,
    });
  };

  return (
    <div className="checkout container">
      <h1>Checkout</h1>

      <div className="grid">
        {/* Left: address + payment */}
        <form className="card" onSubmit={placeOrder}>
          <h2>Shipping address</h2>
          <div className="form-grid">
            <input placeholder="Full name" value={addr.name} onChange={e=>setAddr({...addr, name:e.target.value})} />
            <input placeholder="Phone (10 digits)" value={addr.phone} onChange={e=>setAddr({...addr, phone:e.target.value})} />
            <input placeholder="Address / Street" value={addr.address} onChange={e=>setAddr({...addr, address:e.target.value})} className="full" />
            <input placeholder="City" value={addr.city} onChange={e=>setAddr({...addr, city:e.target.value})} />
            <input placeholder="State" value={addr.state} onChange={e=>setAddr({...addr, state:e.target.value})} />
            <input placeholder="PIN code" value={addr.pin} onChange={e=>setAddr({...addr, pin:e.target.value})} />
            <textarea placeholder="Order note (optional)" value={note} onChange={e=>setNote(e.target.value)} className="full" rows={3} />
          </div>

          <h2>Payment</h2>
          <div className="pay">
            <label><input type="radio" name="pay" value="cod" checked={payment==="cod"} onChange={()=>setPayment("cod")} /> Cash on Delivery</label>
            <label><input type="radio" name="pay" value="card" checked={payment==="card"} onChange={()=>setPayment("card")} /> Card (dummy)</label>
          </div>
          {payment === "card" && (
            <div className="form-grid">
              <input placeholder="Card number (dummy)" />
              <input placeholder="MM/YY" />
              <input placeholder="CVV" />
              <input placeholder="Name on card" className="full" />
            </div>
          )}

          <label className="agree">
            <input type="checkbox" checked={agree} onChange={(e)=>setAgree(e.target.checked)} />
            I agree to the Terms & Return Policy.
          </label>

          <button className="primary" disabled={!canPlace}>Place Order</button>
          <p className="back"><Link to="/cart">← Back to Cart</Link></p>
        </form>

        {/* Right: order summary */}
        <div className="card">
          <h2>Order Summary</h2>
          {cart.length === 0 ? (
            <p>Your cart is empty. <Link to="/">Shop now</Link></p>
          ) : (
            <>
              <ul className="items">
                {cart.map(i=>(
                  <li key={i.id} className="item">
                    <img src={i.image || "/placeholder.svg"} alt="" />
                    <div className="grow">
                      <div className="title">{i.title}</div>
                      <div className="price">{currency}{i.price} × {i.qty}</div>
                      <div className="qty">
                        <button onClick={()=>decQty(i.id)}>-</button>
                        <span>{i.qty}</span>
                        <button onClick={()=>incQty(i.id)}>+</button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="totals">
                <div><span>Subtotal</span><span>{currency}{totals.subtotal}</span></div>
                <div><span>Shipping</span><span>{totals.shipping ? `${currency}${totals.shipping}` : "FREE"}</span></div>
                {totals.discount ? <div><span>Discount</span><span>-{currency}{totals.discount}</span></div> : null}
                <div className="grand"><span>Total</span><span>{currency}{totals.total}</span></div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
