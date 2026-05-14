import { useEffect, useState } from "react";
import "./Announcements.css";

function Announcements() {
  const API = "http://localhost:3000";
  const token = localStorage.getItem("token");

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const isStaff = user?.role === "admin" || user?.role === "support_staff";

  const [announcements, setAnnouncements] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const fetchAnnouncements = async () => {
    const res = await fetch(`${API}/announcements`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    setAnnouncements(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const resetForm = () => {
    setTitle("");
    setContent("");
    setEditingId(null);
    setShowForm(false);
  };

  const openCreateForm = () => {
    setTitle("");
    setContent("");
    setEditingId(null);
    setShowForm(true);
  };

  const openUpdateForm = (announcement) => {
    setEditingId(announcement[0]);
    setTitle(announcement[1]);
    setContent(announcement[2]);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      title,
      content,
      status: "Published",
      posted_by: user.id,
    };

    const url = editingId
      ? `${API}/announcements/${editingId}`
      : `${API}/announcements`;

    const method = editingId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (data.error) {
      alert(data.error);
      return;
    }

    resetForm();
    fetchAnnouncements();
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Delete this announcement?");
    if (!confirmDelete) return;

    const res = await fetch(`${API}/announcements/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (data.error) {
      alert(data.error);
      return;
    }

    fetchAnnouncements();
  };

  return (
    <div className="page announcements-page">
      <div className="announcements-header-row">
        <div>
          <h1>Announcements</h1>
          <p>
            {isStaff
              ? "Create and manage important helpdesk announcements."
              : "View important notices shared by the UniAssist support team."}
          </p>
        </div>

        {isStaff && (
          <button className="toggle-announcement-btn" onClick={openCreateForm}>
            Create Announcement
          </button>
        )}
      </div>

      {showForm && (
        <div className="announcement-modal-overlay">
          <div className="announcement-modal">
            <div className="announcement-modal-header">
              <h2>{editingId ? "Update Announcement" : "Create Announcement"}</h2>

              <button className="modal-close-btn" onClick={resetForm}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="announcement-modal-form">
              <input
                type="text"
                placeholder="Announcement Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <textarea
                placeholder="Announcement Content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />

              <button type="submit">
                {editingId ? "Update Announcement" : "Publish Announcement"}
              </button>
            </form>
          </div>
        </div>
      )}

      {isStaff ? (
        <div className="announcement-table-card">
          <h2>All Announcements</h2>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Content</th>
                  <th>Created At</th>
                  <th>Updated At</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {announcements.map((announcement) => (
                  <tr key={announcement[0]}>
                    <td>{announcement[1]}</td>
                    <td>
  <div className="announcement-content-cell">
    {announcement[2]}
  </div>
</td>
                    <td>
                      {announcement[5]
                        ? new Date(announcement[5]).toLocaleString()
                        : "-"}
                    </td>
                    <td>
                      {announcement[6] ? (
                        <span className="updated-badge">
                          {new Date(announcement[6]).toLocaleString()}
                        </span>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="action-buttons">
                      <button
                        className="update-btn"
                        onClick={() => openUpdateForm(announcement)}
                      >
                        Update
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(announcement[0])}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {announcements.length === 0 && (
                  <tr>
                    <td colSpan="5">No announcements found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="student-announcement-list">
          {announcements.map((announcement) => (
            <div key={announcement[0]} className="student-announcement-card">
              <div className="announcement-icon">📢</div>

              <div>
                <h2>{announcement[1]}</h2>
                <p>{announcement[2]}</p>

                <div className="announcement-footer">
  <span>
    Posted on{" "}
    {announcement[5]
      ? new Date(announcement[5]).toLocaleString()
      : "-"}
  </span>

  {announcement[6] && (
    <span className="student-updated-badge">
      ✦ Updated on{" "}
      {new Date(announcement[6]).toLocaleString()}
    </span>
  )}
</div>
              </div>
            </div>
          ))}

          {announcements.length === 0 && (
            <div className="empty-state">No announcements found.</div>
          )}
        </div>
      )}
    </div>
  );
}

export default Announcements;