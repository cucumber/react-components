import { formatDuration, intervalToDuration } from 'date-fns'

import { isValidExecutionDate } from './parseTimestamp.js'

export function formatExecutionDuration(startDate: Date, finishDate: Date): string | undefined {
  if (!isValidExecutionDate(startDate) || !isValidExecutionDate(finishDate)) {
    return undefined
  }
  const inMillis = finishDate.getTime() - startDate.getTime()
  if (!Number.isFinite(inMillis) || inMillis < 0) {
    return undefined
  }
  // if under 10s, use 0.01s precision, otherwise 1s is fine
  if (inMillis < 10000) {
    return `${new Intl.NumberFormat(undefined, {
      maximumFractionDigits: 2,
    }).format(inMillis / 1000)} seconds`
  }
  return formatDuration(intervalToDuration({ start: startDate, end: finishDate }), {})
}
