# AGENTS.md — React Component Generator

## Operational Commands

```bash
bun install          # 의존성 설치
bun run dev          # API 서버(port 3002) + Vite(port 5173) 동시 실행
bun run server       # API 서버만 실행
bun test             # 전체 테스트 (vitest + bun test)
bun run build        # 프로덕션 빌드 (tsc -b && vite build)
bun run lint         # ESLint 검사
```

- 패키지 매니저는 **bun 고정** — npm/yarn/pnpm 사용 금지.
- 프론트엔드: `http://localhost:5173`, API 서버: `http://localhost:3002`.

## Golden Rules

**Immutable:**
- API 키를 코드에 하드코딩하지 마라. `.env`의 `ANTHROPIC_API_KEY` / `GOOGLE_API_KEY`만 사용한다.
- `server/`에서 Node.js API(`fs`, `http` 등)를 사용하지 마라 — Bun 런타임 전용이다.
- AI가 생성하는 컴포넌트 코드는 **plain JavaScript only** — TypeScript 타입 어노테이션, 인터페이스, 제네릭, `as` 캐스트 전부 금지.

**Do:**
- `server/generator.ts`의 순수 함수(`stripCodeFences`, `ensureRenderCall`)에 비즈니스 로직을 추가할 때는 반드시 단위 테스트를 함께 작성한다.
- 새 AI 프로바이더 추가 시 `server/index.ts`의 `Provider` 타입과 `ENV_KEYS` 맵을 동시에 업데이트한다.
- react-live 렌더링을 위해 AI 응답 코드 끝에 `render(<ComponentName />)` 호출이 있는지 항상 확인한다 (`ensureRenderCall`이 담당).

**Don't:**
- `src/` 프론트엔드에서 직접 외부 AI API를 호출하지 마라 — 반드시 `server/`를 프록시로 경유한다.
- `react-live`에 TypeScript 코드를 넘기지 마라 — 런타임 파싱 에러가 발생한다.
- Google Gemini 모델명을 하드코딩하지 마라 — `server/index.ts`의 `GOOGLE_MODELS` 배열에서 관리한다.

## Project Context

프롬프트를 입력받아 AI(Anthropic Claude / Google Gemini)가 React 컴포넌트를 즉시 생성하고, 실시간 미리보기와 코드를 제공하는 웹 앱.

Tech Stack: React 19, TypeScript, Vite, Bun, react-live, Anthropic Messages API, Google Generative Language API, Vitest, @testing-library/react

## TDD Policy

전체 TDD 규칙: @.claude/rules/tdd.md

**이 프로젝트 우선 규칙 (fallback 파일보다 우선):**

- `server/generator.ts`, `server/fallback.ts`의 순수 함수는 **TDD 필수** — 테스트 없이 로직 추가 금지.
- `src/hooks/`의 커스텀 훅은 **TDD 필수** — `renderHook`으로 RED 단계부터 시작.
- 버그 수정 시 **regression test를 먼저 작성**하고 실패 확인 후 수정한다.
- `src/components/`의 순수 UI 컴포넌트(스타일 전용)는 TDD 제외.
- `src/types/index.ts` 타입 변경은 TDD 제외.

**테스트 러너 구분:**
- `server/*.test.ts` → `bun test` (Bun 내장)
- `src/**/*.test.tsx` → `vitest run` (Vite 기반)

## Standards & References

- **커밋 메시지**: `feat:`, `fix:`, `refactor:`, `test:`, `docs:` 프리픽스 사용 (한국어 본문 허용).
- **컴포넌트 파일명**: PascalCase (`ComponentCard.tsx`).
- **훅 파일명**: camelCase with `use` prefix (`useComponentGenerator.ts`).
- **서버 함수**: 순수 함수는 `server/generator.ts`, 서버 진입점/라우팅은 `server/index.ts`로 분리한다.
- **Maintenance Policy**: 이 파일의 규칙이 코드 현실과 어긋난다면 즉시 업데이트를 제안하라.

## Context Map

- **[API 서버, AI 프로바이더, 코드 정규화 (server/)](./server/AGENTS.md)** — Bun.serve 라우팅, AI API 호출, 모델 폴백 로직 수정 시.
- **[프론트엔드 React 컴포넌트 및 훅 (src/)](./src/AGENTS.md)** — UI 컴포넌트, react-live 렌더링, useComponentGenerator 훅 수정 시.
