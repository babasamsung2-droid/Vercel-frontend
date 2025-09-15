import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Input from '../components/Input.jsx';
import Button from '../components/Button.jsx';
import { register } from '../lib/auth.js';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', referralCode: '' });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');

  function onChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setErr('');
    setOk('');
    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      };
      if (form.referralCode.trim()) {
        payload.referralCode = form.referralCode.trim();
      }
      await register(payload);
      setOk('Registration successful. You can now login.');
      setTimeout(() => navigate('/login', { replace: true }), 800);
    } catch (error) {
      setErr(error?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md card p-6">
        <h1 className="text-3xl font-extrabold bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
          Register
        </h1>
        <div className="h-1 w-16 rounded-full bg-gradient-to-r from-primary-600 to-accent-600 mb-4"></div>
        <p className="text-sm text-muted mb-6">Create your account to get started.</p>

        {err ? <div className="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-red-700 text-sm">{err}</div> : null}
        {ok ? <div className="mb-4 rounded border border-green-200 bg-green-50 px-3 py-2 text-green-700 text-sm">{ok}</div> : null}

        <form onSubmit={onSubmit}>
          <Input
            label="Name"
            name="name"
            value={form.name}
            onChange={onChange}
            required
            placeholder="Your name"
          />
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
          <Input
            label="Referral Code (optional)"
            name="referralCode"
            value={form.referralCode}
            onChange={onChange}
            placeholder="8-char code"
          />
          <Button type="submit" className="w-full" loading={loading}>
            Register
          </Button>
        </form>

        <div className="mt-4 text-sm text-center">
          Already have an account?{' '}
          <Link className="font-medium text-blue-600 hover:underline" to="/login">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}
