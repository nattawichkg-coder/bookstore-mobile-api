import { NextResponse } from 'next/server';
import pool from '@/utils/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const user_id = searchParams.get('user_id');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = 10;
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [];

    if (user_id) {
      conditions.push('o.user_id = ?');
      params.push(user_id);
    }
    if (search) {
      conditions.push('(u.name LIKE ? OR o.id LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }
    if (status) {
      conditions.push('o.status = ?');
      params.push(status);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countQuery = `
      SELECT COUNT(*) as total FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      ${where}
    `;
    const [[{ total }]] = await pool.query(countQuery, params);

    const query = `
      SELECT o.*, u.name as user_name FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      ${where}
      ORDER BY o.created_at DESC
      LIMIT ? OFFSET ?
    `;
    const [orders] = await pool.query(query, [...params, limit, offset]);

    return NextResponse.json({
      orders,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}