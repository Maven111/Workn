import { NextResponse } from 'next/server';
import { z } from 'zod';
import { answerWorknQuestion } from '@/lib/workn-faq';

const AskSchema = z.object({
  question: z
    .string()
    .trim()
    .min(3, 'Please enter at least 3 characters for your question.')
    .max(300, 'Please keep your question under 300 characters.'),
});

/**
 * POST /api/ask
 * Public Q&A endpoint for the "Ask about Workn" homepage widget.
 * Strictly returns public product, pricing, infrastructure, and policy information.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = AskSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid question.' },
        { status: 400 }
      );
    }

    const result = answerWorknQuestion(parsed.data.question);

    return NextResponse.json({
      question: parsed.data.question,
      ...result,
    });
  } catch {
    return NextResponse.json(
      { error: 'Unable to process your question right now. Please try again.' },
      { status: 500 }
    );
  }
}

