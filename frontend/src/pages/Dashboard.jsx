import { Link } from "react-router-dom";

function Dashboard() {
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

  return (
    <div className="page">
      <div className="dashboard-header">
        <div className="dashboard-greeting">
          <span className="dashboard-hi">
            Hi, {user?.name?.split(" ")[0]} 👋
          </span>

          <h1>UniAssist Dashboard</h1>

          <p>
            You are logged in as{" "}
            <strong>{roleLabel}</strong>.
          </p>
        </div>
      </div>

      <div className="dashboard-grid">
        {isAdmin && (
          <Link
            to="/users"
            className="dashboard-card"
          >
            <h2>Users</h2>

            <p>
              Admin-only user management
            </p>
          </Link>
        )}

        {isStudent && (
          <Link
            to="/create-ticket"
            className="dashboard-card"
          >
            <h2>Create Ticket</h2>

            <p>
              Submit a new support request
            </p>
          </Link>
        )}

        {isStudent && (
          <Link
            to="/my-tickets"
            className="dashboard-card"
          >
            <h2>My Tickets</h2>

            <p>
              Track your support requests and
              replies
            </p>
          </Link>
        )}

        {isStaff && (
          <Link
            to="/tickets"
            className="dashboard-card"
          >
            <h2>Tickets</h2>

            <p>
              Manage student support tickets
            </p>
          </Link>
        )}

        <Link
          to="/announcements"
          className="dashboard-card"
        >
          <h2>Announcements</h2>

          <p>
            View important helpdesk notices
          </p>
        </Link>

        <Link
          to="/profile"
          className="dashboard-card"
        >
          <h2>Profile</h2>

          <p>
            View your logged-in account details
          </p>
        </Link>
      </div>
    </div>
  );
}

export default Dashboard;