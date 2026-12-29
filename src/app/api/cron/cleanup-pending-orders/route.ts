/**
 * Cleanup Pending Orders Cron Job
 *
 * Cleans up abandoned orders that:
 * - Have paymentStatus = 'pending'
 * - Have status = 'pending_payment'
 * - Were created more than 30 minutes ago (payment expiry is 20 minutes)
 *
 * Invocation:
 * - Vercel Cron: GET /api/cron/cleanup-pending-orders with Authorization: Bearer $CRON_SECRET
 * - Manual trigger: POST /api/cron/cleanup-pending-orders with Authorization: Bearer $CRON_SECRET
 * - Preview only: GET ?preview=true (with Bearer) or GET ?token=$CRON_SECRET
 */

import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { orders } from '@/lib/db/schema';
import { and, asc, eq, lt } from 'drizzle-orm';

export const dynamic = 'force-dynamic';
export const maxDuration = 60; // Allow up to 60 seconds for execution

const ABANDONED_WINDOW_MS = 30 * 60 * 1000;

function getCronSecret(): string | null {
  const secret = process.env.CRON_SECRET?.trim();
  return secret ? secret : null;
}

function isValidSecret(provided: string | null | undefined, expected: string): boolean {
  if (!provided) return false;
  const providedDigest = crypto.createHash('sha256').update(provided).digest();
  const expectedDigest = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(providedDigest, expectedDigest);
}

function extractBearerToken(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  if (!authHeader) return null;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

async function findAbandonedPendingOrders() {
  const cutoff = new Date(Date.now() - ABANDONED_WINDOW_MS);
  return db
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      merchantOrderId: orders.merchantOrderId,
      createdAt: orders.createdAt,
      totalPrice: orders.totalPrice,
      status: orders.status,
      paymentStatus: orders.paymentStatus,
    })
    .from(orders)
    .where(
      and(
        eq(orders.paymentStatus, 'pending'),
        eq(orders.status, 'pending_payment'),
        lt(orders.createdAt, cutoff)
      )
    )
    .orderBy(asc(orders.createdAt));
}

async function executeCleanupPendingOrders() {
  const pendingOrders = await findAbandonedPendingOrders();
  console.log(`Found ${pendingOrders.length} abandoned orders to clean up`);

  const cleanedOrders: typeof pendingOrders = [];

  for (const order of pendingOrders) {
    try {
      const updated = await db
        .update(orders)
        .set({
          status: 'cancelled',
          paymentStatus: 'failed',
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(orders.id, order.id),
            eq(orders.paymentStatus, 'pending'),
            eq(orders.status, 'pending_payment')
          )
        )
        .returning({ id: orders.id });

      if (updated.length > 0) {
        cleanedOrders.push(order);
        console.log(`Cleaned up abandoned order: ${order.id} (merchantOrderId: ${order.merchantOrderId})`);
      }
    } catch (error) {
      console.error(`Failed to cleanup order ${order.id}:`, error);
    }
  }

  return NextResponse.json({
    success: true,
    message: `Cleaned up ${cleanedOrders.length} abandoned orders`,
    cleanedOrders: cleanedOrders.length,
    details: cleanedOrders.map((o) => ({
      orderId: o.id,
      orderNumber: o.orderNumber,
      createdAt: o.createdAt,
      amount: o.totalPrice,
    })),
  });
}

async function previewAbandonedPendingOrders() {
  const pendingOrders = await findAbandonedPendingOrders();

  return NextResponse.json({
    success: true,
    message: 'Preview of orders that would be cleaned up (not executed)',
    count: pendingOrders.length,
    orders: pendingOrders.map((o) => ({
      orderId: o.id,
      orderNumber: o.orderNumber,
      merchantOrderId: o.merchantOrderId,
      createdAt: o.createdAt,
      amount: o.totalPrice,
      status: o.status,
      paymentStatus: o.paymentStatus,
    })),
  });
}

export async function POST(request: NextRequest) {
  try {
    const cronSecret = getCronSecret();
    if (!cronSecret) {
      return NextResponse.json(
        { error: 'CRON_SECRET environment variable is not configured' },
        { status: 500 }
      );
    }

    const bearerToken = extractBearerToken(request);
    if (!isValidSecret(bearerToken, cronSecret)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    return await executeCleanupPendingOrders();
  } catch (error: any) {
    console.error('Cleanup cron job error:', error);
    return NextResponse.json(
      { error: 'Cleanup failed', details: error.message },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const cronSecret = getCronSecret();
    if (!cronSecret) {
      return NextResponse.json(
        { error: 'CRON_SECRET environment variable is not configured' },
        { status: 500 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const bearerToken = extractBearerToken(request);
    const queryToken = searchParams.get('token');

    if (isValidSecret(bearerToken, cronSecret)) {
      if (searchParams.get('preview') === 'true') {
        return await previewAbandonedPendingOrders();
      }
      return await executeCleanupPendingOrders();
    }

    if (isValidSecret(queryToken, cronSecret)) {
      return await previewAbandonedPendingOrders();
    }

    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  } catch (error: any) {
    console.error('Cleanup cron job error:', error);
    return NextResponse.json(
      { error: 'Cleanup failed', details: error.message },
      { status: 500 }
    );
  }
}
