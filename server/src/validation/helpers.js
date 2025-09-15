import { z } from 'zod';

export function parseBody(schema, body) {
  const result = schema.safeParse(body);
  if (!result.success) {
    const first = result.error.issues?.[0];
    const message = first?.message || 'Invalid request';
    const path = first?.path?.join('.') || '';
    const error = path ? `${message} (${path})` : message;
    const details = result.error.issues?.map(i => ({ message: i.message, path: i.path })) || [];
    return { success: false, error, details };
  }
  return { success: true, data: result.data };
}

export { z };
