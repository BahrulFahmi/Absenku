// Penyimpanan mock backend di localStorage + mekanisme subscribe untuk React.

const DB_KEY = 'absenku_db_v1';
const SES_KEY = 'absenku_session_v1';

export const ls = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage penuh / diblokir */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* abaikan */ } },
};

export const store = { db: null, session: null, version: 0 };
const listeners = new Set();

export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function emit() { store.version++; listeners.forEach((l) => l()); }

export function loadRaw() { return { db: ls.get(DB_KEY), session: ls.get(SES_KEY) }; }

export function save() { ls.set(DB_KEY, store.db); emit(); }

export function setSession(s) {
  store.session = s;
  if (s) ls.set(SES_KEY, s); else ls.del(SES_KEY);
  emit();
}
// Memperbarui waktu aktivitas sesi tanpa memicu render ulang.
export function persistSession() { if (store.session) ls.set(SES_KEY, store.session); }
