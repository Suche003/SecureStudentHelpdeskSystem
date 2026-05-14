import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Tickets.css";

function MyTickets() {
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

  const getNotificationBadge = (ticket) => {
    if (ticket[5] === "Resolved" || ticket[5] === "Closed") {
      return <span className="notification-badge badge-closed">Completed</span>;
    }

    const latestResponse = getLatestResponse(ticket[0]);

    if (!latestResponse) {
      return (
        <span className="notification-badge badge-waiting">
          Waiting for Reply
        </span>
      );
    }

    if (latestResponse[4] !== "student") {
      return (
        <span className="notification-badge badge-new-response">
          New Response
        </span>
      );
    }

    return (
      <span className="notification-badge badge-waiting">
        Waiting for Reply
      </span>
    );
  };

  const activeTickets = tickets.filter(
    (ticket) => ticket[5] !== "Resolved" && ticket[5] !== "Closed"
  );

  const completedTickets = tickets.filter(
    (ticket) => ticket[5] === "Resolved" || ticket[5] === "Closed"
  );

  const renderTicketList = (title, ticketList, emptyText) => (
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
              </div>
            </div>

            <span className={getStatusClass(ticket[5])}>{ticket[5]}</span>

            {getNotificationBadge(ticket)}

            <Link
              to={`/tickets/${ticket[0]}/conversation`}
              className="response-link"
            >
              Open Chat
            </Link>
          </div>
        ))}

        {ticketList.length === 0 && (
          <div className="empty-state">{emptyText}</div>
        )}
      </div>
    </div>
  );

  return (
    <div className="page tickets-page">
      <div className="tickets-header tickets-header-row">
        <div>
          <h1>My Tickets</h1>
          <p>View your tickets and check new support responses.</p>
        </div>

        <Link to="/create-ticket" className="response-link top-create-btn">
          Create New Ticket
        </Link>
      </div>

      <div className="ticket-sections">
        {renderTicketList(
          "Active Tickets",
          activeTickets,
          "You do not have any active tickets."
        )}

        {renderTicketList(
          "Resolved / Closed Tickets",
          completedTickets,
          "You do not have any resolved or closed tickets."
        )}
      </div>
    </div>
  );
}

export default MyTickets;