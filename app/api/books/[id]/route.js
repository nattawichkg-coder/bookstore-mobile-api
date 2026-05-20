import { NextResponse } from 'next/server';
import pool from '@/utils/db';

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const { title, author, description, price, stock, category_id, cover_image } = await request.json();
    if (!title || !author || !price) return NextResponse.json({ error: 'กรุณากรอกข้อมูลให้ครบ' }, { status: 400 });
    await pool.query(
      'UPDATE books SET title=?, author=?, description=?, price=?, stock=?, category_id=?, cover_image=? WHERE id=?',
      [title, author, description || '', price, stock || 0, category_id || null, cover_image || null, id]);
    return NextResponse.json({ message: 'แก้ไขหนังสือสำเร็จ' });
  } catch (error) {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    await pool.query('DELETE FROM books WHERE id = ?', [id]);
    return NextResponse.json({ message: 'ลบหนังสือสำเร็จ' });
  } catch (error) {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}