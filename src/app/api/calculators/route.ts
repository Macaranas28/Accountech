import { NextResponse } from 'next/server';
import { z } from 'zod';
import { CALCULATOR_IDS, runCalculator, type CalculatorId } from '@/lib/accounting-calculators';
import { AppError, handleApiError } from '@/lib/security';

const calcSchema = z.object({
  calculatorId: z.enum(CALCULATOR_IDS),
  inputs: z.record(z.unknown()),
});

export async function POST(request: Request) {
  try {
    const body = calcSchema.parse(await request.json());
    const result = runCalculator(body.calculatorId as CalculatorId, body.inputs);
    return NextResponse.json({ result });
  } catch (error) {
    if (error instanceof Error && !(error instanceof AppError) && error.message) {
      return NextResponse.json({ error: error.message, code: 'CALCULATION_ERROR' }, { status: 400 });
    }
    return handleApiError(error);
  }
}
