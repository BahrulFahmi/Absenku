import * as api from '../../lib/api.js';
import { accountEmail } from '../../lib/api.js';
import { THEMES } from '../../lib/theme.js';
import { emp } from '../../lib/domain.js';
import { PERM_LIST, ROLES, ROLE_LABEL } from '../../lib/rbac.js';
import { FormError, useStore, useSubmit, useUI } from '../../components/ui.jsx';
import { go } from '../../components/router.jsx';

export default function Pengaturan() {
  const db = useStore();
  const S = db.settings;
  const { toast, confirm } = useUI();
  const { onSubmit, error } = useSubmit((d) => { api.saveSettings(d); toast('Pengaturan disimpan.'); });
  const act = (fn, ok) => { try { fn(); if (ok) toast(ok); } catch (e) { toast(e.message, 'bad'); } };
  return (
    <>
      <section className="card">
        <div className="card-head"><h2>Perusahaan &amp; kebijakan</h2></div>
        <form onSubmit={onSubmit} noValidate>
          <div className="grid3">
            <label className="field"><span>Nama perusahaan</span><input name="company" defaultValue={S.company} placeholder="Tampil di slip gaji, laporan, dan pesan WA" /></label>
            <label className="field"><span>Nama aplikasi</span><input name="appName" defaultValue={S.appName} /></label>
            <label className="field"><span>Zona waktu</span>
              <select name="tz" defaultValue={S.tz}>
                <option value="Asia/Jakarta">WIB · Asia/Jakarta</option>
                <option value="Asia/Makassar">WITA · Asia/Makassar</option>
                <option value="Asia/Jayapura">WIT · Asia/Jayapura</option>
              </select>
            </label>
            <label className="field"><span>Batas akurasi GPS (meter)</span><input type="number" name="accuracyLimit" defaultValue={S.accuracyLimit} /></label>
            <label className="field"><span>Kuota cuti tahunan (hari)</span><input type="number" name="leaveQuota" defaultValue={S.leaveQuota} /></label>
            <label className="field"><span>Session timeout (menit)</span><input type="number" name="sessionMin" defaultValue={S.sessionMin} /></label>
          </div>
          <div className="checks" style={{ flexDirection: 'column', gap: 10, marginBottom: 12 }}>
            <label className="check"><input type="checkbox" name="checkoutInRadius" defaultChecked={S.checkoutInRadius} /> Check-out wajib di dalam radius lokasi</label>
            <label className="check"><input type="checkbox" name="selfieRequired" defaultChecked={S.selfieRequired} /> Wajib foto selfie kamera depan saat absen masuk &amp; pulang</label>
            <label className="check"><input type="checkbox" name="demoMode" defaultChecked={S.demoMode} /> Mode demo (lokasi simulasi aktif, batas jam check-in tidak diterapkan)</label>
          </div>
          <p className="hint">Absensi dengan akurasi GPS lebih buruk dari batas di atas tetap tersimpan, tetapi ditandai “Perlu tinjauan”.</p>
          <FormError msg={error} />
          <div className="form-actions"><button className="btn btn-primary">Simpan pengaturan</button></div>
        </form>
      </section>

      <section className="card">
        <div className="card-head"><h2>Warna aplikasi</h2><span className="muted small">Berlaku untuk semua pengguna</span></div>
        <div className="theme-pick" role="radiogroup" aria-label="Tema warna">
          {Object.entries(THEMES).map(([k, t]) => (
            <button key={k} type="button" role="radio" aria-checked={(S.theme || 'teduh') === k} className={'theme-opt' + ((S.theme || 'teduh') === k ? ' on' : '')}
              onClick={() => act(() => api.setTheme(k), `Tema "${t.label}" diterapkan.`)}>
              <span className="theme-sw" aria-hidden="true">
                <i style={{ background: t.vars['--side'] }} /><i style={{ background: t.vars['--primary'] }} /><i style={{ background: t.vars['--bg'] }} />
              </span>
              {t.label}
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="card-head"><h2>Role &amp; permission</h2><span className="muted small">Dicek di setiap aksi, bukan hanya menu</span></div>
        <div className="table-wrap">
          <table className="t perm-t">
            <thead><tr><th>Permission</th>{ROLES.map((r) => <th key={r}>{ROLE_LABEL[r]}</th>)}</tr></thead>
            <tbody>
              {PERM_LIST.map(([p, label]) => (
                <tr key={p}>
                  <td>{label}<span className="sub">{p}</span></td>
                  {ROLES.map((r) => (
                    <td key={r}>
                      <input type="checkbox" aria-label={`${label} untuk ${ROLE_LABEL[r]}`} checked={db.rolePerms[r].includes(p)} disabled={r === 'superadmin'}
                        onChange={() => act(() => api.togglePerm(r, p))} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <div className="card-head"><h2>Akun &amp; role pengguna</h2></div>
        <div className="table-wrap">
          <table className="t perm-t">
            <thead><tr><th>Akun</th>{ROLES.map((r) => <th key={r}>{ROLE_LABEL[r]}</th>)}</tr></thead>
            <tbody>
              {db.users.map((u) => (
                <tr key={u.id}>
                  <td>{accountEmail(u)}<span className="sub">{u.employeeId ? emp(u.employeeId)?.name : 'Tanpa data karyawan'}{u.active === false ? ' · nonaktif' : ''}</span></td>
                  {ROLES.map((r) => (
                    <td key={r}>
                      <input type="checkbox" aria-label={`${ROLE_LABEL[r]} untuk ${accountEmail(u)}`} checked={u.roles.includes(r)} disabled={r === 'employee' && !u.employeeId}
                        onChange={(ev) => act(() => api.setUserRole(u.id, r, ev.target.checked), 'Role diperbarui.')} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <div className="card-head"><h2>Data demo</h2></div>
        <p className="muted">Data aplikasi ini tersimpan di browser (localStorage) sebagai pengganti server. Reset mengembalikan seluruh data contoh.</p>
        <button className="btn btn-danger" onClick={() => confirm('Reset semua data?', 'Semua perubahan (absensi, pengajuan, penggajian, pengaturan) akan dihapus dan diganti data contoh. Tindakan ini tidak dapat dibatalkan.', 'Reset data', () => { api.resetDemo(); go('login'); }, true)}>Reset data demo</button>
      </section>
    </>
  );
}
