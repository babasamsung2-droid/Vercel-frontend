import React, { useEffect, useState } from 'react';
import Button from '../components/Button.jsx';
import Input from '../components/Input.jsx';
import {
  getMe,
  getPublicProducts,
  createInvestment,
  getMyInvestments,
  createWithdraw,
  getMyWithdraws,
  logout as doLogout,
} from '../lib/auth.js';
import { useNavigate } from 'react-router-dom';

export default function UserDashboard() {
  const navigate = useNavigate();
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [investments, setInvestments] = useState([]);
  const [withdraws, setWithdraws] = useState([]);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');

  const [investForm, setInvestForm] = useState({ productId: '', amount: '' });
  const [withForm, setWithForm] = useState({ amount: '' });
  const [submitting, setSubmitting] = useState(false);

  function onLogout() {
    doLogout();
    navigate('/login', { replace: true });
  }

  async function loadAll() {
    setErr('');
    setOk('');
    setLoading(true);
    try {
      const [meResp, prods, invs, withs] = await Promise.all([
        getMe(),
        getPublicProducts(),
        getMyInvestments(),
        getMyWithdraws(),
      ]);
      setMe(meResp);
      setProducts(prods || []);
      setInvestments(invs || []);
      setWithdraws(withs || []);
    } catch (e) {
      setErr(e?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function onInvest(e) {
    e.preventDefault();
    setErr('');
    setOk('');
    setSubmitting(true);
    try {
      const pid = Number(investForm.productId);
      const amt = Number(investForm.amount);
      if (!pid || !amt || amt <= 0) throw new Error('Select product and positive amount');
      await createInvestment({ productId: pid, amount: amt });
      setOk('Investment successful');
      setInvestForm({ productId: '', amount: '' });
      await loadAll();
    } catch (e) {
      setErr(e?.message || 'Investment failed');
    } finally {
      setSubmitting(false);
    }
  }

  async function onWithdraw(e) {
    e.preventDefault();
    setErr('');
    setOk('');
    setSubmitting(true);
    try {
      const amt = Number(withForm.amount);
      if (!amt || amt <= 0) throw new Error('Enter positive amount');
      await createWithdraw({ amount: amt });
      setOk('Withdraw request created');
      setWithForm({ amount: '' });
      await loadAll();
    } catch (e) {
      setErr(e?.message || 'Withdraw failed');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <svg
          className="h-8 w-8 animate-spin text-primary-600"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle className="opacity-30" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
        </svg>
        <div className="mt-3 text-sm text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-primary-600 to-accent-600 text-white shadow-lg rounded-b-2xl">
        <h1 className="text-lg font-semibold">Wallet Portal - User Dashboard</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-white/90">{me?.email}</span>
          <Button variant="ghost" className="text-white bg-white/10 hover:bg-white/20" onClick={onLogout}>Logout</Button>
        </div>
      </header>

      <main className="p-4 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-1 card p-4">
          <h2 className="card-header accent-underline">Profile</h2>
          <div className="text-sm text-gray-700 space-y-1">
            <div><span className="font-medium">Name:</span> {me?.name}</div>
            <div><span className="font-medium">Email:</span> {me?.email}</div>
            <div><span className="font-medium">Balance:</span> ₹{me?.balance ?? 0}</div>
            <div><span className="font-medium">Ref Code:</span> {me?.refCode || '-'}</div>
            <div><span className="font-medium">Referred By:</span> {me?.referredBy || '-'}</div>
            <div><span className="font-medium">Referral Count:</span> {me?.referralCount ?? 0}</div>
            <div><span className="font-medium">Refer Earn Total:</span> ₹{me?.referEarnTotal ?? 0}</div>
          </div>
        </section>

        <section className="lg:col-span-2 card p-4">
          <h2 className="card-header accent-underline">Products</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {products.length === 0 ? (
              <div className="text-sm text-gray-500">No products available.</div>
            ) : products.map(p => (
              <div key={p.id} className="card p-3">
                <div className="font-medium">{p.name}</div>
                <div className="text-sm text-gray-600 mb-2">{p.description}</div>
                <div className="text-sm">Price: ₹{p.price}</div>
              </div>
            ))}
          </div>

          <form onSubmit={onInvest} className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-gray-700">Product</span>
              <select
                className="w-full rounded-lg border border-gray-300 bg-white/95 px-3 py-2 text-sm outline-none transition focus:bg-white focus:border-primary-500 ring-primary-500 focus:ring-2 shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)]"
                value={investForm.productId}
                onChange={e => setInvestForm(f => ({ ...f, productId: e.target.value }))}
              >
                <option value="">Select...</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </label>
            <Input
              label="Amount"
              type="number"
              value={investForm.amount}
              onChange={e => setInvestForm(f => ({ ...f, amount: e.target.value }))}
              placeholder="1000"
            />
            <Button type="submit" loading={submitting}>Invest</Button>
          </form>
        </section>

        <section className="lg:col-span-2 card p-4">
          <h2 className="card-header accent-underline">My Investments</h2>
          {investments.length === 0 ? (
            <div className="text-sm text-gray-500">No investments found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-muted bg-gray-50/60">
                    <th className="p-2 border-b">ID</th>
                    <th className="p-2 border-b">Product</th>
                    <th className="p-2 border-b">Amount</th>
                    <th className="p-2 border-b">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {investments.map(inv => (
                    <tr key={inv.id} className="odd:bg-gray-50/60">
                      <td className="p-2 border-b">{inv.id}</td>
                      <td className="p-2 border-b">{inv.productName || inv.productId}</td>
                      <td className="p-2 border-b">₹{inv.amount}</td>
                      <td className="p-2 border-b">{inv.createdAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="lg:col-span-1 card p-4">
          <h2 className="card-header accent-underline">Withdraw</h2>
          <form onSubmit={onWithdraw} className="space-y-2">
            <Input
              label="Amount"
              type="number"
              value={withForm.amount}
              onChange={e => setWithForm({ amount: e.target.value })}
              placeholder="500"
            />
            <Button type="submit" loading={submitting}>Request Withdraw</Button>
          </form>

          <h3 className="text-sm font-semibold mt-5 mb-2">My Withdraws</h3>
          {withdraws.length === 0 ? (
            <div className="text-sm text-gray-500">No withdraw requests.</div>
          ) : (
            <ul className="text-sm space-y-2">
              {withdraws.map(w => (
                <li key={w.id} className="flex justify-between border-b pb-1">
                  <span>₹{w.amount}</span>
                  <span className="capitalize">{w.status}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <div className="max-w-4xl mx-auto px-4">
        {err ? <div className="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-red-700 text-sm">{err}</div> : null}
        {ok ? <div className="mt-4 rounded border border-green-200 bg-green-50 px-3 py-2 text-green-700 text-sm">{ok}</div> : null}
      </div>
    </div>
  );
}
