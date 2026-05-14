import { useEffect, useState } from "react";
import "./Responses.css";

function Responses() {
  const API = "http://localhost:3000";

  const [responses, setResponses] = useState([]);

  const [responseForm, setResponseForm] = useState({
    ticket_id: "",
    message: "",
    responded_by: 1,
    responder_role: "student",
  });

  const fetchResponses = async () => {
    const res = await fetch(`${API}/responses`);
    const data = await res.json();
    setResponses(data);
  };

  useEffect(() => {
    fetchResponses();
  }, []);

  const handleChange = (e) => {
    setResponseForm({
      ...responseForm,
      [e.target.name]: e.target.value,
    });
  };

  const createResponse = async (e) => {
    e.preventDefault();

    await fetch(`${API}/responses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ticket_id: Number(responseForm.ticket_id),
        message: responseForm.message,
        responded_by: Number(responseForm.responded_by),
        responder_role: responseForm.responder_role,
      }),
    });

    setResponseForm({
      ticket_id: "",
      message: "",
      responded_by: 1,
      responder_role: "student",
    });

    fetchResponses();
  };

  const deleteResponse = async (id) => {
    await fetch(`${API}/responses/${id}`, {
      method: "DELETE",
    });

    fetchResponses();
  };

  return (
    <div className="page responses-page">
      <div className="responses-header">
        <h1>Ticket Responses</h1>
        <p>Add and manage replies for student support tickets.</p>
      </div>

      <div className="responses-layout">
        <div className="response-form-card">
          <h2>Add Response</h2>

          <form onSubmit={createResponse} className="response-form">
            <input
              type="number"
              name="ticket_id"
              placeholder="Ticket ID"
              value={responseForm.ticket_id}
              onChange={handleChange}
              required
            />

            <textarea
              name="message"
              placeholder="Response Message"
              value={responseForm.message}
              onChange={handleChange}
              required
            />

            <select
              name="responder_role"
              value={responseForm.responder_role}
              onChange={handleChange}
            >
              <option value="student">Student</option>
              <option value="admin">Admin</option>
              <option value="support_staff">Support Staff</option>
            </select>

            <button type="submit">Add Response</button>
          </form>
        </div>

        <div className="response-table-card">
          <h2>All Responses</h2>

          <div className="response-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Ticket ID</th>
                  <th>Message</th>
                  <th>Responded By</th>
                  <th>Role</th>
                  <th>Created At</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {responses.map((response) => (
                  <tr key={response[0]}>
                    <td>{response[0]}</td>
                    <td>{response[1]}</td>
                    <td>{response[2]}</td>
                    <td>{response[3]}</td>
                    <td>
                      <span className="role-badge">{response[4]}</span>
                    </td>
                    <td>{response[5]}</td>
                    <td>
                      <button
                        className="delete-btn"
                        onClick={() => deleteResponse(response[0])}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {responses.length === 0 && (
                  <tr>
                    <td colSpan="7">No responses found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Responses;