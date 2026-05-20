import { NextResponse } from 'next/server';
import pool from '@/utils/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'daily';
    const value = searchParams.get('value') || '';

    let salesQuery, salesParams, topBooksQuery, topBooksParams;

    if (type === 'daily') {
      const date = value || new Date().toISOString().slice(0, 10);

      salesQuery = `
        SELECT DATE_FORMAT(created_at, '%H:%i') as label,
          COUNT(CASE WHEN status != 'cancelled' THEN 1 END) as orders,
          SUM(CASE WHEN status != 'cancelled' THEN total ELSE 0 END) as revenue
        FROM orders WHERE DATE(created_at) = ?
        GROUP BY DATE_FORMAT(created_at, '%H:%i') ORDER BY label`;
      salesParams = [date];

      topBooksQuery = `
        SELECT b.title, b.author, SUM(oi.quantity) as sold, SUM(oi.quantity * oi.price) as revenue
        FROM order_items oi JOIN books b ON oi.book_id = b.id JOIN orders o ON oi.order_id = o.id
        WHERE o.status != 'cancelled' AND DATE(o.created_at) = ?
        GROUP BY b.id ORDER BY sold DESC LIMIT 5`;
      topBooksParams = [date];

    } else if (type === 'monthly') {
      const month = value || new Date().toISOString().slice(0, 7);

      salesQuery = `
        SELECT DATE_FORMAT(created_at, '%Y-%m-%d') as label,
          COUNT(CASE WHEN status != 'cancelled' THEN 1 END) as orders,
          SUM(CASE WHEN status != 'cancelled' THEN total ELSE 0 END) as revenue
        FROM orders WHERE DATE_FORMAT(created_at, '%Y-%m') = ?
        GROUP BY DATE(created_at) ORDER BY label`;
      salesParams = [month];

      topBooksQuery = `
        SELECT b.title, b.author, SUM(oi.quantity) as sold, SUM(oi.quantity * oi.price) as revenue
        FROM order_items oi JOIN books b ON oi.book_id = b.id JOIN orders o ON oi.order_id = o.id
        WHERE o.status != 'cancelled' AND DATE_FORMAT(o.created_at, '%Y-%m') = ?
        GROUP BY b.id ORDER BY sold DESC LIMIT 5`;
      topBooksParams = [month];

    } else {
      const year = value || String(new Date().getFullYear());

      salesQuery = `
        SELECT DATE_FORMAT(created_at, '%Y-%m') as label,
          COUNT(CASE WHEN status != 'cancelled' THEN 1 END) as orders,
          SUM(CASE WHEN status != 'cancelled' THEN total ELSE 0 END) as revenue
        FROM orders WHERE YEAR(created_at) = ?
        GROUP BY DATE_FORMAT(created_at, '%Y-%m') ORDER BY label`;
      salesParams = [year];

      topBooksQuery = `
        SELECT b.title, b.author, SUM(oi.quantity) as sold, SUM(oi.quantity * oi.price) as revenue
        FROM order_items oi JOIN books b ON oi.book_id = b.id JOIN orders o ON oi.order_id = o.id
        WHERE o.status != 'cancelled' AND YEAR(o.created_at) = ?
        GROUP BY b.id ORDER BY sold DESC LIMIT 5`;
      topBooksParams = [year];
    }

    const [sales] = await pool.query(salesQuery, salesParams);
    const [topBooks] = await pool.query(topBooksQuery, topBooksParams);
    const totalRevenue = sales.reduce((s, r) => s + Number(r.revenue), 0);
    const totalOrders = sales.reduce((s, r) => s + Number(r.orders), 0);

    return NextResponse.json({ sales, topBooks, totalRevenue, totalOrders });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}