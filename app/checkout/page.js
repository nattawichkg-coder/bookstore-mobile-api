'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const PROMPTPAY_NUMBER = '0845558348';

function generatePromptPayQR(phone, amount) {
  const cleaned = phone.replace(/-/g, '');
  const safeAmount = Number(amount).toFixed(2);
  return `https://promptpay.io/${cleaned}/${safeAmount}.png`;
}

export default function CheckoutPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [method, setMethod] = useState(null);
  const [placing, setPlacing] = useState(false);
  const [done, setDone] = useState(false);
  const [orderId, setOrderId] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) { router.push('/login'); return; }
    const u = JSON.parse(stored);
    setUser(u);
    fetchCart(u.id);
  }, []);

  const fetchCart = async (user_id) => {
    const res = await fetch(`/api/cart?user_id=${user_id}`);
    const data = await res.json();
    setItems(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  const total = items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);

  const placeOrder = async () => {
    if (!method) {
      alert('กรุณาเลือกวิธีชำระเงิน');
      return;
    }

    if (total <= 0) {
      alert('ยอดรวมไม่ถูกต้อง');
      return;
    }

    if (method === 'promptpay') {
      const confirmPay = confirm('โอนเงินเรียบร้อยแล้วใช่ไหม?');
      if (!confirmPay) return;
    }

    setPlacing(true);

    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user.id, payment_method: method }),
    });

    const data = await res.json();

    if (res.ok) {
      setOrderId(data.order_id);
      setDone(true);
    } else {
      alert(data.error || 'เกิดข้อผิดพลาด');
    }

    setPlacing(false);
  };

  if (loading) return <div style={{ fontFamily: 'Georgia, serif', padding: 60, textAlign: 'center', color: '#8a7560' }}>กำลังโหลด...</div>;

  return (
    <main style={{ fontFamily: 'Georgia, serif', background: '#faf8f3', minHeight: '100vh' }}>
      <nav style={{ background: '#1a1209', padding: '0 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <Link href="/" style={{ color: '#f5e6c8', fontSize: 22, fontWeight: 'bold', textDecoration: 'none' }}>📚 The Inkwell</Link>
        <Link href="/cart" style={{ color: '#c9b89a', fontSize: 14, textDecoration: 'none' }}>← กลับตะกร้า</Link>
      </nav>

      <div style={{ maxWidth: 680, margin: '0 auto', padding: '48px 24px' }}>
        {done ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
            <h2 style={{ color: '#1a1209', fontSize: 24, marginBottom: 8 }}>สั่งซื้อสำเร็จ!</h2>
            <p style={{ color: '#8a7560', marginBottom: 8 }}>ออเดอร์ #{orderId}</p>
            <p style={{ color: '#8a7560', fontSize: 14, marginBottom: 32 }}>
              {method === 'cod' ? 'ชำระเงินเมื่อรับสินค้า' : 'รอการยืนยันการชำระเงิน'}
            </p>
            <Link href="/orders" style={{ background: '#e8834a', color: '#fff', padding: '12px 32px', borderRadius: 30, textDecoration: 'none', fontSize: 15, fontWeight: 'bold' }}>
              ดูคำสั่งซื้อ
            </Link>
          </div>
        ) : (
          <>
            <h1 style={{ color: '#1a1209', fontSize: 24, marginBottom: 28 }}>ชำระเงิน</h1>

            {/* สรุปออเดอร์ */}
            <div style={{ background: '#fff', borderRadius: 16, padding: 24, marginBottom: 24, boxShadow: '0 2px 12px rgba(61,43,15,0.06)' }}>
              <h3 style={{ color: '#1a1209', fontSize: 15, marginBottom: 16 }}>รายการสินค้า</h3>
              {items.map(item => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 14 }}>
                  <span style={{ color: '#3d2b0f' }}>{item.title} <span style={{ color: '#8a7560' }}>x{item.quantity}</span></span>
                  <span style={{ color: '#1a1209', fontWeight: 'bold' }}>฿{(Number(item.price) * item.quantity).toLocaleString()}</span>
                </div>
              ))}
              <div style={{ borderTop: '1px solid #e0d5c5', marginTop: 16, paddingTop: 16, display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 'bold', color: '#1a1209' }}>
                <span>ยอดรวม</span>
                <span>฿{total.toLocaleString()}</span>
              </div>
            </div>

            {/* เลือกวิธีชำระเงิน */}
            <h3 style={{ color: '#1a1209', fontSize: 16, marginBottom: 16 }}>เลือกวิธีชำระเงิน</h3>
            <div style={{ display: 'grid', gap: 12, marginBottom: 28 }}>

              {/* PromptPay */}
              <div onClick={() => setMethod('promptpay')}
                style={{ background: '#fff', border: `2px solid ${method === 'promptpay' ? '#e8834a' : '#e0d5c5'}`, borderRadius: 16, padding: 20, cursor: 'pointer' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 28 }}>📱</span>
                  <div>
                    <p style={{ color: '#1a1209', fontWeight: 'bold', fontSize: 15, margin: 0 }}>สแกน QR PromptPay</p>
                    <p style={{ color: '#8a7560', fontSize: 13, margin: '4px 0 0' }}>โอนเงินผ่าน PromptPay ทันที</p>
                  </div>
                  {method === 'promptpay' && <span style={{ marginLeft: 'auto', color: '#e8834a', fontSize: 20 }}>✓</span>}
                </div>

                {method === 'promptpay' && (
                  <div style={{ marginTop: 20, textAlign: 'center' }}>
                    <p style={{ color: '#8a7560', fontSize: 13, marginBottom: 12 }}>
                      สแกน QR เพื่อชำระเงิน ฿{total.toLocaleString()}
                    </p>
                    <img
                      src={generatePromptPayQR(PROMPTPAY_NUMBER, total)}
                      alt="PromptPay QR"
                      style={{ width: 200, height: 200, borderRadius: 12, border: '1px solid #e0d5c5' }}
                      onError={e => { e.target.style.display = 'none'; }}
                    />
                    <p style={{ color: '#1a1209', fontSize: 14, marginTop: 12, fontWeight: 'bold' }}>
                      พร้อมเพย์: {PROMPTPAY_NUMBER}
                    </p>
                    <p style={{ color: '#8a7560', fontSize: 12, marginTop: 4 }}>
                      หลังโอนกด "ยืนยันการชำระเงิน" ด้านล่าง
                    </p>
                  </div>
                )}
              </div>

              {/* COD */}
              <div onClick={() => setMethod('cod')}
                style={{ background: '#fff', border: `2px solid ${method === 'cod' ? '#e8834a' : '#e0d5c5'}`, borderRadius: 16, padding: 20, cursor: 'pointer' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 28 }}>🚚</span>
                  <div>
                    <p style={{ color: '#1a1209', fontWeight: 'bold', fontSize: 15, margin: 0 }}>เก็บเงินปลายทาง</p>
                    <p style={{ color: '#8a7560', fontSize: 13, margin: '4px 0 0' }}>ชำระเงินเมื่อรับสินค้า</p>
                  </div>
                  {method === 'cod' && <span style={{ marginLeft: 'auto', color: '#e8834a', fontSize: 20 }}>✓</span>}
                </div>
              </div>
            </div>

            <button
              onClick={placeOrder}
              disabled={!method || placing}
              style={{
                width: '100%',
                background: !method || placing ? '#c9b89a' : '#e8834a',
                color: '#fff',
                border: 'none',
                borderRadius: 30,
                padding: '15px 0',
                fontSize: 16,
                fontWeight: 'bold',
                cursor: !method || placing ? 'not-allowed' : 'pointer'
              }}>
              {placing
                ? 'กำลังดำเนินการ...'
                : method === 'promptpay'
                ? 'ยืนยันการชำระเงิน'
                : method === 'cod'
                ? 'สั่งซื้อ (เก็บปลายทาง)'
                : 'เลือกวิธีชำระเงิน'}
            </button>
          </>
        )}
      </div>
    </main>
  );
}