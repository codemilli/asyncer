export const metadata = {
  title: 'Asyncer Demo - Generator 기반 비동기 처리',
  description: 'Asyncer 라이브러리를 사용한 Next.js 데모 애플리케이션',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
