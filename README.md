# Asyncer

> Dealing with Promises using Generators

Asyncer는 JavaScript Generator를 활용하여 비동기 코드를 동기 코드처럼 작성할 수 있게 해주는 라이브러리입니다.

## 설치

```bash
npm install asyncer
```

## 사용법

### 기본 사용

```javascript
const async = require('asyncer');

// Generator 함수를 비동기 함수로 변환
const fetchUserData = async(function* (userId) {
  const user = yield getUserFromDB(userId);
  const posts = yield getPostsByUser(user.id);
  const comments = yield getCommentsByPosts(posts.map(p => p.id));

  return {
    user,
    posts,
    comments
  };
});

// Promise를 반환하므로 .then()이나 await 사용 가능
fetchUserData(123)
  .then(data => console.log(data))
  .catch(err => console.error(err));
```

### 에러 처리

```javascript
const async = require('asyncer');

const fetchWithRetry = async(function* (url) {
  let attempts = 0;
  const maxAttempts = 3;

  while (attempts < maxAttempts) {
    try {
      const response = yield fetch(url);
      const data = yield response.json();
      return data;
    } catch (err) {
      attempts++;
      if (attempts >= maxAttempts) {
        throw new Error(`Failed after ${maxAttempts} attempts: ${err.message}`);
      }
      // 재시도 전 대기
      yield new Promise(resolve => setTimeout(resolve, 1000 * attempts));
    }
  }
});
```

### 조건부 비동기 작업

```javascript
const async = require('asyncer');

const getData = async(function* (user) {
  const hasPermission = yield checkUserPermission(user);

  if (hasPermission) {
    const adminData = yield fetchAdminData();
    return adminData;
  } else {
    const publicData = yield fetchPublicData();
    return publicData;
  }
});
```

### Promise.all과 함께 사용

```javascript
const async = require('asyncer');

const fetchMultipleUsers = async(function* (userIds) {
  // 병렬로 여러 사용자 정보 가져오기
  const users = yield Promise.all(
    userIds.map(id => fetchUser(id))
  );

  return users;
});
```

## API

### `async(generatorFunction)`

Generator 함수를 받아 Promise를 반환하는 함수로 변환합니다.

**매개변수:**
- `generatorFunction` (Function): Generator 함수

**반환값:**
- (Function): Promise를 반환하는 함수

**동작 방식:**
1. Generator 함수 내에서 `yield`로 Promise를 반환
2. Promise가 resolve되면 그 값을 Generator의 다음 단계로 전달
3. Promise가 reject되면 Generator의 `throw()`를 호출하여 에러 전달
4. 최종적으로 전체 작업의 결과를 Promise로 반환

## 작동 원리

Asyncer는 다음과 같이 동작합니다:

1. Generator 함수를 실행하여 Iterator 객체 생성
2. `next()`를 호출하여 다음 `yield`까지 실행
3. `yield`된 값을 `Promise.resolve()`로 감싸서 Promise화
4. Promise가 완료되면 결과값을 가지고 다시 `next(value)` 호출
5. 에러가 발생하면 `throw(error)`를 호출하여 Generator 내부에서 처리
6. Generator가 완료(`done: true`)되면 최종 값을 resolve

## 왜 사용하나요?

### async/await 이전의 해결책

ES2017에서 `async/await`가 도입되기 전, Generator를 사용한 이 패턴은 비동기 코드를 작성하는 주요 방법 중 하나였습니다. 유명한 라이브러리들:

- [co](https://github.com/tj/co) by TJ Holowaychuk
- [koa](https://koajs.com/) (Koa v1)

### 교육적 가치

현대적인 `async/await`이 내부적으로 어떻게 동작하는지 이해하는 데 도움이 됩니다.

### 비교: Asyncer vs async/await

```javascript
// Asyncer (Generator 기반)
const async = require('asyncer');
const fetchData = async(function* () {
  const user = yield getUser();
  const posts = yield getPosts(user.id);
  return { user, posts };
});

// 현대적인 async/await (ES2017+)
async function fetchData() {
  const user = await getUser();
  const posts = await getPosts(user.id);
  return { user, posts };
}
```

## 테스트

```bash
npm test
```

테스트는 Jest를 사용하며 다음을 검증합니다:
- 기본 Promise 처리
- 에러 핸들링 및 전파
- 인자 전달 및 컨텍스트 보존
- 중첩 및 체이닝
- Edge cases
- 실전 시나리오

## 브라우저 지원

Generator를 지원하는 모든 환경에서 동작합니다:
- Node.js 4.0+
- Chrome 39+
- Firefox 26+
- Safari 10+
- Edge (모든 버전)

구형 브라우저는 [regenerator](https://github.com/facebook/regenerator)를 사용하세요.

## 라이선스

MIT

## 기여

이슈와 Pull Request를 환영합니다!
