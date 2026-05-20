'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

const statusLabel = { pending: 'รอดำเนินการ', paid: 'ชำระแล้ว', shipped: 'จัดส่งแล้ว', completed: 'สำเร็จ', cancelled: 'ยกเลิก' };
const statusColor = { pending: '#e8834a', paid: '#4a90d9', shipped: '#9b6fd4', completed: '#4caf6e', cancelled: '#e05050' };

export default function OrderDetailPage() {
  const router = useRouter();
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) { router.push('/login'); return; }
    fetchOrder();
  }, []);

  const fetchOrder = async () => {
    const res = await fetch(`/api/orders/${id}`);
    if (!res.ok) { router.push('/orders'); return; }
    const data = await res.json();
    setOrder(data);
    setLoading(false);
  };

  const handleCancel = async () => {
    if (!confirm('ยืนยันการยกเลิกออเดอร์นี้?')) return;
    const res = await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'cancelled' }),
    });
    if (res.ok) fetchOrder();
  };

  if (loading) return <div style={{ fontFamily: 'Georgia, serif', padding: 60, textAlign: 'center', color: '#8a7560' }}>กำลังโหลด...</div>;

  return (
    <main style={{ fontFamily: 'Georgia, serif', background: '#faf8f3', minHeight: '100vh' }}>
      <nav style={{ background: '#1a1209', padding: '0 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <Link href="/" style={{ color: '#f5e6c8', fontSize: 22, fontWeight: 'bold', textDecoration: 'none' }}>📚 The Inkwell</Link>
        <Link href="/orders" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>← กลับคำสั่งซื้อ</Link>
      </nav>

      <div style={{ maxWidth: 680, margin: '0 auto', padding: '48px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
          <h1 style={{ color: '#1a1209', fontSize: 24, fontWeight: 'normal' }}>ออเดอร์ #{order.id}</h1>
          <span style={{ background: `${statusColor[order.status]}18`, color: statusColor[order.status], fontSize: 13, padding: '6px 16px', borderRadius: 20, fontWeight: 'bold' }}>
            {statusLabel[order.status]}
          </span>
        </div>

        {/* ข้อมูลออเดอร์ */}
        <div style={{ background: '#fff', borderRadius: 16, padding: 24, marginBottom: 20, boxShadow: '0 2px 12px rgba(61,43,15,0.06)' }}>
          <p style={{ color: '#8a7560', fontSize: 13, marginBottom: 4 }}>วันที่สั่งซื้อ</p>
          <p style={{ color: '#1a1209', fontSize: 15 }}>
            {new Date(order.created_at).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>

        {/* รายการสินค้า */}
        <div style={{ background: '#fff', borderRadius: 16, padding: 24, marginBottom: 20, boxShadow: '0 2px 12px rgba(61,43,15,0.06)' }}>
          <h3 style={{ color: '#1a1209', fontSize: 15, marginBottom: 16 }}>รายการสินค้า</h3>
          {order.items?.map((item, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 14 }}>
              <div>
                <p style={{ color: '#1a1209', margin: 0 }}>{item.title}</p>
                <p style={{ color: '#8a7560', fontSize: 12, margin: '2px 0 0' }}>{item.author} × {item.quantity}</p>
              </div>
              <span style={{ color: '#1a1209', fontWeight: 'bold' }}>฿{(Number(item.price) * item.quantity).toLocaleString()}</span>
            </div>
          ))}
          <div style={{ borderTop: '1px solid #e0d5c5', marginTop: 16, paddingTop: 16, display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 'bold', color: '#1a1209' }}>
            <span>ยอดรวม</span>
            <span>฿{Number(order.total).toLocaleString()}</span>
          </div>
        </div>

        {/* ที่อยู่จัดส่ง */}
        {(order.shipping_address || order.user_address) && (
          <div style={{ background: '#fff', borderRadius: 16, padding: 24, marginBottom: 20, boxShadow: '0 2px 12px rgba(61,43,15,0.06)' }}>
            <h3 style={{ color: '#1a1209', fontSize: 15, marginBottom: 12 }}>ที่อยู่จัดส่ง</h3>
            <p style={{ color: '#1a1209', fontSize: 14, margin: '0 0 4px' }}>{order.shipping_name || order.user_name}</p>
            <p style={{ color: '#8a7560', fontSize: 13, margin: '0 0 4px' }}>{order.shipping_phone || order.user_phone}</p>
            <p style={{ color: '#8a7560', fontSize: 13, margin: 0 }}>{order.shipping_address || order.user_address}</p>
          </div>
        )}

        {/* ปุ่มยกเลิก */}
        {order.status === 'pending' && (
          <button onClick={handleCancel}
            style={{ width: '100%', background: 'transparent', border: '1px solid #e05050', color: '#e05050', borderRadius: 30, padding: '12px 0', fontSize: 15, cursor: 'pointer' }}>
            ยกเลิกออเดอร์
          </button>
        )}
      </div>
    </main>
  );
}