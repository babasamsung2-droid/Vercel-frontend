import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Input from '../components/Input.jsx';
import Button from '../components/Button.jsx';
import { login, getMe } from '../lib/auth.js';

export default function LoginPage({ onAuthed }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  function onChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      await login(form.email.trim(), form.password);
      const me = await getMe();
      onAuthed && onAuthed(me);
      if (me?.isAdmin) {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      setErr(error?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md card p-6">
        <h1 className="text-3xl font-extrabold bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
          Login
        </h1>
        <div className="h-1 w-16 rounded-full bg-gradient-to-r from-primary-600 to-accent-600 mb-4"></div>
        <p className="text-sm text-muted mb-6">Welcome back! Please enter your credentials.</p>

        {err ? <div className="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-red-700 text-sm">{err}</div> : null}

        <form onSubmit={onSubmit}>
          <Input
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={onChange}
            required
            placeholder="you@example.com"
          />
          <Input
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={onChange}
            required
            placeholder="••••••••"
          />
          <Button type="submit" className="w-full" loading={loading}>
            Login
          </Button>
        </form>

        <div className="mt-4 text-sm text-center">
          Don't have an account?{' '}
          <Link className="font-medium text-blue-600 hover:underline" to="/register">
            Register
          </Link>
        </div>
      </div>
    </div>
  );
}
