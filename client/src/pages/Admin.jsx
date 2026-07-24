import { NavLink, Routes, Route, Navigate } from "react-router-dom";
import AdminAnalytics from "./admin/AdminAnalytics";
import AdminServices from "./admin/AdminServices";
import AdminOrders from "./admin/AdminOrders";
import AdminCoupons from "./admin/AdminCoupons";

export default function Admin() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-16">
      <h1 className="font-display text-3xl mb-8">Admin</h1>
      <div className="flex gap-1 mb-8 border-b border-line">
        {[
          ["Analytics", "/admin"],
          ["Listings", "/admin/services"],
          ["Orders", "/admin/orders"],
          ["Coupons", "/admin/coupons"],
        ].map(([label, to]) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/admin"}
            className={({ isActive }) =>
              `px-4 py-2.5 text-sm border-b-2 -mb-px transition ${
                isActive ? "border-work text-ink" : "border-transparent text-muted hover:text-ink"
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </div>

      <Routes>
        <Route index element={<AdminAnalytics />} />
        <Route path="services" element={<AdminServices />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="coupons" element={<AdminCoupons />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </div>
  );
}