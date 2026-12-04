import * as api from '../../lib/api.js';
import { dDate, initials } from '../../lib/utils.js';
import { deptName, posName, emp, shift, locName } from '../../lib/domain.js';
import { me, myEmp, ROLE_LABEL } from '../../lib/rbac.js';
import { FormError, Icon, useStore, useSubmit, useUI } from '../../components/ui.jsx';

const PREFS = [['reminder', 'Pengingat check-in / check-out'], ['request', 'Status pengajuan'], ['payslip', 'Slip gaji diterbitkan'], ['announce', 'Pengumuman baru']];

export default function Profil() {
  useStore();
  const { toast, confirm } = useUI();
  const e = myEmp();
  const u = me();
  const sh = shift(e.shiftId);
  const contact = useSubmit((d) => { api.updateProfile(d); toast('Informasi kontak disimpan.'); });
  const pw = useSubmit((d, fd, form) => { api.changePassword(d.old, d.new1, d.new2); form.reset(); toast('Kata sandi berhasil diubah.'); });
  const pinF = useSubmit((d, fd, form) => { api.changePin(d.old, d.new1, d.new2); form.reset(); toast('PIN berhasil diubah.'); });
  const prefs = u.prefs || { reminder: true, request: true, payslip: true, announce: true };
  return (
    <>
      <section className="card row gap" style={{ gap: 16 }}>
        <div className="avatar lg">{initials(e.name)}</div>
        <div style={{ flex: 1, minWidth: 200 }}>
          <h1 className="h1">{e.name}</h1>
          <div className="muted small">{e.nik} · {posName(e.posId)} · {deptName(e.deptId)}</div>
          <div className="row gap mt">{u.roles.map((r) => <span key={r} className="badge neutral">{ROLE_LABEL[r]}</span>)}</div>
        </div>
      </section>

      <div className="cols">
        <section className="card">
          <div className="card-head"><h2>Informasi pekerjaan</h2><span className="muted small">Diubah oleh admin</span></div>
          <dl className="dgrid">
            <dt>Departemen</dt><dd>{deptName(e.deptId)}</dd>
            <dt>Jabatan</dt><dd>{posName(e.posId)}</dd>
            <dt>Atasan langsung</dt><dd>{e.supervisorId ? emp(e.supervisorId)?.name : '—'}</dd>
            <dt>Tanggal bergabung</dt><dd>{dDate(e.joinDate)}</dd>
            <dt>Status kepegawaian</dt><dd>{e.empStatus}</dd>
            <dt>Jadwal kerja</dt><dd>{sh ? `${sh.name} (${sh.start}–${sh.end})` : '—'}</dd>
            <dt>Lokasi absensi</dt><dd>{e.locationIds.map(locName).join(', ') || '—'}</dd>
            <dt>Rekening gaji</dt><dd>{e.bank || '—'}</dd>
          </dl>
        </section>
        <section className="card">
          <div className="card-head"><h2>Informasi kontak</h2></div>
          <form onSubmit={contact.onSubmit} noValidate>
            <label className="field"><span>Email</span><input type="email" name="email" defaultValue={e.email} required /></label>
            <label className="field"><span>Nomor telepon</span><input name="phone" defaultValue={e.phone} inputMode="tel" /></label>
            <label className="field"><span>Alamat</span><textarea name="address" rows="2" defaultValue={e.address} /></label>
            <FormError msg={contact.error} />
            <div className="form-actions"><button className="btn btn-primary">Simpan</button></div>
          </form>
        </section>
      </div>

      <div className="cols">
        <section className="card">
          <div className="card-head"><h2>Ubah kata sandi</h2></div>
          <form onSubmit={pw.onSubmit} noValidate>
            <label className="field"><span>Kata sandi lama</span><input type="password" name="old" autoComplete="current-password" /></label>
            <label className="field"><span>Kata sandi baru</span><input type="password" name="new1" autoComplete="new-password" /></label>
            <label className="field"><span>Ulangi kata sandi baru</span><input type="password" name="new2" autoComplete="new-password" /></label>
            <small className="hint">Minimal 8 karakter, mengandung huruf dan angka.</small>
            <FormError msg={pw.error} />
            <div className="form-actions"><button className="btn btn-primary">Ubah kata sandi</button></div>
          </form>
          <div className="sep" />
          <h2 className="h2">Ubah PIN login</h2>
          <form onSubmit={pinF.onSubmit} noValidate>
            <div className="grid3">
              <label className="field"><span>PIN lama</span><input type="password" name="old" inputMode="numeric" maxLength={6} className="pin-input" autoComplete="off" /></label>
              <label className="field"><span>PIN baru</span><input type="password" name="new1" inputMode="numeric" maxLength={6} className="pin-input" autoComplete="off" /></label>
              <label className="field"><span>Ulangi PIN</span><input type="password" name="new2" inputMode="numeric" maxLength={6} className="pin-input" autoComplete="off" /></label>
            </div>
            <small className="hint">6 angka. Hindari tanggal lahir, angka berurutan (123456) atau berulang (111111).</small>
            <FormError msg={pinF.error} />
            <div className="form-actions"><button className="btn btn-primary">Ubah PIN</button></div>
          </form>
        </section>
        <section className="card">
          <div className="card-head"><h2>Pengaturan notifikasi</h2></div>
          {PREFS.map(([k, l]) => (
            <label key={k} className="check" style={{ display: 'flex', padding: '8px 0' }}>
              <input type="checkbox" checked={prefs[k] !== false} onChange={(ev) => { api.savePrefs({ ...prefs, [k]: ev.target.checked }); toast('Preferensi disimpan.'); }} /> {l}
            </label>
          ))}
          <div className="sep" />
          <button className="btn btn-block" onClick={() => confirm('Keluar?', 'Anda akan keluar dari aplikasi.', 'Keluar', () => api.logout())}><Icon n="logout" />Keluar</button>
        </section>
      </div>
    </>
  );
}
