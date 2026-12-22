type WeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6

// CLDR 48 supplemental/weekData. Older Firefox lacks both forms of weekInfo.
export function regionalWeekStart(region: string): WeekStart {
  if (region === 'MV') return 5
  if ('AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY'.split(' ').includes(region))
    return 6
  if (
    'AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN IS JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW'
      .split(' ')
      .includes(region)
  )
    return 0
  return 1
}

function firstDay(locale: Intl.Locale): WeekStart {
  type WeekInfo = { firstDay: number }
  const info = locale as Intl.Locale & {
    getWeekInfo?: () => WeekInfo
    weekInfo?: WeekInfo
  }
  const week = info.getWeekInfo?.() ?? info.weekInfo
  return week
    ? ((week.firstDay % 7) as WeekStart)
    : regionalWeekStart(locale.maximize().region ?? '')
}

export function calendarLocale(tag: string, timeZone?: string) {
  let locale: Intl.Locale
  try {
    locale = new Intl.Locale(tag)
  } catch {
    locale = new Intl.Locale('en-US')
  }
  const lang = locale.toString()
  const date = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(lang, { ...options, calendar: 'gregory', timeZone })
      .format
  const number = new Intl.NumberFormat(lang, { useGrouping: false }).format
  const weekday = date({ weekday: 'short' })
  const narrow = date({ weekday: 'narrow' })
  const month = date({ month: 'long' })
  const year = (day: Date) => number(day.getFullYear())
  const caption = date({ month: 'long', year: 'numeric' })
  const day = (value: Date) => number(value.getDate())
  return {
    lang,
    weekStartsOn: firstDay(locale),
    full: date({ dateStyle: 'full' }),
    weekday: date({ weekday: 'long' }),
    caption,
    formatters: {
      formatMonthDropdown: month,
      formatYearDropdown: year,
      formatDay: day,
      formatCaption: caption,
      formatWeekdayName: (day: Date) => {
        const name = weekday(day).replace(/\.$/, '')
        // Keep the existing two-letter English headers. Long abbreviations
        // in other scripts have localized narrow forms.
        if (locale.language === 'en') return name.slice(0, 2)
        return Array.from(name).length > 3 ? narrow(day) : name
      },
    },
  }
}
