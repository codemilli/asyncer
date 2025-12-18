// @ts-nocheck
const asyncer = require('asyncer');

// 모의 API 함수들
export const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const fetchUser = async (userId: number) => {
  await delay(500);
  return {
    id: userId,
    name: `User ${userId}`,
    email: `user${userId}@example.com`,
  };
};

export const fetchPosts = async (userId: number) => {
  await delay(700);
  return [
    { id: 1, title: 'First Post', userId },
    { id: 2, title: 'Second Post', userId },
    { id: 3, title: 'Third Post', userId },
  ];
};

export const fetchComments = async (postId: number) => {
  await delay(300);
  return [
    { id: 1, text: 'Great post!', postId },
    { id: 2, text: 'Thanks for sharing', postId },
  ];
};

// asyncer를 사용한 함수
export const getUserWithPosts = asyncer(function* (userId: number) {
  const startTime = Date.now();

  // 순차적으로 데이터 가져오기
  const user = yield fetchUser(userId);
  const posts = yield fetchPosts(userId);

  const endTime = Date.now();

  return {
    user,
    posts,
    executionTime: endTime - startTime,
    method: 'asyncer (Generator)',
  };
});

// 비교를 위한 일반 async/await 함수
export async function getUserWithPostsNative(userId: number) {
  const startTime = Date.now();

  const user = await fetchUser(userId);
  const posts = await fetchPosts(userId);

  const endTime = Date.now();

  return {
    user,
    posts,
    executionTime: endTime - startTime,
    method: 'async/await (Native)',
  };
}

// 에러 처리 예제
export const getUserWithRetry = asyncer(function* (userId: number) {
  let attempts = 0;
  const maxAttempts = 3;

  while (attempts < maxAttempts) {
    try {
      attempts++;

      // 50% 확률로 실패하는 API 시뮬레이션
      if (Math.random() > 0.5 && attempts < maxAttempts) {
        throw new Error(`Temporary failure (attempt ${attempts})`);
      }

      const user = yield fetchUser(userId);
      return {
        user,
        attempts,
        success: true,
      };
    } catch (err: any) {
      if (attempts >= maxAttempts) {
        return {
          error: err.message,
          attempts,
          success: false,
        };
      }
      // 재시도 전 대기
      yield delay(1000 * attempts);
    }
  }
});

// 복잡한 데이터 페칭 예제
export const getCompleteUserData = asyncer(function* (userId: number) {
  const startTime = Date.now();

  try {
    // 1. 사용자 정보 가져오기
    const user = yield fetchUser(userId);

    // 2. 사용자의 포스트 가져오기
    const posts = yield fetchPosts(userId);

    // 3. 모든 포스트의 댓글 병렬로 가져오기
    const commentsPromises = posts.map((post: any) => fetchComments(post.id));
    const commentsArrays = yield Promise.all(commentsPromises);

    // 4. 포스트에 댓글 매핑
    const postsWithComments = posts.map((post: any, index: number) => ({
      ...post,
      comments: commentsArrays[index],
    }));

    const endTime = Date.now();

    return {
      user,
      posts: postsWithComments,
      executionTime: endTime - startTime,
      totalPosts: posts.length,
      totalComments: commentsArrays.flat().length,
    };
  } catch (err: any) {
    throw new Error(`Failed to fetch user data: ${err.message}`);
  }
});
