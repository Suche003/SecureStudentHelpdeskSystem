import { Link } from "react-router-dom";

function Home() {
  const isLoggedIn = localStorage.getItem("token");

  return (
    <div className="hero">
      <div className="hero-card">
        <h1>UniAssist</h1>

        <p>
          A modern university support platform for
          managing student helpdesk tickets,
          announcements, and communication in one
          secure place.
        </p>

        <div className="hero-actions">
          {isLoggedIn ? (
            <Link
              to="/dashboard"
              className="primary-link"
            >
              Go to Dashboard
            </Link>
          ) : (
            <Link
              to="/login"
              className="primary-link"
            >
              Get Started
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default Home;