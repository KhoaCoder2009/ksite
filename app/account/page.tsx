import type { Metadata } from "next";
import Link from "next/link";
import { signOutAction } from "@/lib/auth/actions";
import { requireUser } from "@/lib/auth/server";
import { formatVnd } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { RetryButton } from "@/components/retry-button";

export const metadata: Metadata = {
  title: "Tài khoản",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="site-shell section">
        <div className="status-panel status-error" role="alert">
          Khu vực tài khoản chưa được cấu hình. Hãy thiết lập các biến Supabase
          trong <code>.env.local</code>.
        </div>
      </div>
    );
  }

  const { supabase, profile } = await requireUser();
  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, status, total_vnd, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Account order query failed", error.code);
  }

  return (
    <div className="site-shell">
      <header className="page-heading">
        <p className="eyebrow">Tài khoản</p>
        <h1>Xin chào, {profile.full_name || "bạn"}.</h1>
        <p>Quản lý đơn hàng, phiên bản và quyền tải sản phẩm của bạn.</p>
      </header>

      <section aria-labelledby="account-orders" className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Lịch sử mua</p>
            <h2 id="account-orders">Đơn hàng</h2>
          </div>
          <form action={signOutAction}>
            <button className="button button-secondary" type="submit">
              Đăng xuất
            </button>
          </form>
        </div>
        {profile.role === "admin" ? (
          <p className="admin-account-link">
            <Link href="/admin">Mở trang quản trị</Link>
          </p>
        ) : null}

        {error ? (
          <div className="status-panel status-error" role="alert">
            Không tải được đơn hàng. Hãy thử tải lại trang.
            <RetryButton />
          </div>
        ) : orders.length === 0 ? (
          <div className="project-empty">
            <strong>Bạn chưa có đơn hàng.</strong>
            <p>
              Các sản phẩm đã mua và cập nhật phiên bản sẽ xuất hiện ở đây.
            </p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Mã đơn</th>
                  <th scope="col">Ngày tạo</th>
                  <th scope="col">Trạng thái</th>
                  <th scope="col">Tổng tiền</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <code>{order.id.slice(0, 8)}</code>
                    </td>
                    <td>
                      {new Intl.DateTimeFormat("vi-VN", {
                        dateStyle: "medium",
                      }).format(new Date(order.created_at))}
                    </td>
                    <td>{order.status}</td>
                    <td>{formatVnd(order.total_vnd)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="account-downloads" className="section section-bordered">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Sản phẩm đã mua</p>
            <h2 id="account-downloads">Tệp tải xuống</h2>
          </div>
        </div>
        <div className="status-panel">
          Tải xuống bảo mật và cập nhật phiên bản sẽ khả dụng sau khi tích hợp
          thanh toán ở giai đoạn tiếp theo.
        </div>
      </section>
    </div>
  );
}
