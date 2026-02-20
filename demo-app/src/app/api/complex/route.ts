import { NextResponse } from 'next/server';
import { getCompleteUserData } from '@/lib/asyncer-demo';

export async function GET() {
  try {
    const result = await getCompleteUserData(1);

    return NextResponse.json({
      ...result,
      summary: {
        user: result.user.name,
        totalPosts: result.totalPosts,
        totalComments: result.totalComments,
        executionTime: `${result.executionTime}ms`,
        steps: [
          '1. 사용자 정보 가져오기 (~500ms)',
          '2. 포스트 목록 가져오기 (~700ms)',
          '3. 모든 포스트의 댓글 병렬로 가져오기 (~300ms)',
          '4. 데이터 조합 완료',
        ],
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
