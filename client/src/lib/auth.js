import { apiGet, apiPost, api, apiPatch } from './api';

export async function login(email, password) {
  const { token } = await apiPost('/auth/login', { email, password });
  api.setToken(token);
  return token;
}

export async function register(payload) {
  // payload: { name, email, password, referralCode? }
  return apiPost('/auth/register', payload);
}

export async function getMe() {
  return apiGet('/users/me');
}

export function logout() {
  api.clearToken();
}

export async function getPublicProducts() {
  return apiGet('/products');
}

export async function createInvestment(body) {
  // { productId, amount }
  return apiPost('/investments', body);
}

export async function getMyInvestments() {
  return apiGet('/my/investments');
}

export async function createWithdraw(body) {
  // { amount }
  return apiPost('/withdraws', body);
}

export async function getMyWithdraws() {
  return apiGet('/my/withdraws');
}

// Admin
export async function adminListUsers() {
  return apiGet('/admin/users');
}

export async function adminListInvestments() {
  return apiGet('/admin/investments');
}

export async function adminListWithdraws() {
  return apiGet('/admin/withdraws');
}

export async function adminPatchWithdraw(id, status) {
  return apiPatch(`/admin/withdraws/${id}`, { status });
}

export async function adminListProducts() {
  return apiGet('/admin/products');
}

export async function adminCreateProduct(body) {
  // { name, description?, price, available? }
  return apiPost('/admin/products', body);
}

export async function adminPatchProduct(id, patch) {
  // { name?, description?, price?, available? }
  return apiPatch(`/admin/products/${id}`, patch);
}

export { api };
