import PageShell from "@/components/PageShell";
import { requireUser } from "@/lib/auth";
import { getDailyOrderReport, getTodayInAppTimezone, isValidReportDate } from "@/lib/data";
import { formatDate, formatIDR } from "@/lib/format";

export default async function DailyReportPage({ searchParams }) {
  const user = await requireUser();
  const { date } = await searchParams;
  const today = getTodayInAppTimezone();
  const selectedDate = date === undefined ? today : date;
  const validDate = isValidReportDate(selectedDate) && selectedDate <= today;
  const report = validDate ? await getDailyOrderReport(selectedDate) : null;
  const dateLabel = validDate
    ? new Intl.DateTimeFormat("id-ID", { dateStyle: "full", timeZone: "UTC" }).format(
        new Date(`${selectedDate}T00:00:00Z`),
      )
    : "";

  return (
    <PageShell user={user} title="Laporan Harian">
      <div className="report-toolbar">
        <div>
          <h2>Rekap akhir shift</h2>
          {validDate && <p>{dateLabel}</p>}
        </div>
        <form className="report-date-form" action="/reports" method="get">
          <label>
            Tanggal
            <input type="date" name="date" defaultValue={validDate ? selectedDate : ""} max={today} />
          </label>
          <button type="submit" className="primary">Tampilkan</button>
        </form>
      </div>

      {!validDate ? (
        <p className="message" role="alert">Tanggal laporan tidak valid.</p>
      ) : (
        <>
          <div className="stats report-stats">
            <article className="panel">
              <small>Total penjualan</small>
              <strong>{formatIDR(report.totalSales)}</strong>
            </article>
            <article className="panel">
              <small>Pesanan selesai</small>
              <strong>{report.orderCount}</strong>
            </article>
            <article className="panel">
              <small>Cash</small>
              <strong>{formatIDR(report.cashTotal)}</strong>
            </article>
            <article className="panel">
              <small>Transfer</small>
              <strong>{formatIDR(report.transferTotal)}</strong>
            </article>
            {report.unreportedTotal > 0 && (
              <article className="panel">
                <small>Metode belum tercatat</small>
                <strong>{formatIDR(report.unreportedTotal)}</strong>
              </article>
            )}
          </div>

          <section className="panel report-orders">
            <h2>Rincian pesanan selesai</h2>
            {report.orders.length === 0 ? (
              <p className="empty">Belum ada pesanan selesai pada tanggal ini.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Pesanan</th>
                      <th>Waktu</th>
                      <th>Kasir</th>
                      <th>Pembayaran</th>
                      <th className="report-amount">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.orders.map((order) => (
                      <tr key={order.id}>
                        <td>#{order.id}</td>
                        <td>{formatDate(order.createdAt)}</td>
                        <td>{order.cashier}</td>
                        <td>
                          {order.paymentMethod === "cash"
                            ? "Cash"
                            : order.paymentMethod === "transfer"
                              ? "Transfer"
                              : "Belum tercatat"}
                        </td>
                        <td className="report-amount">{formatIDR(order.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </PageShell>
  );
}
