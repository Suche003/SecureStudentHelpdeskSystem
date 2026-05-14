import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./TicketConversation.css";

function TicketConversation() {
  const API = "http://localhost:3000";
  const token = localStorage.getItem("token");

  const { id } = useParams();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const isStudent = user?.role === "student";

  const isStaff = user?.role === "admin" || user?.role === "support_staff";

  const [ticket, setTicket] = useState(null);
  const [responses, setResponses] = useState([]);
  const [message, setMessage] = useState("");

  const backPath = isStudent ? "/my-tickets" : "/tickets";

  const fetchData = async () => {
    const ticketRes = await fetch(`${API}/tickets`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const ticketData = await ticketRes.json();

    const selectedTicket = Array.isArray(ticketData)
      ? ticketData.find((item) => item[0] === Number(id))
      : null;

    setTicket(selectedTicket || null);

    const responseRes = await fetch(`${API}/responses`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const responseData = await responseRes.json();

    const ticketResponses = Array.isArray(responseData)
      ? responseData.filter((response) => response[1] === Number(id))
      : [];

    setResponses(ticketResponses);
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const lastResponse =
    responses.length > 0 ? responses[responses.length - 1] : null;

  const lastRole = lastResponse ? lastResponse[4] : null;

  const canReply = () => {
    if (!ticket) return false;

    if (ticket[5] === "Closed" || ticket[5] === "Resolved") {
      return false;
    }

    if (responses.length === 0) {
      return isStaff;
    }

    if (isStudent && lastRole !== "student") {
      return true;
    }

    if (isStaff && lastRole === "student") {
      return true;
    }

    return false;
  };

  const addResponse = async (e) => {
    e.preventDefault();

    const res = await fetch(`${API}/responses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
  ticket_id: Number(id),
  message,
  responded_by: 0,
  responder_role: "",
}),
    });

    const data = await res.json();

    if (data.error) {
      alert(data.error);
      return;
    }

    setMessage("");
    fetchData();
  };

  const closeTicket = async () => {
  const res = await fetch(`${API}/tickets/${ticket[0]}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      id: ticket[0],
      title: ticket[1],
      description: ticket[2],
      category: ticket[3],
      priority: ticket[4],
      status: "Closed",
      created_by: user.id,
    }),
  });

  const data = await res.json();

  if (data.error) {
    alert(data.error);
    return;
  }

  fetchData();
};

const updateTicketStatus = async (newStatus) => {
  const res = await fetch(`${API}/tickets/${ticket[0]}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      id: ticket[0],
      title: ticket[1],
      description: ticket[2],
      category: ticket[3],
      priority: ticket[4],
      status: newStatus,
      created_by: user.id,
    }),
  });

  const data = await res.json();

  if (data.error) {
    alert(data.error);
    return;
  }

  fetchData();
};

  if (!ticket) {
    return (
      <div className="page conversation-page">
        <Link to={backPath} className="back-link">
          ← Back to Tickets
        </Link>

        <h1>Ticket not found</h1>
      </div>
    );
  }

  return (
    <div className="page conversation-page">
      <Link to={backPath} className="back-link">
        ↩  Back to Tickets
      </Link>

      <div className="conversation-header">
        <h1>Ticket Conversation</h1>
        <p>View ticket details and continue the support conversation.</p>
      </div>

      <div className="conversation-layout">
        <div className="ticket-summary-card">
          <h2>Ticket Summary</h2>

          <div className="summary-row">
            <div className="summary-label">Ticket ID</div>
            <div className="summary-value">{ticket[0]}</div>
          </div>

          <div className="summary-row">
            <div className="summary-label">Subject</div>
            <div className="summary-value">{ticket[1]}</div>
          </div>

          <div className="summary-row">
            <div className="summary-label">Description</div>
            <div className="summary-value">{ticket[2]}</div>
          </div>

          <div className="summary-row">
            <div className="summary-label">Category</div>
            <div className="summary-value">{ticket[3]}</div>
          </div>

          <div className="summary-row">
            <div className="summary-label">Priority</div>
            <div className="summary-value">{ticket[4]}</div>
          </div>

          <div className="summary-row">
            <div className="summary-label">Status</div>
            <div className="summary-value">{ticket[5]}</div>
          </div>

          {isStaff && (
            <div className="summary-row">
              <div className="summary-label">Admin/Support Status</div>

              <select
                value={ticket[5]}
                onChange={(e) => updateTicketStatus(e.target.value)}
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          )}

          {isStudent && ticket[5] !== "Closed" && (
            <button className="close-ticket-btn" onClick={closeTicket}>
              Close Ticket
            </button>
          )}
        </div>

        <div className="chat-card">
          <h2>Responses</h2>

          <div className="chat-thread">
            {responses.length === 0 && (
              <div className="reply-disabled">No responses yet.</div>
            )}

            {responses.map((response) => (
  <div
    key={response[0]}
    className={
      response[4] === "student"
        ? "message-bubble message-student"
        : "message-bubble message-staff"
    }
  >
    <div className="message-role">
      {response[4] === "support_staff"
        ? "Support Service"
        : response[4] === "admin"
        ? "Administrator"
        : "Student"}
    </div>

    <div className="message-text">
      {response[2]}
    </div>

    <div className="message-time">
      {new Date(response[5]).toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })}
    </div>
  </div>
))}
          </div>

          {canReply() ? (
            <form onSubmit={addResponse} className="reply-form">
              <textarea
                placeholder="Type your response..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />

              <button type="submit">Send Response</button>
            </form>
          ) : (
            <div className="reply-disabled">
              {ticket[5] === "Closed" || ticket[5] === "Resolved"
                ? "This ticket is closed/resolved."
                : "Please wait for the other party response."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TicketConversation;