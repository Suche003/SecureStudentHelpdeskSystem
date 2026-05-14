import { useEffect, useState } from "react";
import "./Users.css";

function Users() {
  const API = "http://localhost:3000";
  const token = localStorage.getItem("token");

  const [users, setUsers] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [fieldError, setFieldError] = useState("");

  const [form, setForm] = useState({
    role: "student",
    name: "",
    userId: "",
    password: "",
  });

  const getEmailPostfix = (role = form.role) => {
    return role === "student"
      ? "@student.uni.au"
      : "@staff.uni.au";
  };

  const validateUserId = (value) => {
    const pattern = /^[A-Za-z]{2}[0-9]{4}$/;
    return pattern.test(value);
  };

  const getGeneratedEmail = (role, userId) => {
    const cleanUserId = userId
      .trim()
      .toUpperCase();

    return `${cleanUserId}${getEmailPostfix(role)}`;
  };

  const checkEmailExists = (role, userId) => {
    if (!userId.trim()) return false;

    const generatedEmail = getGeneratedEmail(
      role,
      userId
    );

    return users.some(
      (user) =>
        user[2].toLowerCase() ===
        generatedEmail.toLowerCase()
    );
  };

  const fetchUsers = async () => {
    const res = await fetch(`${API}/users`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (data.error) {
      alert(data.error);
      return;
    }

    setUsers(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const resetForm = () => {
    setForm({
      role: "student",
      name: "",
      userId: "",
      password: "",
    });

    setFieldError("");
    setShowCreateModal(false);
  };

  const handleChange = (e) => {
    const updatedForm = {
      ...form,
      [e.target.name]: e.target.value,
    };

    setForm(updatedForm);

    const cleanUserId =
      updatedForm.userId.trim().toUpperCase();

    if (
      cleanUserId &&
      !validateUserId(cleanUserId)
    ) {
      setFieldError(
        "ID must have 2 letters followed by 4 numbers. Example: IT2024"
      );
      return;
    }

    if (
      checkEmailExists(
        updatedForm.role,
        updatedForm.userId
      )
    ) {
      setFieldError(
        "This email already exists. Please use a different ID."
      );
      return;
    }

    setFieldError("");
  };

  const createUser = async (e) => {
  e.preventDefault();

  const cleanUserId =
    form.userId.trim().toUpperCase();

  if (!validateUserId(cleanUserId)) {
    setFieldError(
      "ID must have 2 letters followed by 4 numbers. Example: IT2024"
    );
    return;
  }

  if (
    checkEmailExists(
      form.role,
      cleanUserId
    )
  ) {
    setFieldError(
      "This email already exists. Please use a different ID."
    );
    return;
  }

  const email = getGeneratedEmail(
    form.role,
    cleanUserId
  );

  const res = await fetch(`${API}/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      name: form.name,
      email,
      password: form.password,
      role: form.role,
    }),
  });

  const data = await res.json();

  if (data.error) {
    setFieldError(data.error);
    return;
  }

  resetForm();
  fetchUsers();
};

  const deleteUser = async (id) => {
    const confirmDelete =
      window.confirm("Delete this user?");

    if (!confirmDelete) return;

    const res = await fetch(
      `${API}/users/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await res.json();

    if (data.error) {
      alert(data.error);
      return;
    }

    fetchUsers();
  };

  const roleLabel = (role) => {
    if (role === "student") return "Student";
    if (role === "support_staff")
      return "Staff";
    if (role === "admin") return "Admin";
    return role;
  };

  return (
    <div className="page users-page">
      <div className="users-header-row">
        <div className="users-header">
          <h1>Users Management</h1>

          <p>
            View and manage student and
            support staff accounts.
          </p>
        </div>

        <button
          className="create-user-link"
          onClick={() =>
            setShowCreateModal(true)
          }
        >
          Create User
        </button>
      </div>

      {showCreateModal && (
        <div className="user-modal-overlay">
          <div className="user-modal">
            <div className="user-modal-header">
              <h2>Create User</h2>

              <button
                className="modal-close-btn"
                onClick={resetForm}
              >
                ×
              </button>
            </div>

            <form
              onSubmit={createUser}
              className="user-form"
            >
              <select
                name="role"
                value={form.role}
                onChange={handleChange}
              >
                <option value="student">
                  Student
                </option>

                <option value="support_staff">
                  Support Staff
                </option>
              </select>

              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={form.name}
                onChange={handleChange}
                required
              />

              <div className="email-builder">
                <input
                  type="text"
                  name="userId"
                  placeholder={
                    form.role === "student"
                      ? "Student ID e.g. IT2024"
                      : "Staff ID e.g. ST1234"
                  }
                  value={form.userId}
                  onChange={handleChange}
                  required
                />

                <span>
                  {getEmailPostfix()}
                </span>
              </div>

              {fieldError && (
                <small className="field-error">
                  {fieldError}
                </small>
              )}

              <input
                type="password"
                name="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                required
              />

              <button type="submit">
                Create User
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="user-table-card full-users-card">
        <h2>All Users</h2>

        <div className="user-table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Official Email</th>
                <th>Role</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user[0]}>
                  <td>{user[0]}</td>

                  <td>{user[1]}</td>

                  <td>{user[2]}</td>

                  <td>
                    <span className="role-pill">
                      {roleLabel(user[3])}
                    </span>
                  </td>

                  <td>
                    <button
                      className="delete-btn"
                      onClick={() =>
                        deleteUser(user[0])
                      }
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {users.length === 0 && (
                <tr>
                  <td colSpan="5">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Users;