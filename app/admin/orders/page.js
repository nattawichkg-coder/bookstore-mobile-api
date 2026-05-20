'use client';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [updating, setUpdating] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({ shipping_name: '', shipping_phone: '', shipping_address: '', status: '' });
  const [saving, setSaving] = useState(false);

  // Search / Filter / Pagination
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) { router.push('/login'); return; }
    const u = JSON.parse(stored);
    if (u.role !== 'admin') { router.push('/'); return; }
  }, []);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page, ...(search && { search }), ...(statusFilter && { status: statusFilter }) });
    const res = await fetch(`/api/orders?${params}`);
    const data = await res.json();
    setOrders(Array.isArray(data.orders) ? data.orders : []);
    setTotalPages(data.totalPages || 1);
    setTotal(data.total || 0);
    setLoading(false);
  }, [page, search, statusFilter]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  // Search กด Enter หรือปุ่ม
  const handleSearch = () => {
    setSearch(searchInput);
    setPage(1);
  };

  const handleStatusFilter = (s) => {
    setStatusFilter(s);
    setPage(1);
  };

  const openOrder = async (id) => {
    setModalLoading(true);
    setSelectedOrder({ id });
    setEditMode(false);
    const res = await fetch(`/api/orders/${id}`);
    const data = await res.json();
    setSelectedOrder(data);
    setEditForm({
      shipping_name: data.shipping_name || '',
      shipping_phone: data.shipping_phone || '',
      shipping_address: data.shipping_address || '',
      status: data.status || 'pending',
    });
    setModalLoading(false);
  };

  const updateStatus = async (id, status) => {
    setUpdating(id);
    await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    if (selectedOrder?.id === id) setSelectedOrder(prev => ({ ...prev, status }));
    setUpdating(null);
  };

  const saveEdit = async () => {
    setSaving(true);
    await fetch(`/api/orders/${selectedOrder.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForm),
    });
    setSelectedOrder(prev => ({ ...prev, ...editForm }));
    setOrders(prev => prev.map(o => o.id === selectedOrder.id ? { ...o, status: editForm.status } : o));
    setEditMode(false);
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm(`ลบออเดอร์ #${id} ออกจากระบบ?`)) return;
    setUpdating(id);
    await fetch(`/api/orders/${id}`, { method: 'DELETE' });
    setOrders(prev => prev.filter(o => o.id !== id));
    if (selectedOrder?.id === id) setSelectedOrder(null);
    setUpdating(null);
    setTotal(prev => prev - 1);
  };

  const statusLabel = { pending: 'รอดำเนินการ', paid: 'ชำระแล้ว', shipped: 'จัดส่งแล้ว', completed: 'สำเร็จ', cancelled: 'ยกเลิก' };
  const statusColor = { pending: '#e8834a', paid: '#4a90d9', shipped: '#9b6fd4', completed: '#4caf6e', cancelled: '#e05050' };
  const nextStatus = { pending: 'paid', paid: 'shipped', shipped: 'completed' };
  const nextStatusLabel = { pending: 'ยืนยันชำระ', paid: 'จัดส่งแล้ว', shipped: 'เสร็จสิ้น' };

  const inputStyle = {
    width: '100%', border: '1px solid #e0d5c5', borderRadius: 8,
    padding: '8px 12px', fontSize: 13, fontFamily: 'Georgia, serif',
    boxSizing: 'border-box', outline: 'none', color: '#1a1209',
  };

  return (
    <main style={{ fontFamily: 'Georgia, serif', background: '#faf8f3', minHeight: '100vh' }}>
      <nav style={{ background: '#1a1209', padding: '0 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <Link href="/" style={{ color: '#f5e6c8', fontSize: 22, fontWeight: 'bold', textDecoration: 'none' }}>📚 The Inkwell</Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <Link href="/" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>← หน้าแรก</Link>
          <Link href="/admin" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>ภาพรวม</Link>
          <Link href="/admin/books" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>จัดการหนังสือ</Link>
          <span style={{ color: '#f5e6c8', fontSize: 14 }}>จัดการออเดอร์</span>
          <button onClick={() => { localStorage.removeItem('user'); router.push('/login'); }}
            style={{ color: '#e05050', fontSize: 14, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Georgia, serif' }}>
            ออกจากระบบ
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '48px 40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h1 style={{ color: '#1a1209', fontSize: 28, fontWeight: 'normal' }}>
            รายการออเดอร์
            {!loading && <span style={{ fontSize: 14, color: '#8a7560', marginLeft: 12 }}>({total} รายการ)</span>}
          </h1>
        </div>

        {/* Search + Filter */}
        <div style={{ background: '#fff', borderRadius: 16, padding: '16px 20px', boxShadow: '0 2px 12px rgba(61,43,15,0.06)', marginBottom: 16, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 8, flex: 1, minWidth: 220 }}>
            <input
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              placeholder="ค้นหาชื่อลูกค้า หรือ #ออเดอร์"
              style={{ ...inputStyle, width: 'auto', flex: 1 }}
            />
            <button onClick={handleSearch}
              style={{ background: '#1a1209', color: '#f5e6c8', border: 'none', borderRadius: 8, padding: '8px 18px', fontSize: 13, cursor: 'pointer', fontFamily: 'Georgia, serif', whiteSpace: 'nowrap' }}>
              ค้นหา
            </button>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[{ key: '', label: 'ทั้งหมด' }, { key: 'pending', label: 'รอดำเนินการ' }, { key: 'paid', label: 'ชำระแล้ว' }, { key: 'shipped', label: 'จัดส่งแล้ว' }, { key: 'completed', label: 'สำเร็จ' }, { key: 'cancelled', label: 'ยกเลิก' }].map(s => (
              <button key={s.key} onClick={() => handleStatusFilter(s.key)}
                style={{ background: statusFilter === s.key ? '#1a1209' : '#f0ebe3', color: statusFilter === s.key ? '#f5e6c8' : '#3d2b0f', border: 'none', borderRadius: 20, padding: '6px 14px', fontSize: 12, cursor: 'pointer', fontFamily: 'Georgia, serif' }}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div style={{ background: '#fff', borderRadius: 16, overflow: 'hidden', boxShadow: '0 2px 12px rgba(61,43,15,0.06)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #f0e8dc' }}>
                {['ออเดอร์ #', 'ชื่อลูกค้า', 'ยอดรวม', 'สถานะ', 'วันที่', 'จัดการ'].map((h, i) => (
                  <th key={i} style={{ textAlign: i === 2 ? 'right' : 'left', fontSize: 12, color: '#8a7560', fontWeight: 'normal', padding: '14px 24px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: '#8a7560', fontSize: 14, padding: 60 }}>กำลังโหลด...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: '#8a7560', fontSize: 14, padding: 60 }}>ไม่พบออเดอร์</td></tr>
              ) : orders.map(order => (
                <tr key={order.id} style={{ borderBottom: '1px solid #faf8f3' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fdf9f5'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '14px 24px', fontSize: 14, color: '#1a1209', fontWeight: 'bold' }}>
                    <button onClick={() => openOrder(order.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#e8834a', fontSize: 14, fontFamily: 'Georgia, serif', fontWeight: 'bold', textDecoration: 'underline' }}>
                      #{order.id}
                    </button>
                  </td>
                  <td style={{ padding: '14px 24px', fontSize: 14, color: '#8a7560' }}>{order.user_name}</td>
                  <td style={{ padding: '14px 24px', fontSize: 14, color: '#1a1209', textAlign: 'right' }}>฿{Number(order.total).toLocaleString()}</td>
                  <td style={{ padding: '14px 24px' }}>
                    <span style={{ background: `${statusColor[order.status]}18`, color: statusColor[order.status], fontSize: 12, padding: '4px 12px', borderRadius: 20, fontWeight: 'bold' }}>
                      {statusLabel[order.status]}
                    </span>
                  </td>
                  <td style={{ padding: '14px 24px', fontSize: 13, color: '#8a7560' }}>
                    {new Date(order.created_at).toLocaleDateString('th-TH')}
                  </td>
                  <td style={{ padding: '14px 24px' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {nextStatus[order.status] && (
                        <button onClick={() => updateStatus(order.id, nextStatus[order.status])} disabled={updating === order.id}
                          style={{ background: '#1a1209', color: '#f5e6c8', border: 'none', borderRadius: 20, padding: '6px 14px', fontSize: 12, cursor: 'pointer', fontFamily: 'Georgia, serif', opacity: updating === order.id ? 0.4 : 1 }}>
                          {updating === order.id ? '...' : nextStatusLabel[order.status]}
                        </button>
                      )}
                      {order.status !== 'cancelled' && order.status !== 'completed' && (
                        <button onClick={() => updateStatus(order.id, 'cancelled')} disabled={updating === order.id}
                          style={{ background: '#fdf0f0', color: '#e05050', border: 'none', borderRadius: 20, padding: '6px 14px', fontSize: 12, cursor: 'pointer', fontFamily: 'Georgia, serif', opacity: updating === order.id ? 0.4 : 1 }}>
                          ยกเลิก
                        </button>
                      )}
                      <button onClick={() => handleDelete(order.id)} disabled={updating === order.id}
                        style={{ background: '#1a0a0a', color: '#e05050', border: 'none', borderRadius: 20, padding: '6px 14px', fontSize: 12, cursor: 'pointer', fontFamily: 'Georgia, serif', opacity: updating === order.id ? 0.4 : 1 }}>
                        🗑 ลบ
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 24 }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              style={{ background: page === 1 ? '#f0ebe3' : '#1a1209', color: page === 1 ? '#c9b89a' : '#f5e6c8', border: 'none', borderRadius: 20, padding: '8px 18px', fontSize: 13, cursor: page === 1 ? 'default' : 'pointer', fontFamily: 'Georgia, serif' }}>
              ← ก่อนหน้า
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
              .reduce((acc, p, i, arr) => {
                if (i > 0 && p - arr[i - 1] > 1) acc.push('...');
                acc.push(p);
                return acc;
              }, [])
              .map((p, i) => p === '...' ? (
                <span key={i} style={{ color: '#8a7560', padding: '0 4px' }}>...</span>
              ) : (
                <button key={p} onClick={() => setPage(p)}
                  style={{ background: page === p ? '#1a1209' : '#f0ebe3', color: page === p ? '#f5e6c8' : '#3d2b0f', border: 'none', borderRadius: 20, padding: '8px 14px', fontSize: 13, cursor: 'pointer', fontFamily: 'Georgia, serif', minWidth: 36 }}>
                  {p}
                </button>
              ))}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              style={{ background: page === totalPages ? '#f0ebe3' : '#1a1209', color: page === totalPages ? '#c9b89a' : '#f5e6c8', border: 'none', borderRadius: 20, padding: '8px 18px', fontSize: 13, cursor: page === totalPages ? 'default' : 'pointer', fontFamily: 'Georgia, serif' }}>
              ถัดไป →
            </button>
          </div>
        )}
      </div>

      {/* Modal */}
      {selectedOrder && (
        <div onClick={() => setSelectedOrder(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(26,18,9,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: 24 }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: '#fff', borderRadius: 20, width: '100%', maxWidth: 500, boxShadow: '0 20px 60px rgba(61,43,15,0.2)', maxHeight: '90vh', overflowY: 'auto' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 28px', borderBottom: '1px solid #f0e8dc' }}>
              <h2 style={{ color: '#1a1209', fontSize: 18, fontWeight: 'bold' }}>ออเดอร์ #{selectedOrder.id}</h2>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                {!modalLoading && (
                  <button onClick={() => setEditMode(!editMode)}
                    style={{ background: editMode ? '#fdf0f0' : '#f0ebe3', color: editMode ? '#e05050' : '#3d2b0f', border: 'none', borderRadius: 16, padding: '5px 14px', fontSize: 12, cursor: 'pointer', fontFamily: 'Georgia, serif' }}>
                    {editMode ? 'ยกเลิก' : '✏️ แก้ไข'}
                  </button>
                )}
                <button onClick={() => setSelectedOrder(null)}
                  style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#8a7560' }}>✕</button>
              </div>
            </div>

            {modalLoading ? (
              <div style={{ padding: '48px', textAlign: 'center', color: '#8a7560', fontSize: 14 }}>กำลังโหลด...</div>
            ) : (
              <div style={{ padding: 28 }}>
                <p style={{ color: '#8a7560', fontSize: 11, marginBottom: 10, letterSpacing: 1 }}>ข้อมูลลูกค้า</p>
                {[
                  { label: 'ชื่อ', value: selectedOrder.user_name },
                  { label: 'อีเมล', value: selectedOrder.user_email },
                ].map((row, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 14 }}>
                    <span style={{ color: '#8a7560' }}>{row.label}</span>
                    <span style={{ color: '#1a1209' }}>{row.value}</span>
                  </div>
                ))}

                <hr style={{ border: 'none', borderTop: '1px solid #f0e8dc', margin: '16px 0' }} />
                <p style={{ color: '#8a7560', fontSize: 11, marginBottom: 10, letterSpacing: 1 }}>ข้อมูลจัดส่ง & สถานะ</p>

                {editMode ? (
                  <div style={{ display: 'grid', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: '#8a7560', marginBottom: 4 }}>ชื่อผู้รับ</label>
                      <input value={editForm.shipping_name} onChange={e => setEditForm(f => ({ ...f, shipping_name: e.target.value }))} style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: '#8a7560', marginBottom: 4 }}>เบอร์โทร</label>
                      <input value={editForm.shipping_phone} onChange={e => setEditForm(f => ({ ...f, shipping_phone: e.target.value }))} style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: '#8a7560', marginBottom: 4 }}>ที่อยู่จัดส่ง</label>
                      <textarea value={editForm.shipping_address} onChange={e => setEditForm(f => ({ ...f, shipping_address: e.target.value }))}
                        rows={3} style={{ ...inputStyle, resize: 'none' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: '#8a7560', marginBottom: 4 }}>สถานะ</label>
                      <select value={editForm.status} onChange={e => setEditForm(f => ({ ...f, status: e.target.value }))} style={inputStyle}>
                        <option value="pending">รอดำเนินการ</option>
                        <option value="paid">ชำระแล้ว</option>
                        <option value="shipped">จัดส่งแล้ว</option>
                        <option value="completed">สำเร็จ</option>
                        <option value="cancelled">ยกเลิก</option>
                      </select>
                    </div>
                    <button onClick={saveEdit} disabled={saving}
                      style={{ background: saving ? '#c9b89a' : '#1a1209', color: '#f5e6c8', border: 'none', borderRadius: 20, padding: '10px 0', fontSize: 14, cursor: saving ? 'not-allowed' : 'pointer', fontFamily: 'Georgia, serif', fontWeight: 'bold' }}>
                      {saving ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}
                    </button>
                  </div>
                ) : (
                  <div style={{ fontSize: 14, lineHeight: 2 }}>
                    {[
                      { label: 'ชื่อผู้รับ', value: selectedOrder.shipping_name },
                      { label: 'เบอร์โทร', value: selectedOrder.shipping_phone },
                      { label: 'ที่อยู่', value: selectedOrder.shipping_address },
                    ].map((row, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span style={{ color: '#8a7560' }}>{row.label}</span>
                        <span style={{ color: row.value ? '#1a1209' : '#c9b89a', textAlign: 'right', maxWidth: 260 }}>{row.value || 'ยังไม่ระบุ'}</span>
                      </div>
                    ))}
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ color: '#8a7560' }}>สถานะ</span>
                      <span style={{ background: `${statusColor[selectedOrder.status]}18`, color: statusColor[selectedOrder.status], fontSize: 12, padding: '4px 12px', borderRadius: 20, fontWeight: 'bold' }}>
                        {statusLabel[selectedOrder.status]}
                      </span>
                    </div>
                  </div>
                )}

                <hr style={{ border: 'none', borderTop: '1px solid #f0e8dc', margin: '16px 0' }} />
                <p style={{ color: '#8a7560', fontSize: 11, marginBottom: 12, letterSpacing: 1 }}>รายการสินค้า</p>
                {selectedOrder.items?.map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 10 }}>
                    <span style={{ color: '#3d2b0f' }}>{item.title} <span style={{ color: '#8a7560' }}>x{item.quantity}</span></span>
                    <span style={{ color: '#1a1209' }}>฿{Number(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}

                <hr style={{ border: 'none', borderTop: '1px solid #f0e8dc', margin: '16px 0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 'bold', color: '#1a1209' }}>
                  <span>ยอดรวม</span>
                  <span>฿{Number(selectedOrder.total).toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}