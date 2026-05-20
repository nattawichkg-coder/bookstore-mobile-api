import { NextResponse } from 'next/server';
import pool from '@/utils/db';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const [orders] = await pool.query(
      `SELECT o.*, 
        u.name as user_name, u.email as user_email,
        u.phone as user_phone, u.address as user_address,
        COALESCE(o.shipping_name, u.name) as shipping_name,
        COALESCE(o.shipping_phone, u.phone) as shipping_phone,
        COALESCE(o.shipping_address, u.address) as shipping_address
       FROM orders o LEFT JOIN users u ON o.user_id = u.id WHERE o.id = ?`, [id]
    );
    if (orders.length === 0) return NextResponse.json({ error: 'ไม่พบออเดอร์' }, { status: 404 });
    const [items] = await pool.query(
      `SELECT oi.*, b.title, b.author FROM order_items oi LEFT JOIN books b ON oi.book_id = b.id WHERE oi.order_id = ?`, [id]
    );
    return NextResponse.json({ ...orders[0], items });
  } catch (error) {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const { status } = await request.json();
    const validStatuses = ['pending', 'paid', 'shipped', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) return NextResponse.json({ error: 'สถานะไม่ถูกต้อง' }, { status: 400 });
    await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
    return NextResponse.json({ message: 'อัปเดตสถานะสำเร็จ' });
  } catch (error) {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const { shipping_name, shipping_phone, shipping_address, status } = await request.json();
    await pool.query(
      'UPDATE orders SET shipping_name=?, shipping_phone=?, shipping_address=?, status=? WHERE id=?',
      [shipping_name || null, shipping_phone || null, shipping_address || null, status, id]
    );
    return NextResponse.json({ message: 'อัปเดตข้อมูลสำเร็จ' });
  } catch (error) {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    await pool.query('DELETE FROM order_items WHERE order_id = ?', [id]);
    await pool.query('DELETE FROM orders WHERE id = ?', [id]);
    return NextResponse.json({ message: 'ลบออเดอร์สำเร็จ' });
  } catch (error) {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}