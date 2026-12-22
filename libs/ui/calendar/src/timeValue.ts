export interface Time {
  hours: number | null
  minutes: number | null
}

export const pad = (n: number) => String(n).padStart(2, '0')

export const parseTime = (value: string): Time => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value)
  if (!match || Number(match[1]) > 23 || Number(match[2]) > 59)
    return { hours: null, minutes: null }
  return { hours: Number(match[1]), minutes: Number(match[2]) }
}

export const formatTime = ({ hours, minutes }: Time) =>
  hours === null || minutes === null ? '' : `${pad(hours)}:${pad(minutes)}`

export function readTime(value: string): Time {
  const [hours, minutes] = value.split(':')
  return {
    hours: hours && /^\d{2}$/.test(hours) && +hours < 24 ? +hours : null,
    minutes:
      minutes && /^\d{2}$/.test(minutes) && +minutes < 60 ? +minutes : null,
  }
}
