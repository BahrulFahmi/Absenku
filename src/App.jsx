import { useEffect } from 'react';
import { store } from './lib/store.js';
import * as api from './lib/api.js';
import { me, can, portalOk, adminHome } from './lib/rbac.js';
import { SHOW_LANDING } from './config.js';
import { applyTheme } from './lib/theme.js';
import { useStore, useUI } from './components/ui.jsx';
import { useRoute, go, Redirect } from './components/router.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import EmployeeApp from './pages/employee/EmployeeApp.jsx';
import AdminApp from './pages/admin/AdminApp.jsx';

export default function App() {
  const db = useStore();
  const route = useRoute();
  const { close, toast } = useUI();

  useEffect(() => { applyTheme(db.settings.theme); }, [db.settings.theme]);

  // Tutup modal & kembali ke atas saat pindah halaman.
  useEffect(() => { close(); window.scrollTo(0, 0); }, [route, close]);

  // Session timeout + catat aktivitas pengguna.
  useEffect(() => {
    const check = setInterval(() => {
      const ttl = (store.db.settings.sessionMin || 30) * 60000;
      if (store.session && Date.now() - store.session.last > ttl) {
        api.logout('Sesi berakhir (tidak aktif)');
        toast('Sesi berakhir karena tidak aktif. Silakan login kembali.', 'bad');
        go('login');
      }
    }, 15000);
    const t = () => api.touch();
    window.addEventListener('pointerdown', t);
    window.addEventListener('keydown', t);
    return () => { clearInterval(check); window.removeEventListener('pointerdown', t); window.removeEventListener('keydown', t); };
  }, [toast]);

  // Halaman promosi publik di "/".
  if (route === '' && SHOW_LANDING) return <Landing />;

  if (!me()) {
    if (route !== 'login') return <Redirect to="login" />;
    return <Login />;
  }

  const [area, page] = route.split('/');
  if (area === 'k' && portalOk()) return <EmployeeApp page={page} />;
  if (area === 'a' && can('admin.access')) return <AdminApp page={page} />;

  const target = portalOk() ? 'k/beranda' : adminHome();
  if (!target) {
    return (
      <div className="login-wrap">
        <div className="login-card">
          <h2>Tidak ada akses</h2>
          <p className="muted">Akun Anda belum memiliki role yang memberi akses ke aplikasi.</p>
          <button className="btn" onClick={() => api.logout()}>Keluar</button>
        </div>
      </div>
    );
  }
  return <Redirect to={target} />;
}
