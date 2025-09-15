import React, { useEffect, useState } from 'react';
import Button from '../components/Button.jsx';
import Input from '../components/Input.jsx';
import {
  adminListUsers,
  adminListProducts,
  adminCreateProduct,
  adminPatchProduct,
  adminListInvestments,
  adminListWithdraws,
  adminPatchWithdraw,
  logout as doLogout,
  getMe,
} from '../lib/auth.js';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [me, setMe] = useState(null);
  const [tab, setTab] = useState('users'); // 'users' | 'products' | 'investments' | 'withdraws'
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [investments, setInvestments] = useState([]);
  const [withdraws, setWithdraws] = useState([]);

  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');

  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    available: true,
  });

  function onLogout() {
    doLogout();
    navigate('/login', { replace: true });
  }

  async function loadAll() {
    setErr('');
    setOk('');
    setLoading(true);
    try {
      const [meResp, us, prods, invs, withs] = await Promise.all([
        getMe(),
        adminListUsers(),
        adminListProducts(),
        adminListInvestments(),
        adminListWithdraws(),
      ]);
      setMe(meResp);
      setUsers(us || []);
      setProducts(prods || []);
      setInvestments(invs || []);
      setWithdraws(withs || []);
    } catch (e) {
      setErr(e?.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function onCreateProduct(e) {
    e.preventDefault();
    setErr('');
    setOk('');
    setSubmitting(true);
    try {
      const payload = {
        name: newProduct.name.trim(),
        description: newProduct.description.trim() || undefined,
        price: Number(newProduct.price),
        available: Boolean(newProduct.available),
      };
      if (!payload.name || !payload.price || payload.price < 0) {
        throw new Error('Name and non-negative price are required');
      }
      await adminCreateProduct(payload);
      setOk('Product created');
      setNewProduct({ name: '', description: '', price: '', available: true });
      await loadAll();
      setTab('products');
    } catch (e) {
      setErr(e?.message || 'Failed to create product');
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleProductAvailable(p) {
    setErr('');
    setOk('');
    setSubmitting(true);
    try {
      await adminPatchProduct(p.id, { available: !p.available });
      setOk('Product updated');
      await loadAll();
    } catch (e) {
      setErr(e?.message || 'Failed to update product');
    } finally {
      setSubmitting(false);
    }
  }

  async function patchWithdraw(id, status) {
    setErr('');
    setOk('');
    setSubmitting(true);
    try {
      await adminPatchWithdraw(id, status);
      setOk(`Withdraw ${status}`);
      await loadAll();
      setTab('withdraws');
    } catch (e) {
      setErr(e?.message || 'Failed to update withdraw');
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
        <div className="mt-3 text-sm text-gray-600">Loading admin dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-primary-600 to-accent-600 text-white shadow-lg rounded-b-2xl">
        <h1 className="text-lg font-semibold">Wallet Portal - Admin Dashboard</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-white/90">{me?.email}</span>
          <Button variant="ghost" className="text-white bg-white/10 hover:bg-white/20" onClick={onLogout}>Logout</Button>
        </div>
      </header>

      <nav className="px-4 pt-4">
        <div className="inline-flex rounded-full border border-white/60 bg-white/70 backdrop-blur-md p-1 shadow-md">
          {['users', 'products', 'investments', 'withdraws'].map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={
                'px-4 py-1.5 text-sm capitalize rounded-full transition ' +
                (tab === t ? 'bg-primary-600 text-white shadow' : 'text-gray-700 hover:bg-gray-50')
              }
            >
              {t}
            </button>
          ))}
        </div>
      </nav>

      <main className="p-4 space-y-4">
        {err ? <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-red-700 text-sm">{err}</div> : null}
        {ok ? <div className="rounded border border-green-200 bg-green-50 px-3 py-2 text-green-700 text-sm">{ok}</div> : null}

        {tab === 'users' && (
          <section className="card p-4">
            <h2 className="card-header accent-underline">Users</h2>
            {users.length === 0 ? (
              <div className="text-sm text-gray-500">No users yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left text-muted bg-gray-50/60">
                      <th className="p-2 border-b">ID</th>
                      <th className="p-2 border-b">Email</th>
                      <th className="p-2 border-b">Name</th>
                      <th className="p-2 border-b">Balance</th>
                      <th className="p-2 border-b">Admin</th>
                      <th className="p-2 border-b">Referrals</th>
                      <th className="p-2 border-b">Ref Earn</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} className="odd:bg-gray-50/60">
                        <td className="p-2 border-b">{u.id}</td>
                        <td className="p-2 border-b">{u.email}</td>
                        <td className="p-2 border-b">{u.name}</td>
                        <td className="p-2 border-b">₹{u.balance}</td>
                        <td className="p-2 border-b">{u.isAdmin ? 'Yes' : 'No'}</td>
                        <td className="p-2 border-b">{u.referralCount}</td>
                        <td className="p-2 border-b">₹{u.referEarnTotal}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {tab === 'products' && (
          <section className="card p-4 space-y-5">
            <div>
              <h2 className="card-header accent-underline">Products</h2>
              {products.length === 0 ? (
                <div className="text-sm text-gray-500">No products yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="text-left text-muted bg-gray-50/60">
                        <th className="p-2 border-b">ID</th>
                        <th className="p-2 border-b">Name</th>
                        <th className="p-2 border-b">Price</th>
                        <th className="p-2 border-b">Available</th>
                        <th className="p-2 border-b">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map(p => (
                        <tr key={p.id} className="odd:bg-gray-50/60">
                          <td className="p-2 border-b">{p.id}</td>
                          <td className="p-2 border-b">{p.name}</td>
                          <td className="p-2 border-b">₹{p.price}</td>
                          <td className="p-2 border-b">{p.available ? 'Yes' : 'No'}</td>
                          <td className="p-2 border-b">
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={submitting}
                              onClick={() => toggleProductAvailable(p)}
                            >
                              {p.available ? 'Disable' : 'Enable'}
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-2">Create Product</h3>
              <form onSubmit={onCreateProduct} className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <Input
                  label="Name"
                  value={newProduct.name}
                  onChange={e => setNewProduct(s => ({ ...s, name: e.target.value }))}
                  placeholder="Plan name"
                  required
                />
                <Input
                  label="Description"
                  value={newProduct.description}
                  onChange={e => setNewProduct(s => ({ ...s, description: e.target.value }))}
                  placeholder="Optional"
                />
                <Input
                  label="Price"
                  type="number"
                  value={newProduct.price}
                  onChange={e => setNewProduct(s => ({ ...s, price: e.target.value }))}
                  placeholder="500"
                  required
                />
                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-gray-700">Available</span>
                  <select
                    className="w-full rounded-lg border border-gray-300 bg-white/95 px-3 py-2 text-sm outline-none transition focus:bg-white focus:border-primary-500 ring-primary-500 focus:ring-2 shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)]"
                    value={newProduct.available ? '1' : '0'}
                    onChange={e => setNewProduct(s => ({ ...s, available: e.target.value === '1' }))}
                  >
                    <option value="1">Yes</option>
                    <option value="0">No</option>
                  </select>
                </label>
                <div className="md:col-span-4">
                  <Button type="submit" loading={submitting}>Create</Button>
                </div>
              </form>
            </div>
          </section>
        )}

        {tab === 'investments' && (
          <section className="card p-4">
            <h2 className="card-header accent-underline">Investments</h2>
            {investments.length === 0 ? (
              <div className="text-sm text-gray-500">No investments.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left text-muted bg-gray-50/60">
                      <th className="p-2 border-b">ID</th>
                      <th className="p-2 border-b">User</th>
                      <th className="p-2 border-b">Product</th>
                      <th className="p-2 border-b">Amount</th>
                      <th className="p-2 border-b">Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {investments.map(inv => (
                      <tr key={inv.id} className="odd:bg-gray-50/60">
                        <td className="p-2 border-b">{inv.id}</td>
                        <td className="p-2 border-b">{inv.userEmail}</td>
                        <td className="p-2 border-b">{inv.productName}</td>
                        <td className="p-2 border-b">₹{inv.amount}</td>
                        <td className="p-2 border-b">{inv.createdAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {tab === 'withdraws' && (
          <section className="card p-4">
            <h2 className="card-header accent-underline">Withdraw Requests</h2>
            {withdraws.length === 0 ? (
              <div className="text-sm text-gray-500">No withdraw requests.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left text-muted bg-gray-50/60">
                      <th className="p-2 border-b">ID</th>
                      <th className="p-2 border-b">User</th>
                      <th className="p-2 border-b">Amount</th>
                      <th className="p-2 border-b">Status</th>
                      <th className="p-2 border-b">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {withdraws.map(w => (
                      <tr key={w.id} className="odd:bg-gray-50/60">
                        <td className="p-2 border-b">{w.id}</td>
                        <td className="p-2 border-b">{w.userEmail}</td>
                        <td className="p-2 border-b">₹{w.amount}</td>
                        <td className="p-2 border-b capitalize">{w.status}</td>
                        <td className="p-2 border-b space-x-2">
                          <Button
                            size="sm"
                            disabled={submitting || w.status !== 'pending'}
                            onClick={() => patchWithdraw(w.id, 'approved')}
                          >
                            Approve
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={submitting || w.status !== 'pending'}
                            onClick={() => patchWithdraw(w.id, 'rejected')}
                          >
                            Reject
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
