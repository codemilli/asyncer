FROM node:20-alpine AS base

# 1. 의존성 설치 단계
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# 부모 디렉토리의 asyncer 라이브러리 복사
COPY ../package.json ../index.js /asyncer/
COPY package.json package-lock.json* ./
RUN npm ci

# 2. 빌드 단계
FROM base AS builder
WORKDIR /app

# asyncer 라이브러리 복사
COPY ../package.json ../index.js /asyncer/

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Next.js 텔레메트리 비활성화
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# 3. 프로덕션 이미지
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# asyncer 라이브러리 복사
COPY --from=builder /asyncer /asyncer

COPY --from=builder /app/public ./public

# standalone 모드를 위한 파일 복사
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
