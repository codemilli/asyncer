import { NextResponse } from 'next/server';
import { getUserWithPosts, getUserWithPostsNative } from '@/lib/asyncer-demo';

export async function GET() {
  try {
    // asyncer와 async/await 둘 다 실행
    const asyncerResult = await getUserWithPosts(1);
    const nativeResult = await getUserWithPostsNative(1);

    return NextResponse.json({
      asyncer: asyncerResult,
      native: nativeResult,
      comparison: {
        timeDifference: Math.abs(asyncerResult.executionTime - nativeResult.executionTime),
        note: 'Both methods execute sequentially, so times should be similar',
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
