import { describe, it, expect } from 'vitest'
import { parseStatValue } from './stats'

describe('parseStatValue', () => {
  it('parses a plain number with a trailing suffix', () => {
    expect(parseStatValue('3+')).toEqual({ prefix: '', value: 3, suffix: '+' })
  })

  it('parses a larger number', () => {
    expect(parseStatValue('20+')).toEqual({ prefix: '', value: 20, suffix: '+' })
  })

  it('parses a currency-prefixed value with a letter+symbol suffix', () => {
    expect(parseStatValue('R$ 100k+')).toEqual({ prefix: 'R$ ', value: 100, suffix: 'k+' })
  })

  it('parses a multiplication-sign suffix', () => {
    expect(parseStatValue('3×')).toEqual({ prefix: '', value: 3, suffix: '×' })
  })
})
