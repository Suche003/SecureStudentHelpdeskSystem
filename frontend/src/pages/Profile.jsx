import "./Profile.css";

function Profile() {
  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  if (!user) {
    return (
      <div className="page profile-page">
        <div className="profile-card">
          <h1>No Profile Found</h1>

          <p>Please login again.</p>
        </div>
      </div>
    );
  }

  const firstLetter = user.name
    ? user.name.charAt(0).toUpperCase()
    : "U";

  const roleLabel =
    user?.role === "student"
      ? "Student"
      : user?.role === "support_staff"
      ? "Staff"
      : user?.role === "admin"
      ? "Admin"
      : user?.role;

  return (
    <div className="page profile-page">
      <div className="profile-card elegant-profile-card">
        <div className="profile-top">
          <div className="profile-avatar">
            {firstLetter}
          </div>

          <div>
            <h1>{user.name}</h1>

            <p className="profile-subtitle">
              UniAssist Account
            </p>
          </div>
        </div>

        <div className="profile-info-grid">
          <div className="profile-row">
            <div className="profile-label">
              Email Address
            </div>

            <div className="profile-value">
              {user.email}
            </div>
          </div>

          <div className="profile-row">
            <div className="profile-label">
              System Role
            </div>

            <div className="profile-value">
              <span className="role-highlight">
                {roleLabel}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;