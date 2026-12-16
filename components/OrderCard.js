import { STATUS, formatDate } from "@/lib/format";
import { money } from "@/lib/shared";

export default function OrderCard({ order, children }) {
  return (
    <article className="panel">
      <div className="panel-head">
        <div>
          <h2>Order #{order.id}</h2>
          <small>
            {formatDate(order.createdAt)} • {order.orderType}
            {order.customer && ` • ${order.customer}`}
            {order.paymentMethod && ` • ${order.paymentMethod === "cash" ? "Cash" : "Transfer"}`}
          </small>
        </div>
        <span className={`status ${order.status}`}>{STATUS[order.status]}</span>
      </div>
      <ul>
        {order.items.map((item) => (
          <li key={item.id}>
            <span>
              {item.qty}× {item.name} ({item.size})
            </span>
            <span>{money(item.unitPrice * item.qty)}</span>
          </li>
        ))}
      </ul>
      <div className="panel-foot">
        <strong>Total {money(order.total)}</strong>
        {children}
      </div>
    </article>
  );
}
