import { type Duration, TimeConversion } from '@cucumber/messages'
import type { FC } from 'react'

import styles from './TestStepDuration.module.scss'

const subSecondFormat = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 0,
})

const secondPlusFormat = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 3,
})

export const TestStepDuration: FC<{ duration: Duration }> = ({ duration }) => {
  if (
    !duration ||
    typeof duration.seconds !== 'number' ||
    !Number.isFinite(duration.seconds) ||
    typeof duration.nanos !== 'number' ||
    !Number.isFinite(duration.nanos)
  ) {
    return null
  }
  const millis = TimeConversion.durationToMilliseconds(duration)
  if (!Number.isFinite(millis) || millis < 1) {
    return null
  }
  return (
    <span className={styles.duration}>
      {millis < 1000
        ? `${subSecondFormat.format(millis)}ms`
        : `${secondPlusFormat.format(millis / 1000)}s`}
    </span>
  )
}
