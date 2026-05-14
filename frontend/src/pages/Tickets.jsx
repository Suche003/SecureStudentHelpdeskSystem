import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Tickets.css";

function Tickets() {
  const API = "http://localhost:3000";
  const token = localStorage.getItem("token");

  const [tickets, setTickets] = useState([]);
  const [responses, setResponses] = useState([]);

  const fetchData = async () => {
    const ticketRes = await fetch(`${API}/tickets`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const ticketData = await ticketRes.json();
    setTickets(Array.isArray(ticketData) ? ticketData : []);

    const responseRes = await fetch(`${API}/responses`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const responseData = await responseRes.json();
    setResponses(Array.isArray(responseData) ? responseData : []);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const deleteTicket = async (id) => {
    const res = await fetch(`${API}/tickets/${id}`, {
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

    fetchData();
  };

  const getStatusClass = (status) => {
    if (status === "Resolved" || status === "Closed") {
      return "badge badge-resolved";
    }

    if (status === "In Progress") {
      return "badge badge-progress";
    }

    return "badge badge-open";
  };

  const getLatestResponse = (ticketId) => {
    const ticketResponses = responses.filter(
      (response) => response[1] === ticketId
    );

    if (ticketResponses.length === 0) return null;

    return ticketResponses[ticketResponses.length - 1];
  };

  const getNotificationBadge = (ticketId) => {
    const latestResponse = getLatestResponse(ticketId);

    if (!latestResponse) {
      return (
        <span className="notification-badge badge-waiting">
          No Reply Yet
        </span>
      );
    }

    if (latestResponse[4] === "student") {
      return (
        <span className="notification-badge badge-student-replied">
          Student Replied
        </span>
      );
    }

    return (
      <span className="notification-badge badge-waiting">
        Waiting for Student
      </span>
    );
  };

  const newTickets = tickets.filter((ticket) => ticket[5] === "Open");

  const inProgressTickets = tickets.filter(
    (ticket) => ticket[5] === "In Progress"
  );

  const closedTickets = tickets.filter(
    (ticket) => ticket[5] === "Resolved" || ticket[5] === "Closed"
  );

  const renderTicketList = (title, ticketList) => (
    <div className="ticket-table-card">
      <h2>{title}</h2>

      <div className="ticket-list">
        {ticketList.map((ticket) => (
          <div className="ticket-item" key={ticket[0]}>
            <div className="ticket-main">
              <h3>{ticket[1]}</h3>

              <div className="ticket-meta">
                <span>#{ticket[0]}</span>
                <span>{ticket[3]}</span>
                <span>{ticket[4]} Priority</span>
                <span>Created by {ticket[6]}</span>
              </div>
            </div>

            <span className={getStatusClass(ticket[5])}>{ticket[5]}</span>

            {getNotificationBadge(ticket[0])}

            <Link
              to={`/tickets/${ticket[0]}/conversation`}
              className="response-link"
            >
              Open Chat
            </Link>

            <button
              className="delete-btn"
              onClick={() => deleteTicket(ticket[0])}
            >
              Delete
            </button>
          </div>
        ))}

        {ticketList.length === 0 && (
          <div className="empty-state">No tickets found.</div>
        )}
      </div>
    </div>
  );

  return (
    <div className="page tickets-page">
      <div className="tickets-header">
        <h1>Tickets Management</h1>
        <p>Monitor replies and manage student support tickets.</p>
      </div>

      <div className="ticket-sections">
        {renderTicketList("New Tickets", newTickets)}
        {renderTicketList("In Progress Tickets", inProgressTickets)}
        {renderTicketList("Closed / Resolved Tickets", closedTickets)}
      </div>
    </div>
  );
}

export default Tickets;