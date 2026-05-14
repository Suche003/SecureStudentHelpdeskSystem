import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Tickets.css";

function CreateTicket() {
  const API = "http://localhost:3000";
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [ticketForm, setTicketForm] = useState({
    title: "",
    description: "",
    image_url: "",
    category: "Technical",
    priority: "Medium",
  });

  const handleChange = (e) => {
    setTicketForm({
      ...ticketForm,
      [e.target.name]: e.target.value,
    });
  };

  const createTicket = async (e) => {
    e.preventDefault();

    await fetch(`${API}/tickets`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
  body: JSON.stringify({
    title: ticketForm.title,
    description: ticketForm.description,
    category: ticketForm.category,
    priority: ticketForm.priority,
    status: "Open",
    created_by: 0,
  }),
});

    navigate("/my-tickets");
  };

  return (
    <div className="page tickets-page">
      <div className="tickets-header">
        <h1>Create New Ticket</h1>
        <p>Submit a new support request. </p>
      </div>

      <div className="ticket-form-card">
        <h2>Ticket Details</h2>

        <form onSubmit={createTicket} className="ticket-form">
          <input
            type="text"
            name="title"
            placeholder="Subject"
            value={ticketForm.title}
            onChange={handleChange}
            required
          />

          <textarea
            name="description"
            placeholder="Description"
            value={ticketForm.description}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="image_url"
            placeholder="Add image URL if any"
            value={ticketForm.image_url}
            onChange={handleChange}
          />

          <select
            name="category"
            value={ticketForm.category}
            onChange={handleChange}
          >
            <option value="Technical">Technical</option>
            <option value="Academic">Academic</option>
          </select>

          <select
            name="priority"
            value={ticketForm.priority}
            onChange={handleChange}
          >
            <option value="Low">Low Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="High">High Priority</option>
          </select>

          <button type="submit">Create Ticket</button>
        </form>
      </div>
    </div>
  );
}

export default CreateTicket;