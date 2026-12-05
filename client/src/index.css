import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(form.email, form.password);
      navigate('/reading-list');
    } catch (err) {
      setError('Invalid email or password');
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '400px', margin: '0 auto' }}>
      <h2>Login</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <input name="email" placeholder="Email" value={form.email} onChange={handleChange} required style={{ padding: '0.5rem' }} />
        <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required style={{ padding: '0.5rem' }} />
        <button type="submit" style={{ padding: '0.5rem', cursor: 'pointer' }}>Log In</button>
      </form>
      <p style={{ marginTop: '1rem' }}>Don't have an account? <Link to="/register">Register here</Link></p>
    </div>
  );
}
