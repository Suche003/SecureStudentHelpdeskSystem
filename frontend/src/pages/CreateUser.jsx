import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Users.css";

function CreateUser() {
  const API = "http://localhost:3000";
  const navigate = useNavigate();

  const [form, setForm] = useState({
    role: "student",
    name: "",
    userId: "",
    password: "",
  });

  const [error, setError] = useState("");

  const getEmailPostfix = () => {
    return form.role === "student" ? "@student.uni.au" : "@staff.uni.au";
  };

  const validateUserId = (value) => {
    const pattern = /^[A-Za-z]{2}[0-9]{4}$/;
    return pattern.test(value);
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  const createUser = async (e) => {
    e.preventDefault();

    const cleanUserId = form.userId.trim().toUpperCase();

    if (!validateUserId(cleanUserId)) {
      setError("ID must have 2 letters followed by 4 numbers. Example: IT2024");
      return;
    }

    const email = `${cleanUserId}${getEmailPostfix()}`;

    const res = await fetch(`${API}/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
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
      setError(data.error);
      return;
    }

    navigate("/users");
  };

  return (
    <div className="page users-page">
      <div className="users-header">
        <h1>Create User</h1>
        <p>Create student or support staff accounts with official email formats.</p>
      </div>

      <div className="user-form-card create-user-card">
        <h2>New User Details</h2>

        {error && <div className="error-box">{error}</div>}

        <form onSubmit={createUser} className="user-form">
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="student">Student</option>
            <option value="support_staff">Support Staff</option>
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
              placeholder={form.role === "student" ? "Student ID e.g. IT2024" : "Staff ID e.g. ST1234"}
              value={form.userId}
              onChange={handleChange}
              required
            />

            <span>{getEmailPostfix()}</span>
          </div>

          <small className="input-hint">
            ID format: first 2 letters + last 4 numbers. Example: IT2024
          </small>

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <button type="submit">Create User</button>
        </form>
      </div>
    </div>
  );
}

export default CreateUser;