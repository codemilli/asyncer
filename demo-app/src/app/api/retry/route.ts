import { NextResponse } from 'next/server';
import { getUserWithRetry } from '@/lib/asyncer-demo';

export async function GET() {
  try {
    const result = await getUserWithRetry(42);

    return NextResponse.json({
      result,
      message: result.success
        ? `성공! ${result.attempts}번 만에 성공했습니다.`
        : `실패: ${result.error}`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
