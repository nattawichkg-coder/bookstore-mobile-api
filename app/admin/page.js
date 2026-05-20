'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) { router.push('/login'); return; }
    const u = JSON.parse(stored);
    if (u.role !== 'admin') { router.push('/'); return; }
    fetchData();
  }, []);

  const fetchData = async () => {
    const [ordersRes, booksRes, usersRes] = await Promise.all([
      fetch('/api/orders'),
      fetch('/api/books'),
      fetch('/api/users'),
    ]);
    const ordersData = await ordersRes.json(); // ✅ แก้ตรงนี้
    const orders = ordersData.orders || [];    // ✅ ดึง array จาก key "orders"
    const books = await booksRes.json();
    const users = await usersRes.json();

    const totalRevenue = Array.isArray(orders)
      ? orders.filter(o => o.status !== 'cancelled').reduce((sum, o) => sum + Number(o.total), 0) : 0;

    setStats({
      totalOrders: Array.isArray(orders) ? orders.length : 0,
      totalBooks: Array.isArray(books) ? books.length : 0,
      totalUsers: Array.isArray(users) ? users.length : 0,
      totalRevenue,
      pendingOrders: Array.isArray(orders) ? orders.filter(o => o.status === 'pending').length : 0,
      lowStock: Array.isArray(books) ? books.filter(b => b.stock <= 5 && b.stock > 0).length : 0,
      outOfStock: Array.isArray(books) ? books.filter(b => b.stock === 0).length : 0,
    });

    setRecentOrders(Array.isArray(orders) ? orders.filter(o => o.status === 'pending').slice(0, 5) : []);
    setLoading(false);
  };

  const statusLabel = { pending: 'รอดำเนินการ', paid: 'ชำระแล้ว', shipped: 'จัดส่งแล้ว', completed: 'สำเร็จ', cancelled: 'ยกเลิก' };
  const statusColor = { pending: '#e8834a', paid: '#4a90d9', shipped: '#9b6fd4', completed: '#4caf6e', cancelled: '#e05050' };

  return (
    <main style={{ fontFamily: 'Georgia, serif', background: '#faf8f3', minHeight: '100vh' }}>
      <nav style={{ background: '#1a1209', padding: '0 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <Link href="/" style={{ color: '#f5e6c8', fontSize: 22, fontWeight: 'bold', textDecoration: 'none' }}>📚 The Inkwell</Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <Link href="/" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>← หน้าแรก</Link>
          <Link href="/admin/books" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>จัดการหนังสือ</Link>
          <Link href="/admin/orders" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>จัดการออเดอร์</Link>
          <Link href="/admin/reports" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>รายงาน</Link>
          <button onClick={() => { localStorage.removeItem('user'); router.push('/login'); }}
            style={{ color: '#e05050', fontSize: 14, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Georgia, serif' }}>
            ออกจากระบบ
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '48px 40px' }}>
        <h1 style={{ color: '#1a1209', fontSize: 28, fontWeight: 'normal', marginBottom: 32 }}>ภาพรวม</h1>

        {loading ? (
          <p style={{ color: '#8a7560', textAlign: 'center', padding: 60 }}>กำลังโหลด...</p>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
              {[
                { label: 'รายได้รวม', value: `฿${stats.totalRevenue.toLocaleString()}`, sub: null, color: '#4caf6e' },
                { label: 'ออเดอร์ทั้งหมด', value: stats.totalOrders, sub: stats.pendingOrders > 0 ? `รอดำเนินการ ${stats.pendingOrders} รายการ` : null, color: '#4a90d9' },
                { label: 'หนังสือทั้งหมด', value: stats.totalBooks, sub: stats.outOfStock > 0 ? `หมด ${stats.outOfStock} รายการ` : stats.lowStock > 0 ? `ใกล้หมด ${stats.lowStock} รายการ` : 'สต็อกปกติ', color: '#9b6fd4' },
                { label: 'สมาชิก', value: stats.totalUsers, sub: null, color: '#e8834a' },
              ].map((s, i) => (
                <div key={i} style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(61,43,15,0.06)', borderTop: `3px solid ${s.color}` }}>
                  <p style={{ color: '#8a7560', fontSize: 12, marginBottom: 8 }}>{s.label}</p>
                  <p style={{ color: '#1a1209', fontSize: 26, fontWeight: 'bold' }}>{s.value}</p>
                  {s.sub && <p style={{ color: s.color, fontSize: 12, marginTop: 4 }}>{s.sub}</p>}
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 32 }}>
              <Link href="/admin/books" style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(61,43,15,0.06)', textDecoration: 'none', display: 'block' }}>
                <p style={{ color: '#1a1209', fontSize: 16, fontWeight: 'bold', marginBottom: 6 }}>📚 จัดการหนังสือ</p>
                <p style={{ color: '#8a7560', fontSize: 13 }}>เพิ่ม แก้ไข ลบหนังสือในร้าน</p>
              </Link>
              <Link href="/admin/orders" style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(61,43,15,0.06)', textDecoration: 'none', display: 'block' }}>
                <p style={{ color: '#1a1209', fontSize: 16, fontWeight: 'bold', marginBottom: 6 }}>📦 จัดการออเดอร์</p>
                <p style={{ color: '#8a7560', fontSize: 13 }}>ดูและอัปเดตสถานะคำสั่งซื้อ</p>
              </Link>
              <Link href="/admin/reports" style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(61,43,15,0.06)', textDecoration: 'none', display: 'block' }}>
                <p style={{ color: '#1a1209', fontSize: 16, fontWeight: 'bold', marginBottom: 6 }}>📊 รายงานยอดขาย</p>
                <p style={{ color: '#8a7560', fontSize: 13 }}>ดูสถิติรายวัน รายเดือน รายปี</p>
              </Link>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ color: '#1a1209', fontSize: 18, fontWeight: 'normal' }}>ออเดอร์ล่าสุด</h2>
              <Link href="/admin/orders" style={{ color: '#e8834a', fontSize: 14, textDecoration: 'none' }}>ดูทั้งหมด →</Link>
            </div>
            <div style={{ background: '#fff', borderRadius: 16, overflow: 'hidden', boxShadow: '0 2px 12px rgba(61,43,15,0.06)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #f0e8dc' }}>
                    {['ออเดอร์ #', 'ลูกค้า', 'ยอดรวม', 'สถานะ'].map((h, i) => (
                      <th key={i} style={{ textAlign: i === 2 ? 'right' : 'left', fontSize: 12, color: '#8a7560', fontWeight: 'normal', padding: '14px 24px' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.length === 0 ? (
                    <tr><td colSpan={4} style={{ textAlign: 'center', color: '#8a7560', fontSize: 14, padding: 40 }}>ยังไม่มีออเดอร์</td></tr>
                  ) : recentOrders.map(order => (
                    <tr key={order.id} style={{ borderBottom: '1px solid #faf8f3' }}>
                      <td style={{ padding: '14px 24px', fontSize: 14, color: '#1a1209', fontWeight: 'bold' }}>#{order.id}</td>
                      <td style={{ padding: '14px 24px', fontSize: 14, color: '#8a7560' }}>{order.user_name}</td>
                      <td style={{ padding: '14px 24px', fontSize: 14, color: '#1a1209', textAlign: 'right' }}>฿{Number(order.total).toLocaleString()}</td>
                      <td style={{ padding: '14px 24px' }}>
                        <span style={{ background: `${statusColor[order.status]}18`, color: statusColor[order.status], fontSize: 12, padding: '4px 12px', borderRadius: 20, fontWeight: 'bold' }}>
                          {statusLabel[order.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </main>
  );
}