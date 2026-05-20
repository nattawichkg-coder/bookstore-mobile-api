'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const emptyForm = { title: '', author: '', description: '', price: '', stock: '', category_id: '', cover_image: '' };

export default function AdminBooksPage() {
  const router = useRouter();
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) { router.push('/login'); return; }
    const u = JSON.parse(stored);
    if (u.role !== 'admin') { router.push('/'); return; }
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [booksRes, catsRes] = await Promise.all([fetch('/api/books'), fetch('/api/categories')]);
    const books = await booksRes.json();
    const cats = await catsRes.json();
    setBooks(Array.isArray(books) ? books : []);
    setCategories(Array.isArray(cats) ? cats : []);
    setLoading(false);
  };

  const openAdd = () => { setForm(emptyForm); setEditId(null); setError(''); setModal('add'); };
  const openEdit = (book) => {
    setForm({ title: book.title, author: book.author, description: book.description || '', price: book.price, stock: book.stock, category_id: book.category_id || '', cover_image: book.cover_image || '' });
    setEditId(book.id); setError(''); setModal('edit');
  };
  const closeModal = () => { setModal(null); setError(''); };

  const handleSave = async () => {
    if (!form.title || !form.author || !form.price) { setError('กรุณากรอก ชื่อหนังสือ, ผู้แต่ง และราคา'); return; }
    setSaving(true); setError('');
    const url = modal === 'edit' ? `/api/books/${editId}` : '/api/books';
    const method = modal === 'edit' ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, price: Number(form.price), stock: Number(form.stock) || 0, category_id: form.category_id || null }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error || 'เกิดข้อผิดพลาด'); }
    else { await fetchData(); closeModal(); }
    setSaving(false);
  };

  const handleDelete = async (id, title) => {
    if (!confirm(`ลบหนังสือ "${title}" ?`)) return;
    await fetch(`/api/books/${id}`, { method: 'DELETE' });
    setBooks(prev => prev.filter(b => b.id !== id));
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
        <Link href="/" style={{ color: '#f5e6c8', fontSize: 22, fontWeight: 'bold', textDecoration: 'none' }}>📚 The Inkwell</Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <Link href="/" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>← หน้าแรก</Link>
          <Link href="/admin" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>ภาพรวม</Link>
          <span style={{ color: '#f5e6c8', fontSize: 14 }}>จัดการหนังสือ</span>
          <Link href="/admin/orders" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>จัดการออเดอร์</Link>
          <button onClick={() => { localStorage.removeItem('user'); router.push('/login'); }}
            style={{ color: '#e05050', fontSize: 14, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Georgia, serif' }}>
            ออกจากระบบ
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '48px 40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h1 style={{ color: '#1a1209', fontSize: 28, fontWeight: 'normal' }}>จัดการหนังสือ</h1>
          <button onClick={openAdd}
            style={{ background: '#1a1209', color: '#f5e6c8', border: 'none', borderRadius: 30, padding: '10px 22px', fontSize: 14, cursor: 'pointer', fontFamily: 'Georgia, serif' }}>
            + เพิ่มหนังสือ
          </button>
        </div>

        <div style={{ background: '#fff', borderRadius: 16, overflow: 'hidden', boxShadow: '0 2px 12px rgba(61,43,15,0.06)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #f0e8dc' }}>
                {['ชื่อหนังสือ', 'ผู้แต่ง', 'หมวดหมู่', 'ราคา', 'สต็อก', 'จัดการ'].map((h, i) => (
                  <th key={i} style={{ textAlign: i >= 3 && i <= 4 ? 'right' : 'left', fontSize: 12, color: '#8a7560', fontWeight: 'normal', padding: '14px 24px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: '#8a7560', fontSize: 14, padding: 60 }}>กำลังโหลด...</td></tr>
              ) : books.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: '#8a7560', fontSize: 14, padding: 60 }}>ยังไม่มีหนังสือ</td></tr>
              ) : books.map(book => (
                <tr key={book.id} style={{ borderBottom: '1px solid #faf8f3' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fdf9f5'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '14px 24px', fontSize: 14, color: '#1a1209', fontWeight: 'bold' }}>{book.title}</td>
                  <td style={{ padding: '14px 24px', fontSize: 14, color: '#8a7560' }}>{book.author}</td>
                  <td style={{ padding: '14px 24px', fontSize: 14, color: '#8a7560' }}>{book.category_name || '—'}</td>
                  <td style={{ padding: '14px 24px', fontSize: 14, color: '#1a1209', textAlign: 'right' }}>฿{Number(book.price).toLocaleString()}</td>
                  <td style={{ padding: '14px 24px', fontSize: 14, textAlign: 'right', color: book.stock === 0 ? '#e05050' : '#3d2b0f' }}>{book.stock}</td>
                  <td style={{ padding: '14px 24px' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => openEdit(book)}
                        style={{ background: '#f0ebe3', color: '#3d2b0f', border: 'none', borderRadius: 20, padding: '6px 14px', fontSize: 12, cursor: 'pointer', fontFamily: 'Georgia, serif' }}>
                        แก้ไข
                      </button>
                      <button onClick={() => handleDelete(book.id, book.title)}
                        style={{ background: '#fdf0f0', color: '#e05050', border: 'none', borderRadius: 20, padding: '6px 14px', fontSize: 12, cursor: 'pointer', fontFamily: 'Georgia, serif' }}>
                        ลบ
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div onClick={closeModal}
          style={{ position: 'fixed', inset: 0, background: 'rgba(26,18,9,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: 24 }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: '#fff', borderRadius: 20, width: '100%', maxWidth: 480, boxShadow: '0 20px 60px rgba(61,43,15,0.2)', maxHeight: '90vh', overflowY: 'auto' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 28px', borderBottom: '1px solid #f0e8dc' }}>
              <h2 style={{ color: '#1a1209', fontSize: 18, fontWeight: 'bold' }}>{modal === 'add' ? 'เพิ่มหนังสือ' : 'แก้ไขหนังสือ'}</h2>
              <button onClick={closeModal} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#8a7560' }}>✕</button>
            </div>

            <div style={{ padding: 28, display: 'grid', gap: 16 }}>
              {[
                { label: 'ชื่อหนังสือ *', key: 'title', type: 'text' },
                { label: 'ผู้แต่ง *', key: 'author', type: 'text' },
                { label: 'ราคา (บาท) *', key: 'price', type: 'number' },
                { label: 'จำนวนสต็อก', key: 'stock', type: 'number' },
              ].map(({ label, key, type }) => (
                <div key={key}>
                  <label style={labelStyle}>{label}</label>
                  <input type={type} value={form[key]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    style={inputStyle} />
                </div>
              ))}

              <div>
                <label style={labelStyle}>หมวดหมู่</label>
                <select value={form.category_id}
                  onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
                  style={inputStyle}>
                  <option value="">— ไม่ระบุ —</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div>
                <label style={labelStyle}>คำอธิบาย</label>
                <textarea value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  rows={3} style={{ ...inputStyle, resize: 'none' }} />
              </div>

              {error && <p style={{ color: '#e05050', fontSize: 13 }}>{error}</p>}

              <div>
  <label style={labelStyle}>รูปปกหนังสือ</label>
  {form.cover_image && (
    <img src={form.cover_image} alt="cover"
      style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 10, marginBottom: 8 }} />
  )}
  <input type="file" accept="image/*"
    onChange={async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.url) setForm(f => ({ ...f, cover_image: data.url }));
    }}
    style={{ width: '100%', fontSize: 13, color: '#8a7560' }} />
</div>

<div>
  <label style={labelStyle}>URL รูปปกหนังสือ</label>
  <input
    type="text"
    value={form.cover_image}
    onChange={e => setForm(f => ({ ...f, cover_image: e.target.value }))}
    style={inputStyle}
    placeholder="https://example.com/book-cover.jpg"
  />
</div>

              <button onClick={handleSave} disabled={saving}
                style={{ width: '100%', background: saving ? '#c9b89a' : '#1a1209', color: '#f5e6c8', border: 'none', borderRadius: 30, padding: '13px 0', fontSize: 15, fontWeight: 'bold', cursor: saving ? 'not-allowed' : 'pointer', fontFamily: 'Georgia, serif' }}>
                {saving ? 'กำลังบันทึก...' : modal === 'add' ? 'เพิ่มหนังสือ' : 'บันทึกการแก้ไข'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}