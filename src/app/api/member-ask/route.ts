import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/auth/server';
import { getCurrentUser } from '@/lib/auth/session';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/security/rate-limiter';
import { answerWorknQuestion } from '@/lib/workn-faq';

const MemberAskSchema = z.object({
  question: z
    .string()
    .trim()
    .min(3, 'Please enter at least 3 characters for your question.')
    .max(300, 'Please keep your question under 300 characters.'),
});

/**
 * POST /api/member-ask
 *
 * Authenticated Member Assistant Q&A endpoint.
 * Strictly derives member identity from the verified server-side session
 * (never from client payloads or prompt arguments) per Auth.md §8.
 */
export async function POST(request: Request) {
  try {
    // 1. Verify authenticated session on the server
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const sessionUser = await getCurrentUser();

    if (!user && !sessionUser) {
      return NextResponse.json(
        { error: 'Authentication required. Please sign in to ask about your account.' },
        { status: 401 }
      );
    }

    const appUser =
      sessionUser ||
      (user
        ? await prisma.user.findUnique({
            where: { authUserId: user.id },
          })
        : null);

    if (!appUser) {
      return NextResponse.json({ error: 'Member profile not found.' }, { status: 404 });
    }

    if (appUser.accountStatus === 'INACTIVE') {
      return NextResponse.json(
        { error: 'This account is inactive and scheduled for deletion.' },
        { status: 403 }
      );
    }

    // 2. Per-member rate limiting
    const rateCheck = checkRateLimit(`member-ask:${appUser.id}`, {
      limit: 20,
      windowSeconds: 60,
    });
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: 'Too many questions in a short time. Please wait a moment and try again.' },
        { status: 429 }
      );
    }

    // 3. Validate input
    const body = await request.json().catch(() => null);
    const parsed = MemberAskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid question.' },
        { status: 400 }
      );
    }

    const question = parsed.data.question;
    const q = question.toLowerCase();

    // 4. Load strictly THIS member's own records + public workspace catalog
    const [activeMembership, daysAgg, hoursAgg, upcomingBookings, recentPayments, resources] =
      await Promise.all([
        prisma.membership.findFirst({
          where: { memberId: appUser.id, status: 'ACTIVE' },
          include: { plan: true },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.benefitLedger.aggregate({
          where: { memberId: appUser.id, benefitType: 'COWORKING_DAYS' },
          _sum: { amount: true },
        }),
        prisma.benefitLedger.aggregate({
          where: { memberId: appUser.id, benefitType: 'MEETING_ROOM_HOURS' },
          _sum: { amount: true },
        }),
        prisma.booking.findMany({
          where: { memberId: appUser.id, status: 'CONFIRMED' },
          include: { resource: true },
          orderBy: { startAt: 'asc' },
          take: 5,
        }),
        prisma.payment.findMany({
          where: { memberId: appUser.id },
          orderBy: { createdAt: 'desc' },
          take: 5,
        }),
        prisma.workspaceResource.findMany({
          where: { isActive: true },
          orderBy: { name: 'asc' },
        }),
      ]);

    const remainingDays = Math.max(0, Number(daysAgg._sum.amount || 0));
    const remainingHours = Math.max(0, Number(hoursAgg._sum.amount || 0));

    // 5. Intent matching against authenticated member records
    if (
      q.includes('benefit') ||
      q.includes('allowance') ||
      q.includes('remaining') ||
      q.includes('left') ||
      q.includes('balance') ||
      q.includes('coworking day') ||
      q.includes('meeting room hour') ||
      q.includes('hours') ||
      q.includes('days')
    ) {
      if (!activeMembership) {
        return NextResponse.json({
          answer: `You currently do not have an active subscription plan, so your coworking day balance is ${remainingDays} and meeting room hours balance is ${remainingHours}. You can still book spaces on a pay-as-you-go basis.`,
        });
      }
      return NextResponse.json({
        answer: `On your ${activeMembership.plan.name} plan, you have ${remainingDays} of ${activeMembership.plan.coworkingDayAllowance ?? 0} coworking days remaining and ${remainingHours} of ${Number(activeMembership.plan.meetingRoomHourAllowance ?? 0)} meeting room hours remaining this billing cycle.`,
      });
    }

    if (
      q.includes('membership') ||
      q.includes('subscription') ||
      q.includes('my plan') ||
      q.includes('expire') ||
      q.includes('expiry') ||
      q.includes('renew') ||
      q.includes('status')
    ) {
      if (!activeMembership) {
        return NextResponse.json({
          answer: `You do not have an active monthly membership right now (current mode: Pay-as-you-go). Visit the Membership & Allowances tab to view available NGN plans.`,
        });
      }
      const expiryFormatted = activeMembership.expiresAt.toLocaleDateString('en-NG', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      return NextResponse.json({
        answer: `Your membership is ${activeMembership.status} on the ${activeMembership.plan.name} plan (₦${Number(activeMembership.purchasePrice).toLocaleString()} / ${activeMembership.plan.billingPeriod}). It is valid through ${expiryFormatted}.`,
      });
    }

    if (
      q.includes('booking') ||
      q.includes('reservation') ||
      q.includes('upcoming') ||
      q.includes('schedule') ||
      q.includes('booked') ||
      q.includes('when am i')
    ) {
      if (upcomingBookings.length === 0) {
        return NextResponse.json({
          answer: `You have no upcoming confirmed bookings right now. You can reserve a desk, boardroom, or phone booth using the Reserve a Workspace form above.`,
        });
      }
      const next = upcomingBookings[0];
      const nextTime = next.startAt.toLocaleString('en-NG', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
      return NextResponse.json({
        answer: `You have ${upcomingBookings.length} confirmed upcoming booking${upcomingBookings.length > 1 ? 's' : ''}. Your next reservation is ${next.resource.name} on ${nextTime} (${Number(next.totalCharge) > 0 ? `₦${Number(next.totalCharge).toLocaleString()}` : 'Covered by membership'}).`,
      });
    }

    if (
      q.includes('payment') ||
      q.includes('receipt') ||
      q.includes('invoice') ||
      q.includes('paid') ||
      q.includes('transaction') ||
      q.includes('reference')
    ) {
      if (recentPayments.length === 0) {
        return NextResponse.json({
          answer: `There are no payment receipts recorded on your account yet. Once you complete a plan or booking payment, your verified reference will appear in the Payments & Invoices tab.`,
        });
      }
      const latest = recentPayments[0];
      const paidDate = latest.createdAt.toLocaleDateString('en-NG', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      return NextResponse.json({
        answer: `You have ${recentPayments.length} recent payment record${recentPayments.length > 1 ? 's' : ''}. Your most recent transaction was ₦${Number(latest.amount).toLocaleString()} ${latest.currency} via ${latest.provider} on ${paidDate} (Status: ${latest.status}, Ref: ${latest.paymentReference || latest.id.slice(0, 8)}).`,
      });
    }

    if (q.includes('tax') || q.includes('profile') || q.includes('my email') || q.includes('my name')) {
      return NextResponse.json({
        answer: `You are signed in as ${appUser.fullName} (${appUser.email}) with role ${appUser.role} and Corporate Tax ID ${appUser.taxId}.`,
      });
    }

    if (q.includes('space') || q.includes('desk') || q.includes('room') || q.includes('available') || q.includes('rate')) {
      const summary = resources
        .map(
          (r) =>
            `${r.name} (₦${Number(r.rate || 0).toLocaleString()}${r.type === 'MEETING_ROOM' || r.type === 'OTHER' ? '/hr' : '/day'})`
        )
        .join(', ');
      return NextResponse.json({
        answer: `Active workspace resources available to book: ${summary}.`,
      });
    }

    // 6. Fall back to Workn general operational knowledge base
    const general = answerWorknQuestion(question);
    if (general.matched) {
      return NextResponse.json({
        answer: general.answer,
      });
    }

    return NextResponse.json({
      answer: 'I do not have that information available in my current records.',
    });
  } catch {
    return NextResponse.json(
      { error: 'Unable to answer your question right now. Please try again.' },
      { status: 500 }
    );
  }
}
