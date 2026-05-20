'use client';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function ProfilePage() {
  const router = useRouter();
  const fileRef = useRef(null);
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', password: '', avatar: '' });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) { router.push('/login'); return; }
    const u = JSON.parse(stored);
    setUser(u);
    fetchProfile(u.id);
  }, []);

  const fetchProfile = async (id) => {
    const res = await fetch(`/api/users/${id}`);
    const data = await res.json();
    setForm({ name: data.name || '', email: data.email || '', phone: data.phone || '', address: data.address || '', password: '', avatar: data.avatar || '' });
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (data.url) setForm(f => ({ ...f, avatar: data.url }));
    setUploading(false);
  };

  const handleSave = async () => {
    setSaving(true); setError(''); setSuccess(false);
    const res = await fetch(`/api/users/${user.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error || 'เกิดข้อผิดพลาด'); }
    else {
      const updated = { ...user, name: data.name ?? user.name, email: data.email ?? user.email, avatar: data.avatar ?? user.avatar };
      localStorage.setItem('user', JSON.stringify(updated));
      setUser(updated);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }
    setSaving(false);
  };

  const inputStyle = { width: '100%', border: '1px solid #e0d5c5', borderRadius: 10, padding: '10px 14px', fontSize: 14, outline: 'none', fontFamily: 'Georgia, serif', color: '#1a1209', background: '#fff', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', fontSize: 12, color: '#8a7560', marginBottom: 6 };

  return (
    <main style={{ fontFamily: 'Georgia, serif', background: '#faf8f3', minHeight: '100vh' }}>
      <nav style={{ background: '#1a1209', padding: '0 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <Link href="/" style={{ color: '#f5e6c8', fontSize: 22, fontWeight: 'bold', textDecoration: 'none' }}>📚 The Inkwell</Link>
        <Link href="/" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>← กลับหน้าแรก</Link>
      </nav>

      <div style={{ maxWidth: 560, margin: '0 auto', padding: '48px 24px' }}>
        <h1 style={{ color: '#1a1209', fontSize: 24, marginBottom: 32 }}>โปรไฟล์ของฉัน</h1>

        {/* รูปโปรไฟล์ */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 32 }}>
          <div onClick={() => fileRef.current.click()} style={{ width: 88, height: 88, borderRadius: '50%', background: form.avatar ? 'transparent' : '#3d2b0f', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', overflow: 'hidden', border: '3px solid #e0d5c5', flexShrink: 0 }}>
            {form.avatar ? (
              <img src={form.avatar} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span style={{ fontSize: 36, color: '#f5e6c8' }}>👤</span>
            )}
          </div>
          <div>
            <button onClick={() => fileRef.current.click()} disabled={uploading}
              style={{ background: '#1a1209', color: '#f5e6c8', border: 'none', borderRadius: 20, padding: '8px 18px', fontSize: 13, cursor: 'pointer' }}>
              {uploading ? 'กำลังอัปโหลด...' : 'เปลี่ยนรูปภาพ'}
            </button>
            <p style={{ color: '#8a7560', fontSize: 12, marginTop: 6 }}>JPG, PNG ขนาดไม่เกิน 10MB</p>
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} style={{ display: 'none' }} />
        </div>

        <div style={{ background: '#fff', borderRadius: 16, padding: 28, boxShadow: '0 2px 12px rgba(61,43,15,0.06)' }}>
          <div style={{ display: 'grid', gap: 16 }}>
            <div>
              <label style={labelStyle}>ชื่อ</label>
              <input style={inputStyle} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div>
              <label style={labelStyle}>อีเมล</label>
              <input style={inputStyle} type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </div>
            <div>
              <label style={labelStyle}>เบอร์โทรศัพท์</label>
              <input style={inputStyle} value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="0812345678" />
            </div>
            <div>
              <label style={labelStyle}>ที่อยู่จัดส่ง</label>
              <textarea style={{ ...inputStyle, resize: 'none' }} rows={3} value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="บ้านเลขที่ ถนน แขวง/ตำบล เขต/อำเภอ จังหวัด รหัสไปรษณีย์" />
            </div>
            <div>
              <label style={labelStyle}>รหัสผ่านใหม่ (เว้นว่างถ้าไม่เปลี่ยน)</label>
              <input style={inputStyle} type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="อย่างน้อย 6 ตัวอักษร" />
            </div>
          </div>

          {error && <p style={{ color: '#e05050', fontSize: 13, marginTop: 16 }}>{error}</p>}
          {success && <p style={{ color: '#4caf6e', fontSize: 13, marginTop: 16 }}>✓ บันทึกสำเร็จ</p>}

          <button onClick={handleSave} disabled={saving}
            style={{ width: '100%', marginTop: 24, background: saving ? '#c9b89a' : '#1a1209', color: '#f5e6c8', border: 'none', borderRadius: 30, padding: '13px 0', fontSize: 15, fontWeight: 'bold', cursor: saving ? 'not-allowed' : 'pointer' }}>
            {saving ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}
          </button>
        </div>
      </div>
    </main>
  );
}