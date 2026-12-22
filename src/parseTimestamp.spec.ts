import type { Timestamp } from '@cucumber/messages'
import { expect } from 'chai'

import { isValidExecutionDate, parseTimestamp } from './parseTimestamp.js'

describe('isValidExecutionDate', () => {
  it('returns true for valid positive dates', () => {
    expect(isValidExecutionDate(new Date(1639753096000))).to.eq(true)
    expect(isValidExecutionDate(new Date(1))).to.eq(true)
  })

  it('returns false for epoch zero, negative, invalid, and non-Date values', () => {
    expect(isValidExecutionDate(new Date(0))).to.eq(false)
    expect(isValidExecutionDate(new Date(-1000))).to.eq(false)
    expect(isValidExecutionDate(new Date(Number.NaN))).to.eq(false)
    expect(isValidExecutionDate(new Date('invalid'))).to.eq(false)
    expect(isValidExecutionDate(new Date(Number.POSITIVE_INFINITY))).to.eq(false)
    expect(isValidExecutionDate(null)).to.eq(false)
    expect(isValidExecutionDate(undefined)).to.eq(false)
    expect(isValidExecutionDate(1639753096000)).to.eq(false)
  })
})

describe('parseTimestamp', () => {
  it('parses a valid timestamp', () => {
    const result = parseTimestamp({ seconds: 1639753096, nanos: 500_000_000 })
    expect(result).to.be.instanceOf(Date)
    expect(result?.getTime()).to.eq(1639753096500)
  })

  it('rejects missing, null, and undefined timestamps', () => {
    expect(parseTimestamp(undefined)).to.eq(undefined)
    expect(parseTimestamp(null)).to.eq(undefined)
  })

  it('rejects zero and epoch-zero sentinel timestamps', () => {
    expect(parseTimestamp({ seconds: 0, nanos: 0 })).to.eq(undefined)
    expect(parseTimestamp({ seconds: 0, nanos: 118_359_000 })).to.eq(undefined)
  })

  it('rejects negative, non-finite, and out-of-range timestamps', () => {
    expect(parseTimestamp({ seconds: -1, nanos: 0 })).to.eq(undefined)
    expect(parseTimestamp({ seconds: 1639753096, nanos: -1 })).to.eq(undefined)
    expect(parseTimestamp({ seconds: 1639753096, nanos: 1_000_000_000 })).to.eq(undefined)
    expect(parseTimestamp({ seconds: Number.NaN, nanos: 0 })).to.eq(undefined)
    expect(parseTimestamp({ seconds: Number.POSITIVE_INFINITY, nanos: 0 })).to.eq(undefined)
    expect(parseTimestamp({ seconds: Number.NEGATIVE_INFINITY, nanos: 0 })).to.eq(undefined)
    expect(parseTimestamp({ seconds: 1639753096, nanos: Number.NaN })).to.eq(undefined)
    expect(parseTimestamp({ seconds: 1e20, nanos: 0 })).to.eq(undefined)
    expect(parseTimestamp({ seconds: null, nanos: 0 } as unknown as Timestamp)).to.eq(undefined)
    expect(parseTimestamp({ seconds: 1639753096 } as unknown as Timestamp)).to.eq(undefined)
  })
})
