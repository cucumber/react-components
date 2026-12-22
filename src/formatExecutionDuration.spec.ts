import { expect } from 'chai'
import { add, addMilliseconds } from 'date-fns'

import { formatExecutionDuration } from './formatExecutionDuration.js'

describe('formatExecutionDuration', () => {
  const startDate = new Date(1639753096000)
  const examples: [text: string, finishDate: Date][] = [
    ['1 hour 45 minutes 23 seconds', add(startDate, { hours: 1, minutes: 45, seconds: 23 })],
    ['12 minutes 15 seconds', add(startDate, { minutes: 12, seconds: 15 })],
    ['10 seconds', add(startDate, { seconds: 10.01 })],
    ['9.88 seconds', addMilliseconds(startDate, 9876)],
    ['6.54 seconds', addMilliseconds(startDate, 6543)],
    ['0.04 seconds', addMilliseconds(startDate, 40)],
    ['0.01 seconds', addMilliseconds(startDate, 10)],
    ['0 seconds', new Date(startDate.getTime())],
  ]

  for (const [text, finishDate] of examples) {
    it(`should render correctly for ${text}`, () => {
      expect(formatExecutionDuration(startDate, finishDate)).to.eq(text)
    })
  }

  it('returns undefined when finishDate is earlier than startDate', () => {
    expect(formatExecutionDuration(startDate, addMilliseconds(startDate, -40))).to.eq(undefined)
    expect(formatExecutionDuration(startDate, add(startDate, { seconds: -15 }))).to.eq(undefined)
  })

  it('returns undefined for zero, missing, null, undefined, and invalid dates', () => {
    expect(formatExecutionDuration(new Date(0), addMilliseconds(new Date(0), 5000))).to.eq(
      undefined
    )
    expect(formatExecutionDuration(new Date(0), new Date(0))).to.eq(undefined)
    expect(formatExecutionDuration(startDate, new Date(0))).to.eq(undefined)
    expect(formatExecutionDuration(new Date(Number.NaN), startDate)).to.eq(undefined)
    expect(formatExecutionDuration(startDate, new Date('invalid'))).to.eq(undefined)
    expect(formatExecutionDuration(null as unknown as Date, startDate)).to.eq(undefined)
    expect(formatExecutionDuration(startDate, undefined as unknown as Date)).to.eq(undefined)
  })
})
