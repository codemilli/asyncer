# Asyncer Demo - Next.js App

이 프로젝트는 `asyncer` 라이브러리를 실제로 사용하는 Next.js 데모 애플리케이션입니다.

## 📋 개요

Generator 기반 비동기 처리를 보여주는 인터랙티브 웹 애플리케이션으로, 다음 기능들을 시연합니다:

- ✅ **기본 비동기 처리** - asyncer vs async/await 비교
- 🔄 **재시도 패턴** - 에러 발생 시 자동 재시도
- 🌐 **복잡한 데이터 페칭** - 중첩 API 호출 및 병렬 처리

## 🚀 실행 방법

### 로컬 실행

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 또는 프로덕션 빌드 후 실행
npm run build
npm start
```

서버가 시작되면 http://localhost:3000 에서 접속 가능합니다.

### Docker로 실행

```bash
# 프로젝트 루트에서 실행
cd ..
docker compose up --build
```

## 📁 프로젝트 구조

```
demo-app/
├── src/
│   ├── app/
│   │   ├── api/              # API 라우트
│   │   │   ├── basic/        # 기본 데모
│   │   │   ├── retry/        # 재시도 패턴
│   │   │   └── complex/      # 복잡한 데이터 페칭
│   │   ├── layout.tsx        # 레이아웃
│   │   └── page.tsx          # 메인 페이지
│   └── lib/
│       └── asyncer-demo.ts   # asyncer 사용 예제
├── Dockerfile                # Docker 설정
└── package.json
```

## 🧪 API 엔드포인트 테스트

### 1. 기본 비교 데모

```bash
curl http://localhost:3000/api/basic
```

**응답 예시:**
```json
{
  "asyncer": {
    "user": { "id": 1, "name": "User 1", "email": "user1@example.com" },
    "posts": [...],
    "executionTime": 1202,
    "method": "asyncer (Generator)"
  },
  "native": {
    "user": { "id": 1, "name": "User 1", "email": "user1@example.com" },
    "posts": [...],
    "executionTime": 1201,
    "method": "async/await (Native)"
  },
  "comparison": {
    "timeDifference": 1,
    "note": "Both methods execute sequentially, so times should be similar"
  }
}
```

### 2. 재시도 패턴

```bash
curl http://localhost:3000/api/retry
```

**응답 예시:**
```json
{
  "result": {
    "user": { "id": 42, "name": "User 42", "email": "user42@example.com" },
    "attempts": 3,
    "success": true
  },
  "message": "성공! 3번 만에 성공했습니다."
}
```

### 3. 복잡한 데이터 페칭

```bash
curl http://localhost:3000/api/complex
```

**응답 예시:**
```json
{
  "user": { "id": 1, "name": "User 1", "email": "user1@example.com" },
  "posts": [
    {
      "id": 1,
      "title": "First Post",
      "comments": [...]
    }
  ],
  "executionTime": 1501,
  "totalPosts": 3,
  "totalComments": 6,
  "summary": {
    "user": "User 1",
    "totalPosts": 3,
    "totalComments": 6,
    "executionTime": "1501ms",
    "steps": [
      "1. 사용자 정보 가져오기 (~500ms)",
      "2. 포스트 목록 가져오기 (~700ms)",
      "3. 모든 포스트의 댓글 병렬로 가져오기 (~300ms)",
      "4. 데이터 조합 완료"
    ]
  }
}
```

## 💡 코드 예제

### asyncer 사용 예제

```typescript
const asyncer = require('asyncer');

// Generator를 사용한 비동기 처리
export const getUserWithPosts = asyncer(function* (userId: number) {
  const startTime = Date.now();

  // yield로 Promise를 기다림
  const user = yield fetchUser(userId);
  const posts = yield fetchPosts(userId);

  const endTime = Date.now();

  return {
    user,
    posts,
    executionTime: endTime - startTime,
  };
});
```

### 에러 처리 및 재시도

```typescript
export const getUserWithRetry = asyncer(function* (userId: number) {
  let attempts = 0;
  const maxAttempts = 3;

  while (attempts < maxAttempts) {
    try {
      attempts++;
      const user = yield fetchUser(userId);
      return { user, attempts, success: true };
    } catch (err: any) {
      if (attempts >= maxAttempts) {
        return { error: err.message, attempts, success: false };
      }
      // 재시도 전 대기
      yield delay(1000 * attempts);
    }
  }
});
```

### 병렬 처리

```typescript
export const getCompleteUserData = asyncer(function* (userId: number) {
  const user = yield fetchUser(userId);
  const posts = yield fetchPosts(userId);

  // Promise.all로 병렬 처리
  const commentsPromises = posts.map(post => fetchComments(post.id));
  const commentsArrays = yield Promise.all(commentsPromises);

  return { user, posts: postsWithComments };
});
```

## 🐳 Docker 정보

이 앱은 Docker를 사용하여 컨테이너화되어 있습니다:

- **베이스 이미지**: `node:20-alpine`
- **빌드 타입**: Next.js standalone
- **포트**: 3000
- **헬스체크**: 30초마다 체크

## 📊 성능

각 데모의 실행 시간:

- **기본 데모**: ~1200ms (순차 실행)
- **재시도 패턴**: 성공 시까지 가변적
- **복잡한 데이터**: ~1500ms (병렬 처리 포함)

## 🎯 주요 학습 포인트

1. **asyncer와 async/await 비교**
   - 문법만 다를 뿐 실행 시간은 동일
   - 둘 다 순차적으로 Promise 처리

2. **Generator의 에러 처리**
   - `try/catch`로 rejected promise 처리
   - `generator.throw()`로 에러 전파

3. **Promise.all과의 조합**
   - yield로 Promise.all 결과 대기 가능
   - 병렬 처리로 성능 향상

## 🔗 관련 링크

- [Asyncer 메인 프로젝트](../)
- [Next.js 공식 문서](https://nextjs.org)
- [Generator 함수 MDN](https://developer.mozilla.org/ko/docs/Web/JavaScript/Reference/Statements/function*)

## 📝 라이선스

MIT
