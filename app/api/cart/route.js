import { NextResponse } from 'next/server';
import pool from '@/utils/db';

// GET /api/cart?user_id=x
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const user_id = searchParams.get('user_id');
    if (!user_id) return NextResponse.json({ error: 'ไม่พบ user_id' }, { status: 400 });

    const [items] = await pool.query(`
      SELECT c.id, c.quantity, b.id as book_id, b.title, b.author, b.price, b.stock
      FROM cart c
      JOIN books b ON c.book_id = b.id
      WHERE c.user_id = ?
    `, [user_id]);

    return NextResponse.json(items);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

// POST /api/cart
export async function POST(request) {
  try {
    const { user_id, book_id, quantity = 1 } = await request.json();
    if (!user_id || !book_id) return NextResponse.json({ error: 'ข้อมูลไม่ครบ' }, { status: 400 });

    // ถ้ามีหนังสือเล่มนี้อยู่แล้ว เพิ่ม quantity
    const [existing] = await pool.query(
      'SELECT id, quantity FROM cart WHERE user_id = ? AND book_id = ?',
      [user_id, book_id]
    );

    if (existing.length > 0) {
      await pool.query(
        'UPDATE cart SET quantity = quantity + ? WHERE id = ?',
        [quantity, existing[0].id]
      );
    } else {
      await pool.query(
        'INSERT INTO cart (user_id, book_id, quantity) VALUES (?, ?, ?)',
        [user_id, book_id, quantity]
      );
    }

    return NextResponse.json({ message: 'เพิ่มลงตะกร้าสำเร็จ' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

// DELETE /api/cart?item_id=x
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const item_id = searchParams.get('item_id');
    if (!item_id) return NextResponse.json({ error: 'ไม่พบ item_id' }, { status: 400 });
    await pool.query('DELETE FROM cart WHERE id = ?', [item_id]);
    return NextResponse.json({ message: 'ลบออกจากตะกร้าสำเร็จ' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

// PATCH /api/cart — อัปเดต quantity
export async function PATCH(request) {
  try {
    const { item_id, quantity } = await request.json();
    if (!item_id || quantity < 1) return NextResponse.json({ error: 'ข้อมูลไม่ถูกต้อง' }, { status: 400 });
    await pool.query('UPDATE cart SET quantity = ? WHERE id = ?', [quantity, item_id]);
    return NextResponse.json({ message: 'อัปเดตสำเร็จ' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}