import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();

  return (
    <header className="border-b border-line bg-base/95 backdrop-blur sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="font-display text-xl tracking-tight">
          Service<span className="text-work">Hub</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1 text-sm">
          <NavLink
            to="/work"
            className={({ isActive }) =>
              `px-4 py-1.5 rounded-full border transition ${
                isActive ? "bg-work/15 border-work text-work" : "border-transparent text-muted hover:text-ink"
              }`
            }
          >
            Freelance Work
          </NavLink>
          <NavLink
            to="/learn"
            className={({ isActive }) =>
              `px-4 py-1.5 rounded-full border transition ${
                isActive ? "bg-learn/15 border-learn text-learn" : "border-transparent text-muted hover:text-ink"
              }`
            }
          >
            Online Courses
          </NavLink>
        </nav>

        <div className="flex items-center gap-4 text-sm">
          <Link to="/cart" className="relative text-muted hover:text-ink transition">
            Cart
            {count > 0 && (
              <span className="absolute -top-2 -right-3 bg-work text-base text-[10px] font-mono w-4 h-4 rounded-full flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>
          {user ? (
            <>
              <Link to={user.role === "ADMIN" ? "/admin" : "/dashboard"} className="text-muted hover:text-ink transition">
                {user.role === "ADMIN" ? "Admin" : "My orders"}
              </Link>
              <Link to="/account" className="text-muted hover:text-ink transition">
                Account
              </Link>
              <button onClick={logout} className="text-muted hover:text-ink transition">
                Log out
              </button>
            </>
          ) : (
            <Link to="/login" className="px-4 py-1.5 rounded-full bg-ink text-base font-medium hover:bg-work transition">
              Log in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}