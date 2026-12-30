import { describe, expect, it } from 'vitest'
import { wrapCanvasLines } from '../poster-renderer'

describe('wrapCanvasLines', () => {
  it('wraps long text into multiple lines within maxWidth', () => {
    const mockCtx = {
      measureText: (text: string) => ({ width: text.length * 10 }),
    } as unknown as CanvasRenderingContext2D

    const lines = wrapCanvasLines(
      mockCtx,
      'Mappilapattu Winner Amina Rahman Department of English',
      160,
    )

    expect(lines.length).toBeGreaterThan(1)
    for (const line of lines) {
      expect(line.length * 10).toBeLessThanOrEqual(160)
    }
  })

  it('preserves explicit newlines', () => {
    const mockCtx = {
      measureText: (text: string) => ({ width: text.length * 8 }),
    } as unknown as CanvasRenderingContext2D

    const lines = wrapCanvasLines(mockCtx, 'First Line\nSecond Line', 500)
    expect(lines).toEqual(['First Line', 'Second Line'])
  })
})
