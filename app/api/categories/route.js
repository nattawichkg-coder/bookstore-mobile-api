import { NextResponse } from 'next/server';
import pool from '@/utils/db';

export async function GET() {
  try {
    const [categories] = await pool.query('SELECT * FROM categories ORDER BY name');
    return NextResponse.json(categories);
  } catch (error) {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}