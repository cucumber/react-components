import { TimeConversion, type Timestamp } from '@cucumber/messages'

const NANOSECONDS_PER_SECOND = 1_000_000_000

export function isValidExecutionDate(date: unknown): date is Date {
  return date instanceof Date && Number.isFinite(date.getTime()) && date.getTime() > 0
}

export function parseTimestamp(timestamp: Timestamp | null | undefined): Date | undefined {
  if (!timestamp) {
    return undefined
  }
  const { seconds, nanos } = timestamp
  if (
    typeof seconds !== 'number' ||
    !Number.isFinite(seconds) ||
    seconds <= 0 ||
    typeof nanos !== 'number' ||
    !Number.isFinite(nanos) ||
    nanos < 0 ||
    nanos >= NANOSECONDS_PER_SECOND
  ) {
    return undefined
  }
  const date = new Date(TimeConversion.timestampToMillisecondsSinceEpoch(timestamp))
  return isValidExecutionDate(date) ? date : undefined
}
