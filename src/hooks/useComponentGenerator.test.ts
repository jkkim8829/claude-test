import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useComponentGenerator } from './useComponentGenerator';

const STORAGE_KEY = 'generated-components';

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('localStorage 초기 로드', () => {
  it('localStorage가 비어 있으면 빈 배열로 시작한다', () => {
    const { result } = renderHook(() => useComponentGenerator());
    expect(result.current.components).toEqual([]);
  });

  it('localStorage에 저장된 컴포넌트를 복원한다', () => {
    const stored = [
      { id: 'a1', prompt: '버튼', code: 'render(<button/>)', createdAt: new Date('2024-01-01').toISOString() },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));

    const { result } = renderHook(() => useComponentGenerator());
    expect(result.current.components).toHaveLength(1);
    expect(result.current.components[0].id).toBe('a1');
  });

  it('복원된 createdAt은 Date 인스턴스다', () => {
    const stored = [
      { id: 'a1', prompt: '버튼', code: 'render(<button/>)', createdAt: new Date('2024-01-01').toISOString() },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));

    const { result } = renderHook(() => useComponentGenerator());
    expect(result.current.components[0].createdAt).toBeInstanceOf(Date);
  });

  it('localStorage 데이터가 손상되어 있으면 빈 배열로 fallback한다', () => {
    localStorage.setItem(STORAGE_KEY, 'invalid json{{');

    const { result } = renderHook(() => useComponentGenerator());
    expect(result.current.components).toEqual([]);
  });
});

describe('localStorage 자동 저장', () => {
  it('removeComponent 호출 후 localStorage에 반영된다', () => {
    const stored = [
      { id: 'a1', prompt: '버튼', code: 'render(<button/>)', createdAt: new Date().toISOString() },
      { id: 'a2', prompt: '인풋', code: 'render(<input/>)', createdAt: new Date().toISOString() },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));

    const { result } = renderHook(() => useComponentGenerator());

    act(() => {
      result.current.removeComponent('a1');
    });

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved).toHaveLength(1);
    expect(saved[0].id).toBe('a2');
  });

  it('clearAll 호출 후 localStorage가 비워진다', () => {
    const stored = [
      { id: 'a1', prompt: '버튼', code: 'render(<button/>)', createdAt: new Date().toISOString() },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));

    const { result } = renderHook(() => useComponentGenerator());

    act(() => {
      result.current.clearAll();
    });

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved).toEqual([]);
  });
});
