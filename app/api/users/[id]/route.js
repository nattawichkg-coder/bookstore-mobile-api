import { NextResponse } from 'next/server';
import pool from '@/utils/db';
import bcrypt from 'bcryptjs';

export async function GET(request, { params }) {
  try {
    const { id } = await params;  // ← เพิ่ม await
    const [users] = await pool.query(
      'SELECT id, name, email, phone, address, avatar, role FROM users WHERE id = ?', [id]
    );
    if (users.length === 0) return NextResponse.json({ error: 'ไม่พบผู้ใช้' }, { status: 404 });
    return NextResponse.json(users[0]);
  } catch (error) {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;  // ← เพิ่ม await
    const { name, email, phone, address, password, avatar } = await request.json();

    if (password && password.length >= 6) {
      const hashed = await bcrypt.hash(password, 10);
      await pool.query(
        'UPDATE users SET name=?, email=?, phone=?, address=?, avatar=?, password=? WHERE id=?',
        [name, email, phone || null, address || null, avatar || null, hashed, id]
      );
    } else {
      await pool.query(
        'UPDATE users SET name=?, email=?, phone=?, address=?, avatar=? WHERE id=?',
        [name, email, phone || null, address || null, avatar || null, id]
      );
    }

    const [updated] = await pool.query(
      'SELECT id, name, email, phone, address, avatar, role FROM users WHERE id=?', [id]
    );
    return NextResponse.json({ message: 'อัปเดตสำเร็จ', user: updated[0] });
  } catch (error) {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}