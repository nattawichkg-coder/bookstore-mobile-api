import { NextResponse } from 'next/server';
import pool from '@/utils/db';

export async function GET() {
  try {
    const [books] = await pool.query(`
      SELECT b.*, c.name as category_name 
      FROM books b 
      LEFT JOIN categories c ON b.category_id = c.id
      ORDER BY b.created_at DESC
    `);
    return NextResponse.json(books);
  } catch (error) {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { title, author, description, price, stock, category_id, cover_image } = await request.json();

    if (!title || !author || !price) {
      return NextResponse.json(
        { error: 'กรุณากรอกข้อมูลให้ครบ' },
        { status: 400 }
      );
    }

    const [result] = await pool.query(
  'INSERT INTO books (title, author, description, price, stock, category_id, cover_image) VALUES (?, ?, ?, ?, ?, ?, ?)',
  [title, author, description || '', price, stock || 0, category_id || null, cover_image || null]
);

    return NextResponse.json(
      { message: 'เพิ่มหนังสือสำเร็จ', id: result.insertId },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}