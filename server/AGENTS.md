# AGENTS.md — server/

## Module Context

Bun 런타임 전용 API 서버. `/api/generate`(POST)와 `/api/config`(GET) 두 엔드포인트를 제공하며, Anthropic 및 Google AI API를 프록시한다.

## Tech Stack & Constraints

- Bun.serve 사용 — `express`, `fastify` 등 Node.js HTTP 프레임워크 사용 금지.
- 외부 HTTP 요청은 `fetch` 사용 (Bun 내장) — `axios`, `got` 등 별도 라이브러리 금지.
- 테스트: `bun test` (Bun 내장 테스트 러너) — `server/` 의 `.test.ts` 파일은 vitest가 아닌 `bun test`로 실행된다.

```bash
bun test server/          # server/ 테스트만 실행
bun test server/generator.test.ts   # 특정 파일만
```

## Implementation Patterns

**파일 역할 구분:**
- `generator.ts` — 순수 함수만. 부수효과(네트워크, 파일I/O) 금지. 여기만 단위 테스트한다.
- `fallback.ts` — 순수 함수만. 모델 배열 순서대로 시도, 전부 실패 시 마지막 에러를 throw.
- `index.ts` — Bun.serve 진입점. 라우팅, 키 해석, AI 호출 조합.

**새 AI 프로바이더 추가 패턴:**
1. `Provider` 타입에 추가.
2. `ENV_KEYS`에 환경변수 키 추가.
3. `callXxx` 함수 구현 후 `index.ts` 라우팅에 연결.

**GOOGLE_MODELS 배열:** 순서가 폴백 우선순위. 앞 모델이 실패하면 뒤 모델로 자동 시도.

## Testing Strategy

- `generator.ts`의 모든 내보낸 함수는 `generator.test.ts`에서 100% 커버.
- `fallback.ts`의 `withModelFallback`은 `fallback.test.ts`에서 성공/폴백/전체실패 케이스 모두 테스트.
- `index.ts`(Bun.serve)는 단위 테스트 대상 아님 — 통합 테스트나 수동 검증.

## Local Golden Rules

**Do:**
- `resolveApiKey`는 클라이언트 키 > 환경변수 순서를 유지한다.
- 새 에러 케이스 추가 시 HTTP 상태코드를 명시적으로 반환한다 (기본 500 금지).
- `CORS_HEADERS`를 모든 응답에 포함한다.

**Don't:**
- `generator.ts`에 `Bun.serve`, `fetch`, 기타 I/O를 추가하지 마라.
- `SYSTEM_PROMPT`에 TypeScript 문법 예시를 넣지 마라 — AI가 TS 코드를 생성하면 react-live가 파싱 실패한다.
- Google API URL의 모델명을 문자열 리터럴로 직접 쓰지 마라 — `GOOGLE_MODELS` 배열에서 파라미터로 받는다.
