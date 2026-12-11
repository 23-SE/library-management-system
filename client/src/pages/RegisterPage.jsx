import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PasswordInput from '../components/PasswordInput.jsx';

const API = import.meta.env.VITE_API_URL;

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          Array.isArray(data.message) ? data.message.join(', ') : data.message || 'Registration failed'
        );
      }
      navigate('/login');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <h2>Register</h2>
      {error && <p className="error">{error}</p>}
      <input id="register-name" name="name" autoComplete="name" placeholder="Name"
        value={form.name} onChange={handleChange} required />
      <input id="register-email" name="email" type="email" autoComplete="email" placeholder="Email"
        value={form.email} onChange={handleChange} required />
      <input id="register-phone" name="phone" type="tel" autoComplete="tel" placeholder="Phone (optional)"
        value={form.phone} onChange={handleChange} />
      <PasswordInput id="register-password" autoComplete="new-password" name="password" placeholder="Password"
        value={form.password} onChange={handleChange} required />
      <button type="submit" disabled={loading}>
        {loading ? 'Creating...' : 'Register'}
      </button>
      <p>Have an account? <Link to="/login">Login</Link></p>
    </form>
  );
}