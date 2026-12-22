import { type Envelope, type Meta, TimeConversion, type Timestamp } from '@cucumber/messages'
import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { expect } from 'chai'
import sinon from 'sinon'

import examplesTablesFeature from '../../../acceptance/examples-tables/examples-tables.js'
import { EnvelopesProvider } from './EnvelopesProvider.js'
import { ExecutionSummary } from './ExecutionSummary.js'
import { Report } from './Report.js'

const meta: Meta = {
  protocolVersion: '17.1.1',
  implementation: { version: '8.0.0-rc.1', name: 'cucumber-js' },
  cpu: { name: 'x64' },
  os: { name: 'linux', version: '5.11.0-1022-azure' },
  runtime: { name: 'node.js', version: '16.13.1' },
  ci: {
    name: 'GitHub Actions',
    url: 'https://github.com/cucumber/cucumber-js/actions/runs/1592557391',
    buildNumber: '1592557391',
    git: {
      revision: 'b53d820504b31c8e4d44234dc5eaa58d6b7fdd4c',
      remote: 'https://github.com/cucumber/cucumber-js.git',
      branch: 'main',
    },
  },
}

const envelopes = [...examplesTablesFeature, { meta }]

describe('<ExecutionSummary/>', () => {
  const originalClipboard = navigator.clipboard

  before(() => {
    // @ts-expect-error overriding navigator.clipboard
    navigator.clipboard = {
      writeText: sinon.stub().resolves(),
    }
  })

  after(() => {
    // @ts-expect-error overriding navigator.clipboard
    navigator.clipboard = originalClipboard
  })

  describe('meta', () => {
    it('should include a phrase for the setup details', () => {
      render(
        <EnvelopesProvider envelopes={envelopes}>
          <ExecutionSummary />
        </EnvelopesProvider>
      )

      expect(screen.getByTestId('cucumber.summary.setup.phrase')).to.contain.text(
        'cucumber-js@8.0.0-rc.1 with node.js@16.13.1 on linux@5.11.0-1022-azure'
      )
    })

    it('should copy the setup details on request', async () => {
      render(
        <EnvelopesProvider envelopes={envelopes}>
          <ExecutionSummary />
        </EnvelopesProvider>
      )

      await userEvent.click(screen.getByRole('button', { name: 'Copy' }))

      expect(
        navigator.clipboard.writeText
      ).to.have.been.calledOnceWithExactly(`Implementation: cucumber-js@8.0.0-rc.1
Runtime: node.js@16.13.1
Platform: linux@5.11.0-1022-azure`)
    })

    it('should include the pass rate', () => {
      render(
        <EnvelopesProvider envelopes={envelopes}>
          <ExecutionSummary />
        </EnvelopesProvider>
      )

      expect(screen.getByText('71.4% (5 / 7) passed')).to.be.visible
    })

    it('should include the job link', () => {
      render(
        <EnvelopesProvider envelopes={envelopes}>
          <ExecutionSummary />
        </EnvelopesProvider>
      )

      const link = screen.getByRole('link', { name: 'GitHub Actions' })
      expect(link).attr('href').to.eq(meta?.ci?.url)
      expect(link).attr('target').to.eq('_blank')
      expect(link).attr('rel').to.eq('noopener nofollow noreferrer')
    })

    it('should include the commit link', () => {
      render(
        <EnvelopesProvider envelopes={envelopes}>
          <ExecutionSummary />
        </EnvelopesProvider>
      )

      const link = screen.getByRole('link', { name: 'b53d820' })
      expect(link)
        .attr('href')
        .to.eq(
          'https://github.com/cucumber/cucumber-js/commit/b53d820504b31c8e4d44234dc5eaa58d6b7fdd4c'
        )
      expect(link).attr('target').to.eq('_blank')
      expect(link).attr('rel').to.eq('noopener nofollow noreferrer')
    })
  })

  describe('timing', () => {
    const startMillis = 1639753096000
    const nowMillis = startMillis + 3600 * 1000
    let clock: sinon.SinonFakeTimers

    beforeEach(() => {
      clock = sinon.useFakeTimers({ now: nowMillis })
    })

    afterEach(() => {
      clock.restore()
    })

    function renderWithTimestamps(
      startTimestamp: Timestamp | null | undefined,
      finishTimestamp?: Timestamp | null
    ) {
      const testEnvelopes: Envelope[] = [
        ...examplesTablesFeature.filter(
          (envelope) => !envelope.testRunStarted && !envelope.testRunFinished
        ),
        { meta },
        ...(startTimestamp !== undefined
          ? [{ testRunStarted: { timestamp: startTimestamp as Timestamp } }]
          : []),
        ...(finishTimestamp !== undefined
          ? [{ testRunFinished: { success: true, timestamp: finishTimestamp as Timestamp } }]
          : []),
      ]
      return render(
        <EnvelopesProvider envelopes={testEnvelopes}>
          <ExecutionSummary />
        </EnvelopesProvider>
      )
    }

    it('renders valid relative start time and positive duration', () => {
      renderWithTimestamps(
        TimeConversion.millisecondsSinceEpochToTimestamp(startMillis),
        TimeConversion.millisecondsSinceEpochToTimestamp(startMillis + 101_000)
      )

      const timing = screen.getByTestId('cucumber.summary.timing')
      expect(timing).to.have.text('1 hour ago in 1 minute 41 seconds')
    })

    it('renders very short positive duration accurately', () => {
      renderWithTimestamps(
        TimeConversion.millisecondsSinceEpochToTimestamp(startMillis),
        TimeConversion.millisecondsSinceEpochToTimestamp(startMillis + 40)
      )

      const timing = screen.getByTestId('cucumber.summary.timing')
      expect(timing).to.have.text('1 hour ago in 0.04 seconds')
    })

    it('renders legitimate zero duration as 0 seconds', () => {
      const timestamp = TimeConversion.millisecondsSinceEpochToTimestamp(startMillis)
      renderWithTimestamps(timestamp, timestamp)

      const timing = screen.getByTestId('cucumber.summary.timing')
      expect(timing).to.have.text('1 hour ago in 0 seconds')
    })

    it('hides timing when start timestamp is zero, missing, null, or invalid', () => {
      const validFinish = TimeConversion.millisecondsSinceEpochToTimestamp(startMillis + 5000)

      for (const badStart of [
        { seconds: 0, nanos: 0 },
        { seconds: 0, nanos: 40_000_000 },
        undefined,
        null,
        { seconds: -1, nanos: 0 },
        { seconds: Number.NaN, nanos: 0 },
        { seconds: Number.POSITIVE_INFINITY, nanos: 0 },
        { seconds: 1e20, nanos: 0 },
      ]) {
        const { unmount } = renderWithTimestamps(badStart, validFinish)
        expect(screen.queryByTestId('cucumber.summary.timing')).to.eq(null)
        expect(screen.getByTestId('cucumber.summary.status')).to.be.visible
        expect(document.body.textContent).not.to.include('years ago')
        unmount()
      }
    })

    it('hides duration when finish timestamp is missing, null, zero, or invalid', () => {
      const validStart = TimeConversion.millisecondsSinceEpochToTimestamp(startMillis)

      for (const badFinish of [
        undefined,
        null,
        { seconds: 0, nanos: 0 },
        { seconds: -1, nanos: 0 },
        { seconds: Number.NaN, nanos: 0 },
        { seconds: 1e20, nanos: 0 },
      ]) {
        const { unmount } = renderWithTimestamps(validStart, badFinish)
        const timing = screen.getByTestId('cucumber.summary.timing')
        expect(timing).to.have.text('1 hour ago')
        unmount()
      }
    })

    it('hides negative duration when finish timestamp is earlier than start timestamp', () => {
      renderWithTimestamps(
        TimeConversion.millisecondsSinceEpochToTimestamp(startMillis),
        TimeConversion.millisecondsSinceEpochToTimestamp(startMillis - 40)
      )

      const timing = screen.getByTestId('cucumber.summary.timing')
      expect(timing).to.have.text('1 hour ago')
      expect(timing.textContent).not.to.include('-0.04')
      expect(timing.textContent).not.to.include('0 seconds')
    })

    it('never shows misleading epoch timestamps in a full report with CCK zero timestamps', () => {
      const { container } = render(
        <EnvelopesProvider envelopes={envelopes}>
          <Report />
        </EnvelopesProvider>
      )

      expect(screen.queryByTestId('cucumber.summary.timing')).to.eq(null)
      expect(screen.getByTestId('cucumber.summary.status')).to.be.visible
      expect(container.textContent).not.to.include('years ago')
    })
  })
})
