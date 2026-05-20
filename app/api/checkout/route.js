import { NextResponse } from 'next/server';
import pool from '@/utils/db';

export async function POST(request) {
  try {
    const { user_id, payment_method = 'cod', items: bodyItems } = await request.json();
    if (!user_id) return NextResponse.json({ error: 'ไม่พบ user_id' }, { status: 400 });

    // ดึงข้อมูล user มาใช้เป็น shipping info
    const [[user]] = await pool.query(
      'SELECT name, email, phone, address FROM users WHERE id = ?',
      [user_id]
    );
    if (!user) return NextResponse.json({ error: 'ไม่พบผู้ใช้' }, { status: 404 });

    let items;

    if (bodyItems && bodyItems.length > 0) {
      const placeholders = bodyItems.map(() => '?').join(',');
      const bookIds = bodyItems.map(i => i.book_id || i.id);
      const [books] = await pool.query(
        `SELECT id as book_id, price, stock FROM books WHERE id IN (${placeholders})`,
        bookIds
      );

      items = bodyItems.map(item => {
        const book = books.find(b => b.book_id === (item.book_id || item.id));
        return {
          book_id: item.book_id || item.id,
          quantity: item.quantity,
          price: book?.price ?? item.price,
          stock: book?.stock ?? 999,
        };
      });
    } else {
      const [rows] = await pool.query(`
        SELECT c.quantity, b.id as book_id, b.price, b.stock
        FROM cart c JOIN books b ON c.book_id = b.id
        WHERE c.user_id = ?
      `, [user_id]);
      items = rows;
    }

    if (items.length === 0) return NextResponse.json({ error: 'ตะกร้าว่างเปล่า' }, { status: 400 });

    for (const item of items) {
      if (item.stock < item.quantity) {
        return NextResponse.json({ error: 'สินค้าบางรายการมีจำนวนไม่เพียงพอ' }, { status: 400 });
      }
    }

    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const [orderResult] = await pool.query(
      `INSERT INTO orders 
        (user_id, total, status, shipping_name, shipping_phone, shipping_address) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        user_id,
        total,
        'pending',
        user.name,
        user.phone ?? '-',
        user.address ?? '-',
      ]
    );
    const order_id = orderResult.insertId;

    for (const item of items) {
      await pool.query(
        'INSERT INTO order_items (order_id, book_id, quantity, price) VALUES (?, ?, ?, ?)',
        [order_id, item.book_id, item.quantity, item.price]
      );
      await pool.query(
        'UPDATE books SET stock = stock - ? WHERE id = ?',
        [item.quantity, item.book_id]
      );
    }

    await pool.query('DELETE FROM cart WHERE user_id = ?', [user_id]);

    return NextResponse.json({ message: 'สั่งซื้อสำเร็จ', order_id }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}