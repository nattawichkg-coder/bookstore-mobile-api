'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminReportsPage() {
  const router = useRouter();
  const [type, setType] = useState('daily');
  const [value, setValue] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  // Auth check — วิ่งแค่ครั้งเดียวตอน mount
  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) { router.push('/login'); return; }
    const u = JSON.parse(stored);
    if (u.role !== 'admin') { router.push('/'); return; }
  }, []);

  // Set default value ทุกครั้งที่ type เปลี่ยน (รวมตอน mount ครั้งแรก)
  useEffect(() => {
    const now = new Date();
    if (type === 'daily') setValue(now.toISOString().slice(0, 10));
    else if (type === 'monthly') setValue(now.toISOString().slice(0, 7));
    else setValue(String(now.getFullYear()));
  }, [type]);

  // Fetch เมื่อมี value
  useEffect(() => {
    if (value) fetchReport();
  }, [value, type]);

  const fetchReport = async () => {
    setLoading(true);
    const res = await fetch(`/api/reports?type=${type}&value=${value}`);
    const json = await res.json();
    setData(json);
    setLoading(false);
  };

  const handleTypeChange = (t) => {
    setType(t);
  };

  const maxRevenue = data?.sales?.length > 0 ? Math.max(...data.sales.map(r => Number(r.revenue))) : 1;

  const formatLabel = (label) => {
    if (type === 'daily') return label;
    if (type === 'monthly') {
      const [y, m] = label.split('-');
      return `${['','ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'][Number(m)]} ${Number(y)+543}`;
    }
    const [y, m] = label.split('-');
    return `${['','ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'][Number(m)]}`;
  };

  const inputStyle = { border: '1px solid #e0d5c5', borderRadius: 8, padding: '7px 12px', fontSize: 14, fontFamily: 'Georgia, serif', outline: 'none', color: '#1a1209', background: '#fff' };

  return (
    <main style={{ fontFamily: 'Georgia, serif', background: '#faf8f3', minHeight: '100vh' }}>
      <nav style={{ background: '#1a1209', padding: '0 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <Link href="/" style={{ color: '#f5e6c8', fontSize: 22, fontWeight: 'bold', textDecoration: 'none' }}>📚 The Inkwell</Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <Link href="/" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>← หน้าแรก</Link>
          <Link href="/admin" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>ภาพรวม</Link>
          <Link href="/admin/books" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>จัดการหนังสือ</Link>
          <Link href="/admin/orders" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>จัดการออเดอร์</Link>
          <span style={{ color: '#f5e6c8', fontSize: 14 }}>รายงาน</span>
          <button onClick={() => { localStorage.removeItem('user'); router.push('/login'); }}
            style={{ color: '#e05050', fontSize: 14, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Georgia, serif' }}>
            ออกจากระบบ
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '48px 40px' }}>
        <h1 style={{ color: '#1a1209', fontSize: 28, fontWeight: 'normal', marginBottom: 32 }}>📊 รายงานยอดขาย</h1>

        {/* Filter */}
        <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(61,43,15,0.06)', marginBottom: 24, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            {[{ key: 'daily', label: 'รายวัน' }, { key: 'monthly', label: 'รายเดือน' }, { key: 'yearly', label: 'รายปี' }].map(tab => (
              <button key={tab.key} onClick={() => handleTypeChange(tab.key)}
                style={{ background: type === tab.key ? '#1a1209' : '#f0ebe3', color: type === tab.key ? '#f5e6c8' : '#3d2b0f', border: 'none', borderRadius: 20, padding: '8px 20px', fontSize: 14, cursor: 'pointer', fontFamily: 'Georgia, serif' }}>
                {tab.label}
              </button>
            ))}
          </div>
          <div style={{ marginLeft: 'auto' }}>
            {type === 'daily' && (
              <input type="date" value={value} onChange={e => setValue(e.target.value)} style={inputStyle} />
            )}
            {type === 'monthly' && (
              <input type="month" value={value} onChange={e => setValue(e.target.value)} style={inputStyle} />
            )}
            {type === 'yearly' && (
              <select value={value} onChange={e => setValue(e.target.value)} style={inputStyle}>
                {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(y => (
                  <option key={y} value={y}>{y + 543}</option>
                ))}
              </select>
            )}
          </div>
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', color: '#8a7560', padding: 60 }}>กำลังโหลด...</p>
        ) : data && (
          <>
            {/* Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
              <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(61,43,15,0.06)', borderTop: '3px solid #4caf6e' }}>
                <p style={{ color: '#8a7560', fontSize: 12, marginBottom: 8 }}>รายได้รวม</p>
                <p style={{ color: '#1a1209', fontSize: 28, fontWeight: 'bold' }}>฿{Number(data.totalRevenue).toLocaleString()}</p>
              </div>
              <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(61,43,15,0.06)', borderTop: '3px solid #4a90d9' }}>
                <p style={{ color: '#8a7560', fontSize: 12, marginBottom: 8 }}>ออเดอร์ทั้งหมด</p>
                <p style={{ color: '#1a1209', fontSize: 28, fontWeight: 'bold' }}>{data.totalOrders} รายการ</p>
              </div>
            </div>

            {/* Chart */}
            <div style={{ background: '#fff', borderRadius: 16, padding: 28, boxShadow: '0 2px 12px rgba(61,43,15,0.06)', marginBottom: 24 }}>
              <h2 style={{ color: '#1a1209', fontSize: 16, fontWeight: 'bold', marginBottom: 20 }}>กราฟยอดขาย</h2>
              {data.sales.length === 0 ? (
                <p style={{ color: '#8a7560', textAlign: 'center', padding: 40 }}>ไม่มีข้อมูลในช่วงเวลานี้</p>
              ) : (
                <>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 160, marginBottom: 8, overflowX: 'auto', paddingBottom: 8 }}>
                    {data.sales.map((row, i) => (
                      <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 48, flex: 1 }}>
                        <span style={{ fontSize: 10, color: '#8a7560', marginBottom: 4 }}>
                          {Number(row.revenue) >= 1000 ? (Number(row.revenue)/1000).toFixed(1)+'K' : Number(row.revenue)}
                        </span>
                        <div title={`฿${Number(row.revenue).toLocaleString()}`}
                          style={{ width: '100%', background: '#e8834a', borderRadius: '6px 6px 0 0', height: `${Math.max((Number(row.revenue) / maxRevenue) * 120, 4)}px` }} />
                        <span style={{ fontSize: 10, color: '#8a7560', marginTop: 4, textAlign: 'center', whiteSpace: 'nowrap' }}>{formatLabel(row.label)}</span>
                      </div>
                    ))}
                  </div>
                  {/* Table */}
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 16 }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #f0e8dc' }}>
                        {['ช่วงเวลา', 'ออเดอร์', 'รายได้'].map((h, i) => (
                          <th key={i} style={{ textAlign: i === 0 ? 'left' : 'right', fontSize: 12, color: '#8a7560', fontWeight: 'normal', padding: '10px 16px' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {data.sales.map((row, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid #faf8f3' }}>
                          <td style={{ padding: '10px 16px', fontSize: 14, color: '#1a1209' }}>{formatLabel(row.label)}</td>
                          <td style={{ padding: '10px 16px', fontSize: 14, color: '#4a90d9', textAlign: 'right' }}>{row.orders} รายการ</td>
                          <td style={{ padding: '10px 16px', fontSize: 14, color: '#4caf6e', textAlign: 'right', fontWeight: 'bold' }}>฿{Number(row.revenue).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}
            </div>

            {/* Top Books */}
            <div style={{ background: '#fff', borderRadius: 16, padding: 28, boxShadow: '0 2px 12px rgba(61,43,15,0.06)' }}>
              <h2 style={{ color: '#1a1209', fontSize: 16, fontWeight: 'bold', marginBottom: 16 }}>
                🏆 หนังสือขายดี — {type === 'daily' ? `วันที่ ${value}` : type === 'monthly' ? `เดือน ${value}` : `ปี ${Number(value)+543}`}
              </h2>
              {data.topBooks.length === 0 ? (
                <p style={{ color: '#8a7560', textAlign: 'center', padding: 40 }}>ไม่มีข้อมูลในช่วงเวลานี้</p>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #f0e8dc' }}>
                      {['#', 'ชื่อหนังสือ', 'ผู้แต่ง', 'ขายแล้ว', 'รายได้'].map((h, i) => (
                        <th key={i} style={{ textAlign: i >= 3 ? 'right' : 'left', fontSize: 12, color: '#8a7560', fontWeight: 'normal', padding: '10px 16px' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.topBooks.map((book, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #faf8f3' }}>
                        <td style={{ padding: '10px 16px', fontSize: 14, color: i === 0 ? '#e8834a' : '#8a7560', fontWeight: 'bold' }}>
                          {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                        </td>
                        <td style={{ padding: '10px 16px', fontSize: 14, color: '#1a1209', fontWeight: 'bold' }}>{book.title}</td>
                        <td style={{ padding: '10px 16px', fontSize: 14, color: '#8a7560' }}>{book.author}</td>
                        <td style={{ padding: '10px 16px', fontSize: 14, color: '#4a90d9', textAlign: 'right' }}>{book.sold} เล่ม</td>
                        <td style={{ padding: '10px 16px', fontSize: 14, color: '#4caf6e', textAlign: 'right', fontWeight: 'bold' }}>฿{Number(book.revenue).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}