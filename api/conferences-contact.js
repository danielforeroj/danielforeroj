// Vercel function behind /conferences-contact (rewrite in vercel.json).
import { createHandler } from '../lib/contact/handler.js';

export default { fetch: createHandler() };
