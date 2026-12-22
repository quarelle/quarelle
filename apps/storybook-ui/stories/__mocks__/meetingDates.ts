export function meetingDates(ru: boolean) {
  return {
    isDateDisabled: (day: string) => day.endsWith('-13'),
    getDateTooltip: (day: string) => {
      if (day.endsWith('-11'))
        return ru ? 'Свободно после 14:00' : 'Available after 2 PM'
      if (day.endsWith('-12'))
        return ru ? 'Свободно весь день' : 'Available all day'
      if (day.endsWith('-13')) return ru ? 'Все часы заняты' : 'Fully booked'
      return null
    },
  }
}
