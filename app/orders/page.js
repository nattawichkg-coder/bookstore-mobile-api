'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) { router.push('/login'); return; }
    const u = JSON.parse(stored);
    setUserId(u.id);
    fetchOrders(u.id);
  }, []);

  const fetchOrders = async (user_id) => {
    const res = await fetch(`/api/orders?user_id=${user_id}`);
    const data = await res.json();
    setOrders(Array.isArray(data.orders) ? data.orders : []);
    setLoading(false);
  };

  const handleCancel = async (id) => {
    if (!confirm('ยืนยันการยกเลิกออเดอร์นี้?')) return;
    const res = await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'cancelled' }),
    });
    if (res.ok) fetchOrders(userId);
  };

  const statusLabel = { pending: 'รอดำเนินการ', paid: 'ชำระแล้ว', shipped: 'จัดส่งแล้ว', completed: 'สำเร็จ', cancelled: 'ยกเลิก' };
  const statusColor = { pending: '#e8834a', paid: '#4a90d9', shipped: '#9b6fd4', completed: '#4caf6e', cancelled: '#e05050' };

  return (
    <main style={{ fontFamily: "'Georgia', serif", background: '#faf8f3', minHeight: '100vh' }}>
      <nav style={{ background: '#1a1209', padding: '0 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <Link href="/" style={{ color: '#f5e6c8', fontFamily: 'Georgia, serif', fontSize: 22, fontWeight: 'bold', textDecoration: 'none' }}>📚 The Inkwell</Link>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          <Link href="/" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>← หน้าแรก</Link>
          <Link href="/books" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>ร้านหนังสือ</Link>
          <Link href="/cart" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>🛒ตะกร้า</Link>
        </div>
      </nav>

      <div style={{ maxWidth: 760, margin: '0 auto', padding: '48px 40px' }}>
        <h1 style={{ color: '#1a1209', fontFamily: 'Georgia, serif', fontSize: 28, marginBottom: 32 }}>คำสั่งซื้อของฉัน</h1>

        {loading ? (
          <p style={{ color: '#8a7560', textAlign: 'center', padding: 60 }}>กำลังโหลด...</p>
        ) : orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>📦</div>
            <p style={{ color: '#8a7560', marginBottom: 24 }}>ยังไม่มีคำสั่งซื้อ</p>
            <Link href="/books" style={{ background: '#e8834a', color: '#fff', padding: '12px 28px', borderRadius: 30, textDecoration: 'none', fontSize: 14, fontWeight: 'bold' }}>เลือกซื้อหนังสือ</Link>
          </div>
        ) : (
          <div>
            {orders.map(order => (
              <div key={order.id} style={{ background: '#fff', borderRadius: 16, padding: 24, marginBottom: 16, boxShadow: '0 2px 12px rgba(61,43,15,0.06)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div>
                    <span style={{ color: '#1a1209', fontWeight: 'bold', fontSize: 15 }}>ออเดอร์ #{order.id}</span>
                    <span style={{ color: '#8a7560', fontSize: 13, marginLeft: 12 }}>
                      {new Date(order.created_at).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                  </div>
                  <span style={{ background: `${statusColor[order.status]}18`, color: statusColor[order.status], fontSize: 13, padding: '4px 14px', borderRadius: 20, fontWeight: 'bold' }}>
                    {statusLabel[order.status]}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#1a1209', fontSize: 18, fontWeight: 'bold' }}>฿{Number(order.total).toLocaleString()}</span>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <Link href={`/orders/${order.id}`}
                      style={{ background: '#e8834a', color: '#fff', borderRadius: 20, padding: '6px 16px', fontSize: 13, textDecoration: 'none', fontWeight: 'bold' }}>
                      ดูรายละเอียด
                    </Link>
                    {order.status === 'pending' && (
                      <button onClick={() => handleCancel(order.id)}
                        style={{ background: 'transparent', border: '1px solid #e8834a', color: '#e8834a', borderRadius: 20, padding: '6px 16px', fontSize: 13, cursor: 'pointer' }}>
                        ยกเลิกออเดอร์
                      </button>
                    )}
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