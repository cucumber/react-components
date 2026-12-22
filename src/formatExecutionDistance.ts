import { formatDistanceStrict } from 'date-fns'

import { isValidExecutionDate } from './parseTimestamp.js'

export function formatExecutionDistance(
  date: Date,
  referenceDate: Date = new Date()
): string | undefined {
  if (!isValidExecutionDate(date) || !isValidExecutionDate(referenceDate)) {
    return undefined
  }
  return formatDistanceStrict(date, referenceDate, {
    addSuffix: true,
  })
}
