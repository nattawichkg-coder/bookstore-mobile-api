'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirm) {
      setError('รหัสผ่านไม่ตรงกัน');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error);
        return;
      }

      router.push('/login');

    } catch (err) {
      setError('เกิดข้อผิดพลาด กรุณาลองใหม่');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', border: '1px solid #e0d5c5', borderRadius: 10,
    padding: '10px 14px', fontSize: 14, outline: 'none',
    fontFamily: 'Georgia, serif', color: '#1a1209', background: '#fff',
    boxSizing: 'border-box',
  };

  const labelStyle = { display: 'block', fontSize: 12, color: '#8a7560', marginBottom: 6 };

  return (
    <main style={{ fontFamily: 'Georgia, serif', background: '#faf8f3', minHeight: '100vh' }}>

      {/* Navbar */}
      <nav style={{ background: '#1a1209', padding: '0 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <Link href="/" style={{ color: '#f5e6c8', fontSize: 22, fontWeight: 'bold', textDecoration: 'none' }}>
          📚 The Inkwell
        </Link>
        <Link href="/" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>
          ← หน้าแรก
        </Link>
      </nav>

      {/* Form */}
      <div style={{ maxWidth: 440, margin: '0 auto', padding: '64px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ color: '#1a1209', fontSize: 28, fontWeight: 'normal', marginBottom: 8 }}>สมัครสมาชิก</h1>
          <p style={{ color: '#8a7560', fontSize: 14 }}>สร้างบัญชีใหม่</p>
        </div>

        <div style={{ background: '#fff', borderRadius: 16, padding: 32, boxShadow: '0 2px 12px rgba(61,43,15,0.06)' }}>

          {error && (
            <div style={{ background: '#fdf0f0', border: '1px solid #f5c5c5', color: '#c0392b', fontSize: 13, padding: '10px 14px', borderRadius: 10, marginBottom: 20 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>
            <div>
              <label style={labelStyle}>ชื่อ</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                style={inputStyle}
                placeholder="ชื่อของคุณ"
              />
            </div>

            <div>
              <label style={labelStyle}>อีเมล</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                style={inputStyle}
                placeholder="example@email.com"
              />
            </div>

            <div>
              <label style={labelStyle}>รหัสผ่าน</label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                style={inputStyle}
                placeholder="อย่างน้อย 6 ตัวอักษร"
              />
            </div>

            <div>
              <label style={labelStyle}>ยืนยันรหัสผ่าน</label>
              <input
                type="password"
                required
                value={form.confirm}
                onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                style={inputStyle}
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', marginTop: 8,
                background: loading ? '#c9b89a' : '#1a1209',
                color: '#f5e6c8', border: 'none', borderRadius: 30,
                padding: '13px 0', fontSize: 15, fontWeight: 'bold',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontFamily: 'Georgia, serif',
              }}
            >
              {loading ? 'กำลังสมัคร...' : 'สมัครสมาชิก'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', color: '#8a7560', fontSize: 14, marginTop: 24 }}>
          มีบัญชีอยู่แล้ว?{' '}
          <Link href="/login" style={{ color: '#e8834a', textDecoration: 'none', fontWeight: 'bold' }}>
            เข้าสู่ระบบ
          </Link>
        </p>
      </div>
    </main>
  );
}