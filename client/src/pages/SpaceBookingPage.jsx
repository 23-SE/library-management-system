import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export default function SpaceBookingPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    spaceId: "1",
    date: "",
    startTime: "",
    endTime: "",
  });
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  const today = new Date().toLocaleDateString("en-CA");
  const maxDate = new Date(
    new Date().setFullYear(new Date().getFullYear() + 1),
  ).toLocaleDateString("en-CA");

  // Fixed: Moved fetch logic inside useEffect to satisfy strict linters
  useEffect(() => {
    const fetchMyBookings = async () => {
      if (!token) return;
      try {
        const res = await axios.get(
          `${API}/bookings/mine`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        setBookings(res.data);
      } catch (err) {
        console.error("Failed to fetch bookings", err);
      }
    };

    if (!token) {
      navigate("/login");
    } else {
      fetchMyBookings();
    }
  }, [token, navigate]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });

    if (form.date < today) {
      setStatus({
        type: "error",
        message: "Date cannot be in the past.",
      });
      return;
    }

    const year = Number(form.date.slice(0, 4));
    if (form.date > maxDate || year > new Date().getFullYear() + 1) {
      setStatus({
        type: "error",
        message: "Date cannot be more than 1 year in the future.",
      });
      return;
    }

    if (form.startTime >= form.endTime) {
      setStatus({
        type: "error",
        message: "End time must be after start time.",
      });
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${API}/bookings`,
        {
          spaceId: Number(form.spaceId),
          date: form.date,
          startTime: form.startTime,
          endTime: form.endTime,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setStatus({
        type: "success",
        message: "Booking confirmed successfully!",
      });
      setForm({ spaceId: "1", date: "", startTime: "", endTime: "" });

      // Refresh the list after booking
      const res = await axios.get(
        `${API}/bookings/mine`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setBookings(res.data);
    } catch (error) {
      const statusCode = error.response?.status;
      const apiMessage = error.response?.data?.message;

      if (statusCode === 401) {
        navigate("/login");
      } else if (statusCode === 409) {
        setStatus({
          type: "error",
          message: apiMessage || "This space is already booked for that time.",
        });
      } else if (statusCode === 400) {
        const msg = Array.isArray(apiMessage)
          ? apiMessage.join(", ")
          : apiMessage;
        setStatus({
          type: "error",
          message: msg || "Invalid booking details.",
        });
      } else {
        setStatus({
          type: "error",
          message:
            "Network error. The server may be waking up, please try again.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "600px", margin: "0 auto" }}>
      <h2>Book a Study Space</h2>

      {status.message && (
        <div
          style={{
            padding: "10px",
            marginBottom: "1rem",
            borderRadius: "4px",
            backgroundColor: status.type === "success" ? "#d4edda" : "#f8d7da",
            color: status.type === "success" ? "#155724" : "#721c24",
          }}
        >
          {status.message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="booking-form">
        <label>Select Space:</label>
        <select
          name="spaceId"
          value={form.spaceId}
          onChange={handleChange}
          required
        >
          <option value="1">Study Room A (4 seats)</option>
          <option value="2">Study Room B (6 seats)</option>
        </select>

        <label>Date:</label>
        <input
          type="date"
          name="date"
          value={form.date}
          onChange={handleChange}
          required
          min={today}
          max={maxDate}
        />

        <label>Start Time:</label>
        <input
          type="time"
          name="startTime"
          value={form.startTime}
          onChange={handleChange}
          required
        />

        <label>End Time:</label>
        <input
          type="time"
          name="endTime"
          value={form.endTime}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Booking..." : "Request Booking"}
        </button>
      </form>

      <h3>Your Bookings</h3>
      {bookings.length === 0 ? (
        <p>No bookings found.</p>
      ) : (
        <ul style={{ paddingLeft: "1.5rem" }}>
          {bookings.map((b) => (
            <li key={b.id} style={{ marginBottom: "0.5rem" }}>
              <strong>{b.date.split("T")[0]}</strong> | {b.startTime} -{" "}
              {b.endTime} (Space ID: {b.spaceId})
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
