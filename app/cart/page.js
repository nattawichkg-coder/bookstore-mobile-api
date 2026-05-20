'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function CartPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) { router.push('/login'); return; }
    const u = JSON.parse(stored);
    setUser(u);
    fetchCart(u.id);
  }, []);

  const fetchCart = async (user_id) => {
    setLoading(true);
    const res = await fetch(`/api/cart?user_id=${user_id}`);
    const data = await res.json();
    setItems(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  const updateQty = async (item_id, quantity) => {
    if (quantity < 1) return;
    await fetch('/api/cart', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ item_id, quantity }),
    });
    setItems(prev => prev.map(i => i.id === item_id ? { ...i, quantity } : i));
  };

  const removeItem = async (item_id) => {
    await fetch(`/api/cart?item_id=${item_id}`, { method: 'DELETE' });
    setItems(prev => prev.filter(i => i.id !== item_id));
  };

  const total = items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);

  return (
    <main style={{ fontFamily: "'Georgia', serif", background: '#faf8f3', minHeight: '100vh' }}>
      <nav style={{ background: '#1a1209', padding: '0 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
  <Link href="/" style={{ color: '#f5e6c8', fontFamily: 'Georgia, serif', fontSize: 22, fontWeight: 'bold', textDecoration: 'none' }}>📚 The Inkwell</Link>
  <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
    <Link href="/" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>← หน้าแรก</Link>
    <Link href="/books" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>ร้านหนังสือ</Link>
    <Link href="/orders" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>คำสั่งซื้อ</Link>
  </div>
</nav>

      <div style={{ maxWidth: 760, margin: '0 auto', padding: '48px 40px' }}>
        <h1 style={{ color: '#1a1209', fontFamily: 'Georgia, serif', fontSize: 28, marginBottom: 32 }}>ตะกร้าสินค้า</h1>

        {loading ? (
          <p style={{ color: '#8a7560', textAlign: 'center', padding: 60 }}>กำลังโหลด...</p>
        ) : items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>🛒</div>
            <p style={{ color: '#8a7560', marginBottom: 24 }}>ตะกร้าว่างเปล่า</p>
            <Link href="/books" style={{ background: '#e8834a', color: '#fff', padding: '12px 28px', borderRadius: 30, textDecoration: 'none', fontSize: 14, fontWeight: 'bold' }}>เลือกซื้อหนังสือ</Link>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 32, alignItems: 'flex-start', flexWrap: 'wrap' }}>
            {/* รายการสินค้า */}
            <div style={{ flex: 1, minWidth: 300 }}>
              {items.map(item => (
                <div key={item.id} style={{ background: '#fff', borderRadius: 16, padding: 20, marginBottom: 16, boxShadow: '0 2px 12px rgba(61,43,15,0.06)', display: 'flex', gap: 16, alignItems: 'center' }}>
                  <div style={{ width: 64, height: 80, background: `hsl(${(item.book_id * 47) % 360}, 35%, 72%)`, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, flexShrink: 0 }}>📖</div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ color: '#1a1209', fontSize: 15, fontFamily: 'Georgia, serif', marginBottom: 4 }}>{item.title}</h3>
                    <p style={{ color: '#8a7560', fontSize: 13, marginBottom: 10 }}>{item.author}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <button onClick={() => updateQty(item.id, item.quantity - 1)} disabled={item.quantity <= 1}
                        style={{ width: 28, height: 28, borderRadius: '50%', border: '1px solid #e0d5c5', background: '#faf8f3', cursor: 'pointer', fontSize: 16, color: '#3d2b0f' }}>−</button>
                      <span style={{ fontSize: 14, color: '#1a1209', minWidth: 20, textAlign: 'center' }}>{item.quantity}</span>
                      <button onClick={() => updateQty(item.id, item.quantity + 1)} disabled={item.quantity >= item.stock}
                        style={{ width: 28, height: 28, borderRadius: '50%', border: '1px solid #e0d5c5', background: '#faf8f3', cursor: 'pointer', fontSize: 16, color: '#3d2b0f' }}>+</button>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ color: '#1a1209', fontWeight: 'bold', fontSize: 15 }}>฿{(Number(item.price) * item.quantity).toLocaleString()}</p>
                    <button onClick={() => removeItem(item.id)}
                      style={{ color: '#c08080', fontSize: 12, background: 'none', border: 'none', cursor: 'pointer', marginTop: 8 }}>ลบ</button>
                  </div>
                </div>
              ))}
            </div>

            {/* สรุปคำสั่งซื้อ */}
            <div style={{ width: 240, background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(61,43,15,0.06)', position: 'sticky', top: 20 }}>
              <h3 style={{ color: '#1a1209', fontFamily: 'Georgia, serif', fontSize: 16, marginBottom: 20 }}>สรุปคำสั่งซื้อ</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14, color: '#8a7560' }}>
                <span>รายการ</span><span>{items.length} รายการ</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20, fontSize: 16, color: '#1a1209', fontWeight: 'bold', borderTop: '1px solid #e0d5c5', paddingTop: 16 }}>
                <span>ยอดรวม</span><span>฿{total.toLocaleString()}</span>
              </div>
              {/* เปลี่ยนเป็นไปหน้า checkout แทน */}
              <button onClick={() => router.push('/checkout')}
                style={{ width: '100%', background: '#e8834a', color: '#fff', border: 'none', borderRadius: 30, padding: '14px 0', fontSize: 15, fontWeight: 'bold', cursor: 'pointer' }}>
                ไปชำระเงิน →
              </button>
              <Link href="/books" style={{ display: 'block', textAlign: 'center', color: '#8a7560', fontSize: 13, marginTop: 14, textDecoration: 'none' }}>← เลือกซื้อต่อ</Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}