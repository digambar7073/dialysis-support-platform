import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signup } from '../services/api';

export default function Signup() {
  const [form, setForm] = useState({ email: '', password: '', full_name: '', role: 'patient' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await signup(form);
      navigate('/login');
    } catch {
      setError('Registration failed');
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '80px auto', padding: 20 }}>
      <h2>Sign Up</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <input placeholder="Full Name" value={form.full_name}
          onChange={(e) => setForm({ ...form, full_name: e.target.value })} required style={{ width: '100%', marginBottom: 10, padding: 8 }} />
        <input placeholder="Email" type="email" value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} required style={{ width: '100%', marginBottom: 10, padding: 8 }} />
        <input placeholder="Password" type="password" value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} required style={{ width: '100%', marginBottom: 10, padding: 8 }} />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} style={{ width: '100%', marginBottom: 10, padding: 8 }}>
          <option value="patient">Patient</option>
          <option value="nurse">Nurse</option>
        </select>
        <button type="submit" style={{ width: '100%', padding: 10 }}>Sign Up</button>
      </form>
      <p>Already have an account? <Link to="/login">Login</Link></p>
    </div>
  );
}
