'use client';

import { useState } from 'react';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const runDemo = async (endpoint: string) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`/api/${endpoint}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch');
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px', fontFamily: 'system-ui' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>🔄 Asyncer Demo</h1>
      <p style={{ color: '#666', fontSize: '1.1rem', marginBottom: '40px' }}>
        Generator 기반 비동기 처리 라이브러리 데모
      </p>

      <div style={{ display: 'grid', gap: '20px', marginBottom: '40px' }}>
        <DemoButton
          onClick={() => runDemo('basic')}
          title="기본 데모"
          description="asyncer vs async/await 비교"
          disabled={loading}
        />

        <DemoButton
          onClick={() => runDemo('retry')}
          title="재시도 패턴"
          description="에러 발생 시 자동 재시도"
          disabled={loading}
        />

        <DemoButton
          onClick={() => runDemo('complex')}
          title="복잡한 데이터 페칭"
          description="중첩된 API 호출 및 병렬 처리"
          disabled={loading}
        />
      </div>

      {loading && (
        <div style={{
          padding: '40px',
          textAlign: 'center',
          background: '#f0f0f0',
          borderRadius: '8px',
        }}>
          <div style={{ fontSize: '2rem', marginBottom: '10px' }}>⏳</div>
          <p>실행 중...</p>
        </div>
      )}

      {error && (
        <div style={{
          padding: '20px',
          background: '#fee',
          border: '2px solid #fcc',
          borderRadius: '8px',
          color: '#c00',
        }}>
          <strong>❌ 에러:</strong> {error}
        </div>
      )}

      {result && (
        <div style={{
          padding: '20px',
          background: '#f9f9f9',
          border: '1px solid #ddd',
          borderRadius: '8px',
        }}>
          <h2 style={{ marginTop: 0 }}>✅ 결과</h2>
          <pre style={{
            background: '#fff',
            padding: '15px',
            borderRadius: '5px',
            overflow: 'auto',
            fontSize: '14px',
          }}>
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}

      <div style={{
        marginTop: '60px',
        padding: '30px',
        background: '#f0f8ff',
        borderRadius: '8px',
      }}>
        <h2>💡 Asyncer란?</h2>
        <p>Generator 함수를 사용하여 비동기 코드를 동기 코드처럼 작성할 수 있게 해주는 라이브러리입니다.</p>

        <div style={{ marginTop: '20px' }}>
          <h3>코드 예제:</h3>
          <pre style={{
            background: '#fff',
            padding: '15px',
            borderRadius: '5px',
            overflow: 'auto',
            fontSize: '13px',
          }}>{`// asyncer 사용
const async = require('asyncer');

const fetchData = async(function* () {
  const user = yield getUser();
  const posts = yield getPosts(user.id);
  return { user, posts };
});

// 일반 async/await
async function fetchData() {
  const user = await getUser();
  const posts = await getPosts(user.id);
  return { user, posts };
}`}</pre>
        </div>
      </div>
    </main>
  );
}

function DemoButton({ onClick, title, description, disabled }: any) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: '20px',
        border: '2px solid #0070f3',
        borderRadius: '8px',
        background: disabled ? '#f0f0f0' : '#fff',
        cursor: disabled ? 'not-allowed' : 'pointer',
        textAlign: 'left',
        transition: 'all 0.2s',
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.background = '#f0f8ff';
          e.currentTarget.style.transform = 'translateY(-2px)';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = disabled ? '#f0f0f0' : '#fff';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      <div style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '5px' }}>
        {title}
      </div>
      <div style={{ color: '#666', fontSize: '0.9rem' }}>
        {description}
      </div>
    </button>
  );
}
