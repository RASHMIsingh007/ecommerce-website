import { useEffect, useMemo } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { currency } from "../App";
import "./ordersuccess.css";

export default function OrderSuccess() {
  const { state } = useLocation() || {};
  const [params] = useSearchParams();

  // try state first, then URL, then lastOrder in localStorage
  const data = useMemo(() => {
    if (state?.orderId) return state;
    const oid = params.get("oid");
    const total = Number(params.get("total") || 0);
    if (oid) return { orderId: oid, total };
    try {
      const saved = JSON.parse(localStorage.getItem("lastOrder"));
      return saved || { orderId: oid, total };
    } catch {
      return { orderId: oid, total };
    }
  }, [state, params]);

  useEffect(() => {
    // optional: clear "lastOrder" after landing, or keep for a while
    // localStorage.removeItem("lastOrder");
  }, []);

  return (
    <div className="container ordersuccess">
      <div className="card p-6 text-center">
        <h1>✅ Order Placed Successfully</h1>
        <p className="muted">Thank you for your purchase!</p>

        <div className="summary">
          <div><span>Order ID</span><strong>{data.orderId || "N/A"}</strong></div>
          <div><span>Amount Paid</span><strong>{currency}{Number(data.total || 0)}</strong></div>
        </div>

        {data.addr ? (
          <div className="ship card mt-4">
            <h3>Shipping To</h3>
            <p>{data.addr.name}</p>
            <p>{data.addr.address}</p>
            <p>{data.addr.city}, {data.addr.state} – {data.addr.pin}</p>
            <p>Phone: {data.addr.phone}</p>
            <p className="muted">Payment: {data.payment?.toUpperCase?.() || "N/A"}</p>
          </div>
        ) : null}

        <div className="actions mt-6">
          <Link className="btn" to="/">Continue Shopping</Link>
          <Link className="btn outline" to="/orders">View Orders (coming soon)</Link>
        </div>
      </div>
    </div>
  );
}
