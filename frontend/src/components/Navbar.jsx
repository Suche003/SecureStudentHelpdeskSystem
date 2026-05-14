import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  const location = useLocation();

  const token = localStorage.getItem("token");

  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const isAdmin =
    user?.role === "admin";

  const isStudent =
    user?.role === "student";

  const isStaff =
    user?.role === "admin" ||
    user?.role === "support_staff";

  const roleLabel =
    user?.role === "student"
      ? "Student"
      : user?.role === "support_staff"
      ? "Staff"
      : user?.role === "admin"
      ? "Admin"
      : user?.role;

  const logout = () => {
    localStorage.removeItem("token");

    localStorage.removeItem("user");

    navigate("/login");
  };

  const isActive = (path) =>
    location.pathname === path;

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        UniAssist
      </Link>

      <div className="nav-links">
        <Link
          to="/"
          className={
            isActive("/")
              ? "nav-active"
              : ""
          }
        >
          Home
        </Link>

        {token && (
          <Link
            to="/dashboard"
            className={
              isActive("/dashboard")
                ? "nav-active"
                : ""
            }
          >
            Dashboard
          </Link>
        )}

        {token && isAdmin && (
          <Link
            to="/users"
            className={
              isActive("/users")
                ? "nav-active"
                : ""
            }
          >
            Users
          </Link>
        )}

        {token && isStudent && (
          <Link
            to="/create-ticket"
            className={
              isActive(
                "/create-ticket"
              )
                ? "nav-active"
                : ""
            }
          >
            Create Ticket
          </Link>
        )}

        {token && isStudent && (
          <Link
            to="/my-tickets"
            className={
              isActive("/my-tickets")
                ? "nav-active"
                : ""
            }
          >
            My Tickets
          </Link>
        )}

        {token && isStaff && (
          <Link
            to="/tickets"
            className={
              isActive("/tickets")
                ? "nav-active"
                : ""
            }
          >
            Tickets
          </Link>
        )}

        {token && (
          <Link
            to="/announcements"
            className={
              isActive(
                "/announcements"
              )
                ? "nav-active"
                : ""
            }
          >
            Announcements
          </Link>
        )}

        {token && (
          <Link
            to="/profile"
            className={
              isActive("/profile")
                ? "nav-active"
                : ""
            }
          >
            Profile
          </Link>
        )}

        {!token && (
          <Link
            to="/login"
            className={
              isActive("/login")
                ? "nav-active"
                : ""
            }
          >
            Login
          </Link>
        )}

        {token && (
          <>
            <span className="user-badge">
              {user?.name}(
              {roleLabel})
            </span>

            <button
              onClick={logout}
              className="logout-btn"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;