import type { Duration } from '@cucumber/messages'
import { render } from '@testing-library/react'
import { expect } from 'chai'

import { TestStepDuration } from './TestStepDuration.js'

describe('<TestStepDuration/>', () => {
  it('renders millisecond and second durations', () => {
    const ms = render(<TestStepDuration duration={{ seconds: 0, nanos: 40_000_000 }} />)
    expect(ms.container).to.have.text('40ms')

    const sec = render(<TestStepDuration duration={{ seconds: 1, nanos: 500_000_000 }} />)
    expect(sec.container).to.have.text('1.5s')
  })

  it('returns null for sub-millisecond, zero, negative, and invalid durations', () => {
    for (const badDuration of [
      { seconds: 0, nanos: 0 },
      { seconds: 0, nanos: -40_000_000 },
      { seconds: -1, nanos: 0 },
      { seconds: Number.NaN, nanos: 0 },
      { seconds: Number.POSITIVE_INFINITY, nanos: 0 },
      null as unknown as Duration,
      undefined as unknown as Duration,
    ]) {
      const { container } = render(<TestStepDuration duration={badDuration} />)
      expect(container).to.be.empty
    }
  })
})
