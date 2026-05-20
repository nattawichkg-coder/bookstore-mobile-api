'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [addedId, setAddedId] = useState(null);
  const [showCatMenu, setShowCatMenu] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      const u = JSON.parse(stored);
      setUser(u);
      fetchCartCount(u.id);
      fetchProfile(u.id);
    }
    fetchBooks();
    fetchCategories();
  }, []);

  const fetchProfile = async (id) => {
    const res = await fetch(`/api/users/${id}`);
    const data = await res.json();
    if (!data.error) {
      const stored = localStorage.getItem('user');
      const u = JSON.parse(stored);
      const updated = { ...u, name: data.name, email: data.email, avatar: data.avatar };
      localStorage.setItem('user', JSON.stringify(updated));
      setUser(updated);
    }
  };

  const fetchBooks = async () => {
    const res = await fetch('/api/books');
    const data = await res.json();
    setBooks(Array.isArray(data) ? data.slice(0, 8) : []);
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

  return (
    <main style={{ fontFamily: "'Georgia', serif", background: '#faf8f3', minHeight: '100vh' }}>
      <nav style={{ background: '#1a1209', padding: '0 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <Link href="/" style={{ color: '#f5e6c8', fontFamily: 'Georgia, serif', fontSize: 22, fontWeight: 'bold', textDecoration: 'none', letterSpacing: 1 }}>
          📚 The Inkwell
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>

          {/* ร้านหนังสือ + Dropdown หมวดหมู่ */}
          <div style={{ position: 'relative' }}
            onMouseEnter={() => setShowCatMenu(true)}
            onMouseLeave={() => setShowCatMenu(false)}>
            <Link href="/books" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
              ร้านหนังสือ <span style={{ fontSize: 10 }}>▾</span>
            </Link>
            {showCatMenu && (
              <div style={{ position: 'absolute', top: '100%', left: 0, background: '#2a1f10', borderRadius: 12, padding: '8px 0', minWidth: 160, boxShadow: '0 8px 24px rgba(0,0,0,0.3)', marginTop: 0, zIndex: 100, border: '1px solid rgba(245,230,200,0.08)' }}>
                <Link href="/books"
                  style={{ display: 'block', padding: '8px 18px', color: '#c9b89a', fontSize: 13, textDecoration: 'none' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(245,230,200,0.08)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  📚 ทั้งหมด
                </Link>
                {categories.map(cat => (
                  <Link key={cat.id} href={`/books?category=${cat.id}`}
                    style={{ display: 'block', padding: '8px 18px', color: '#c9b89a', fontSize: 13, textDecoration: 'none' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(245,230,200,0.08)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {user ? (
            <>
              {/* ADMIN เท่านั้น */}
              {user.role === 'admin' && (
                <Link href="/admin" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>แผงควบคุม</Link>
              )}

              {/* ตะกร้า */}
              <Link href="/cart" style={{ color: '#f5e6c8', fontSize: 14, textDecoration: 'none', background: '#3d2b0f', padding: '8px 18px', borderRadius: 30, display: 'flex', alignItems: 'center', gap: 6 }}>
                🛒 ตะกร้า
                {cartCount > 0 && (
                  <span style={{ background: '#e8834a', color: '#fff', borderRadius: '50%', width: 18, height: 18, fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{cartCount}</span>
                )}
              </Link>

              {/* Profile Icon + Dropdown */}
              <div style={{ position: 'relative' }}
                onMouseEnter={() => setShowProfile(true)}
                onMouseLeave={() => setShowProfile(false)}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#3d2b0f', border: '2px solid #c9b89a', cursor: 'pointer', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {user.avatar ? (
                    <img src={user.avatar} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: 18 }}>👤</span>
                  )}
                </div>
                {showProfile && (
                  <div style={{ position: 'absolute', top: '100%', right: 0, background: '#2a1f10', borderRadius: 12, padding: '8px 0', minWidth: 180, boxShadow: '0 8px 24px rgba(0,0,0,0.3)', marginTop: 0, zIndex: 100, border: '1px solid rgba(245,230,200,0.08)' }}>
                    <p style={{ color: '#8a7560', fontSize: 12, padding: '6px 16px 10px', borderBottom: '1px solid rgba(245,230,200,0.08)', margin: 0 }}>{user.name}</p>
                    <Link href="/profile"
                      style={{ display: 'block', padding: '9px 16px', color: '#c9b89a', fontSize: 13, textDecoration: 'none' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(245,230,200,0.08)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      👤 โปรไฟล์
                    </Link>
                    <Link href="/orders"
                      style={{ display: 'block', padding: '9px 16px', color: '#c9b89a', fontSize: 13, textDecoration: 'none' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(245,230,200,0.08)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      📦 คำสั่งซื้อ
                    </Link>
                    <button
                      onClick={() => { localStorage.removeItem('user'); setUser(null); setCartCount(0); setShowProfile(false); }}
                      style={{ display: 'block', width: '100%', textAlign: 'left', padding: '9px 16px', color: '#e05050', fontSize: 13, background: 'none', border: 'none', cursor: 'pointer', borderTop: '1px solid rgba(245,230,200,0.08)', marginTop: 4 }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(245,230,200,0.08)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      🚪 ออกจากระบบ
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>เข้าสู่ระบบ</Link>
              <Link href="/register" style={{ color: '#1a1209', fontSize: 14, background: '#f5e6c8', padding: '8px 18px', borderRadius: 30, textDecoration: 'none', fontWeight: 'bold' }}>สมัครสมาชิก</Link>
            </>
          )}
        </div>
      </nav>

      <section style={{ background: 'linear-gradient(135deg, #1a1209 0%, #3d2b0f 60%, #6b4423 100%)', padding: '80px 40px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(245,230,200,0.06) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(232,131,74,0.08) 0%, transparent 40%)' }} />
        <div style={{ position: 'relative', maxWidth: 600, margin: '0 auto' }}>
          <p style={{ color: '#e8834a', fontSize: 13, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 16 }}>ยินดีต้อนรับสู่</p>
          <h1 style={{ color: '#f5e6c8', fontFamily: 'Georgia, serif', fontSize: 52, fontWeight: 'normal', lineHeight: 1.2, marginBottom: 20 }}>
            The Inkwell<br />
            <span style={{ fontStyle: 'italic', color: '#c9b89a', fontSize: 38 }}>Book Store</span>
          </h1>
          <p style={{ color: '#8a7560', fontSize: 16, lineHeight: 1.8, marginBottom: 36 }}>มากกว่าหน้าปก... คือโลกทั้งใบ</p>
          <Link href="/books" style={{ display: 'inline-block', background: '#e8834a', color: '#fff', padding: '14px 36px', borderRadius: 40, textDecoration: 'none', fontSize: 15, fontWeight: 'bold' }}>
            เลือกซื้อหนังสือ →
          </Link>
        </div>
      </section>

      {categories.length > 0 && (
        <section style={{ padding: '48px 40px', maxWidth: 1100, margin: '0 auto' }}>
          <h2 style={{ color: '#1a1209', fontSize: 20, fontFamily: 'Georgia, serif', marginBottom: 20 }}>หมวดหมู่</h2>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {categories.map(cat => (
              <Link key={cat.id} href={`/books?category=${cat.id}`}
                style={{ padding: '8px 20px', borderRadius: 30, background: '#fff', border: '1px solid #e0d5c5', color: '#3d2b0f', fontSize: 14, textDecoration: 'none' }}>
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section style={{ padding: '0 40px 64px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ color: '#1a1209', fontSize: 20, fontFamily: 'Georgia, serif' }}>หนังสือแนะนำ</h2>
          <Link href="/books" style={{ color: '#e8834a', fontSize: 14, textDecoration: 'none' }}>ดูทั้งหมด →</Link>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 24 }}>
          {books.map(book => (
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
                <p style={{ color: '#8a7560', fontSize: 13, marginBottom: 12 }}>{book.author}</p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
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
      </section>

      <footer style={{ background: '#1a1209', padding: '32px 40px', textAlign: 'center' }}>
        <p style={{ color: '#5a4535', fontSize: 13 }}>© 2025 The Inkwell | Book Store · ร้านหนังสือออนไลน์</p>
      </footer>
    </main>
  );
}