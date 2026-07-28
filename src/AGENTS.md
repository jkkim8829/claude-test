# AGENTS.md — src/

## Module Context

React 19 + TypeScript 프론트엔드. AI 생성 컴포넌트를 react-live로 런타임 렌더링하며, API 통신은 `useComponentGenerator` 훅으로 추상화한다.

## Tech Stack & Constraints

- 테스트: vitest + @testing-library/react (`bun run test` 또는 `vitest run`).
- react-live의 `LiveProvider`에 넘기는 코드는 **plain JavaScript** — TypeScript 불가.
- 스타일링: 별도 CSS 라이브러리 없음, inline style 또는 전역 CSS만 사용.

```bash
vitest run src/         # src/ 테스트만 실행
vitest run --watch      # watch 모드
```

## Implementation Patterns

**컴포넌트 구조:**
- `src/components/` — 순수 UI 컴포넌트. 비즈니스 로직 금지.
- `src/hooks/` — 상태/API 로직. `use` 접두사 필수.
- `src/types/index.ts` — 공유 타입 단일 파일.

**react-live 렌더링 주의사항:**
- `LiveProvider`에 `noInline` prop이 있으면 `render(...)` 호출이 코드 끝에 있어야 한다.
- 코드 파싱 에러는 `LiveError` 컴포넌트가 캐치하므로 별도 try-catch 불필요.

**API 호출 패턴:** `useComponentGenerator` 훅만 사용. 컴포넌트에서 직접 `fetch('/api/generate')`하지 마라.

## Testing Strategy

- 컴포넌트 테스트: `@testing-library/react` + `vitest`.
- 테스트 셋업 파일: `src/test/setup.ts` (`@testing-library/jest-dom` 확장 포함).
- 훅 테스트: `renderHook` 사용.
- react-live 관련 렌더링은 jsdom 한계로 완전한 단위 테스트가 어렵다 — 핵심 로직(코드 정규화)은 `server/generator.ts`에서 테스트한다.

## Local Golden Rules

**Do:**
- `GeneratedComponent` 타입을 변경할 때 `src/types/index.ts`와 `server/`의 응답 구조를 동시에 확인한다.
- 컴포넌트 ID는 `useComponentGenerator.ts`의 패턴(`${Date.now()}-${random}`)을 유지한다.

**Don't:**
- `src/`에서 환경변수(`import.meta.env.VITE_*`)로 AI API 키를 직접 노출하지 마라 — 반드시 서버 프록시를 경유한다.
- 새 컴포넌트에 CSS 파일 임포트를 추가하지 마라 (AI 생성 코드와의 스타일 충돌 방지).
