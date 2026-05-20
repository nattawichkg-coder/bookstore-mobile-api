'use client';
import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

function BooksContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [user, setUser] = useState(null);
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState(searchParams.get('category') || '');
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      const u = JSON.parse(stored);
      setUser(u);
      fetchCartCount(u.id);
    }
    fetchBooks();
    fetchCategories();
  }, []);

  const fetchBooks = async () => {
    setLoading(true);
    const res = await fetch('/api/books');
    const data = await res.json();
    setBooks(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  const fetchCategories = async () => {
    const res = await fetch('/api/categories');
    const data = await res.json();
    setCategories(Array.isArray(data) ? data : []);
  };

  const fetchCartCount = async (user_id) => {
    const res = await fetch(`/api/cart?user_id=${user_id}`);
    const data = await res.json();
    setCartCount(Array.isArray(data) ? data.length : 0);
  };

  const addToCart = async (book) => {
    if (!user) { router.push('/login'); return; }
    await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user.id, book_id: book.id, quantity: 1 }),
    });
    setAddedId(book.id);
    setCartCount(c => c + 1);
    setTimeout(() => setAddedId(null), 1500);
  };

  const filtered = books.filter(b => {
    const matchSearch = b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase());
    const matchCat = !selectedCat || String(b.category_id) === String(selectedCat);
    return matchSearch && matchCat;
  });

  return (
    <main style={{ fontFamily: "'Georgia', serif", background: '#faf8f3', minHeight: '100vh' }}>
      <nav style={{ background: '#1a1209', padding: '0 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
  <Link href="/" style={{ color: '#f5e6c8', fontFamily: 'Georgia, serif', fontSize: 22, fontWeight: 'bold', textDecoration: 'none' }}>📚 The Inkwell</Link>
  <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
    <Link href="/" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>← หน้าแรก</Link>
    <span style={{ color: '#f5e6c8', fontSize: 14 }}>ร้านหนังสือ</span>
    {user ? (
      <>
        {user.role === 'admin' && <Link href="/admin" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>แผงควบคุม</Link>}
        <Link href="/orders" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>คำสั่งซื้อ</Link>
        <Link href="/cart" style={{ color: '#f5e6c8', fontSize: 14, textDecoration: 'none', background: '#3d2b0f', padding: '8px 18px', borderRadius: 30, display: 'flex', alignItems: 'center', gap: 6 }}>
          🛒 ตะกร้า
          {cartCount > 0 && <span style={{ background: '#e8834a', color: '#fff', borderRadius: '50%', width: 18, height: 18, fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{cartCount}</span>}
        </Link>
        <button onClick={() => { localStorage.removeItem('user'); setUser(null); setCartCount(0); }} style={{ color: '#8a7560', fontSize: 13, background: 'none', border: 'none', cursor: 'pointer' }}>ออกจากระบบ</button>
      </>
    ) : (
      <>
        <Link href="/login" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>เข้าสู่ระบบ</Link>
        <Link href="/register" style={{ color: '#1a1209', fontSize: 14, background: '#f5e6c8', padding: '8px 18px', borderRadius: 30, textDecoration: 'none', fontWeight: 'bold' }}>สมัครสมาชิก</Link>
      </>
    )}
  </div>
</nav>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 40px' }}>
        <h1 style={{ color: '#1a1209', fontFamily: 'Georgia, serif', fontSize: 28, marginBottom: 28 }}>ร้านหนังสือ</h1>
        <div style={{ display: 'flex', gap: 12, marginBottom: 32, flexWrap: 'wrap' }}>
          <input type="text" placeholder="ค้นหาชื่อหนังสือ หรือผู้แต่ง..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, minWidth: 200, padding: '10px 18px', borderRadius: 30, border: '1px solid #e0d5c5', background: '#fff', fontSize: 14, outline: 'none', color: '#1a1209' }} />
          <button onClick={() => setSelectedCat('')}
            style={{ padding: '10px 20px', borderRadius: 30, border: '1px solid #e0d5c5', background: !selectedCat ? '#1a1209' : '#fff', color: !selectedCat ? '#f5e6c8' : '#3d2b0f', fontSize: 14, cursor: 'pointer' }}>
            ทั้งหมด
          </button>
          {categories.map(cat => (
            <button key={cat.id} onClick={() => setSelectedCat(String(cat.id) === selectedCat ? '' : String(cat.id))}
              style={{ padding: '10px 20px', borderRadius: 30, border: '1px solid #e0d5c5', background: String(cat.id) === selectedCat ? '#1a1209' : '#fff', color: String(cat.id) === selectedCat ? '#f5e6c8' : '#3d2b0f', fontSize: 14, cursor: 'pointer' }}>
              {cat.name}
            </button>
          ))}
        </div>

        {loading ? (
          <p style={{ color: '#8a7560', textAlign: 'center', padding: 60 }}>กำลังโหลด...</p>
        ) : filtered.length === 0 ? (
          <p style={{ color: '#8a7560', textAlign: 'center', padding: 60 }}>ไม่พบหนังสือที่ค้นหา</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 24 }}>
            {filtered.map(book => (
              <div key={book.id} style={{ background: '#fff', borderRadius: 16, overflow: 'hidden', boxShadow: '0 2px 12px rgba(61,43,15,0.08)', transition: 'transform 0.2s, box-shadow 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(61,43,15,0.15)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 2px 12px rgba(61,43,15,0.08)'; }}>
                <div style={{ height: 180, background: `hsl(${(book.id * 47) % 360}, 35%, 72%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, overflow: 'hidden' }}>
  {book.cover_image
    ? <img src={book.cover_image} alt={book.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    : '📖'
  }
</div>
                <div style={{ padding: 16 }}>
                  <p style={{ color: '#8a7560', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>{book.category_name || 'หนังสือ'}</p>
                  <h3 style={{ color: '#1a1209', fontSize: 15, fontFamily: 'Georgia, serif', marginBottom: 4, lineHeight: 1.4 }}>{book.title}</h3>
                  <p style={{ color: '#8a7560', fontSize: 13, marginBottom: 6 }}>{book.author}</p>
                  {book.description && <p style={{ color: '#b0a090', fontSize: 12, lineHeight: 1.5, marginBottom: 10, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{book.description}</p>}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                    <div>
                      <span style={{ color: '#3d2b0f', fontSize: 16, fontWeight: 'bold' }}>฿{Number(book.price).toLocaleString()}</span>
                      <p style={{ fontSize: 11, marginTop: 2, color: book.stock === 0 ? '#e05050' : book.stock <= 5 ? '#e8834a' : '#8a7560' }}>
                      {book.stock === 0 ? 'สินค้าหมด' : `มี ${book.stock} เล่ม`}
                      </p>
                    </div>
                    <button onClick={() => addToCart(book)} disabled={book.stock === 0}
                      style={{ background: addedId === book.id ? '#4caf6e' : book.stock === 0 ? '#e0d5c5' : '#e8834a', color: book.stock === 0 ? '#a09080' : '#fff', border: 'none', borderRadius: 20, padding: '7px 16px', fontSize: 13, cursor: book.stock === 0 ? 'not-allowed' : 'pointer', transition: 'background 0.3s', fontWeight: 'bold' }}>
                      {addedId === book.id ? '✓ เพิ่มแล้ว' : book.stock === 0 ? 'หมด' : '+ ตะกร้า'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function BooksPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: 'center', fontFamily: 'Georgia', color: '#8a7560' }}>กำลังโหลด...</div>}>
      <BooksContent />
    </Suspense>
  );
}