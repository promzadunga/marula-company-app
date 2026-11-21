import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { generateQuoteNumber } from '@/lib/utils';
import { sendQuoteConfirmation, sendQuoteAdminNotification, QuoteEmailData } from '@/lib/email';

// POST - Create a quote request
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const body = await request.json();

    const {
      productId,
      productName,
      customerName,
      customerEmail,
      customerPhone,
      company,
      requirements,
      quantity,
      deliveryLocation,
      notes,
    } = body;

    // Validate required fields
    if (!productName || !customerName || !customerEmail || !customerPhone || !requirements) {
      return NextResponse.json(
        { error: 'Product name, customer name, email, phone, and requirements are required' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(customerEmail)) {
      return NextResponse.json(
        { error: 'Please provide a valid email address' },
        { status: 400 }
      );
    }

    // Validate quantity
    const qty = parseInt(quantity) || 1;
    if (qty < 1) {
      return NextResponse.json(
        { error: 'Quantity must be at least 1' },
        { status: 400 }
      );
    }

    // If productId is provided, verify the product exists
    if (productId) {
      const product = await prisma.product.findUnique({
        where: { id: productId },
        select: { id: true },
      });

      if (!product) {
        return NextResponse.json(
          { error: 'Product not found' },
          { status: 404 }
        );
      }
    }

    // Get userId if logged in
    let validUserId: string | null = null;
    if (session?.user) {
      const sessionUserId = (session.user as { id?: string }).id;
      if (sessionUserId) {
        const existingUser = await prisma.user.findUnique({
          where: { id: sessionUserId },
          select: { id: true },
        });
        if (existingUser) {
          validUserId = existingUser.id;
        }
      }
    }

    // Create the quote
    const quoteNumber = generateQuoteNumber();
    const quote = await prisma.quote.create({
      data: {
        quoteNumber,
        productId: productId || null,
        productName,
        userId: validUserId,
        customerName,
        customerEmail,
        customerPhone,
        company: company || null,
        requirements,
        quantity: qty,
        deliveryLocation: deliveryLocation || null,
        notes: notes || null,
        status: 'PENDING',
      },
    });

    // Fire-and-forget: send confirmation emails
    const emailData: QuoteEmailData = {
      quoteNumber: quote.quoteNumber,
      customerName,
      customerEmail,
      customerPhone,
      company: company || undefined,
      productName,
      requirements,
      quantity: qty,
      deliveryLocation: deliveryLocation || undefined,
    };

    await Promise.allSettled([
      sendQuoteConfirmation(emailData),
      sendQuoteAdminNotification(emailData),
    ]);

    return NextResponse.json({
      success: true,
      message: 'Quote request submitted successfully',
      data: {
        quoteNumber: quote.quoteNumber,
        productName,
        status: 'PENDING',
      },
    });
  } catch (error) {
    console.error('Error creating quote request:', error);
    const message = error instanceof Error ? error.message : 'Failed to create quote request';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
