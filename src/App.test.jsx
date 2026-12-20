import { describe, it, expect } from 'vitest'

describe('frontend-app smoke tests', () => {
  it('confirms test runner is wired up', () => {
    expect(1 + 1).toBe(2)
  })
})