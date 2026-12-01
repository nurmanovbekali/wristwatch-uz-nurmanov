const TIME_ZONE = 'Asia/Tashkent'
const WEEKDAYS_UZ = ['YAKSHANBA', 'DUSHANBA', 'SESHANBA', 'CHORSHANBA', 'PAYSHANBA', 'JUMA', 'SHANBA']
const MONTHS_UZ = ['YANVAR', 'FEVRAL', 'MART', 'APREL', 'MAY', 'IYUN', 'IYUL', 'AVGUST', 'SENTABR', 'OKTABR', 'NOYABR', 'DEKABR']

const timeFormatter = new Intl.DateTimeFormat('en-US-u-nu-latn', {
  timeZone: TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

const dateFormatter = new Intl.DateTimeFormat('en-US-u-nu-latn', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

function toPartsObject(parts) {
  return Object.fromEntries(parts.map(({ type, value }) => [type, value]))
}

export function getTashkentTime(date = new Date()) {
  const time = toPartsObject(timeFormatter.formatToParts(date))
  const calendar = toPartsObject(dateFormatter.formatToParts(date))
  const monthNumber = Number(calendar.month)
  const weekdayNumber = new Date(
    Date.UTC(Number(calendar.year), monthNumber - 1, Number(calendar.day)),
  ).getUTCDay()
  const hour = Number(time.hour)

  return {
    hour,
    minute: Number(time.minute),
    second: Number(time.second),
    weekday: WEEKDAYS_UZ[weekdayNumber],
    day: calendar.day,
    month: MONTHS_UZ[monthNumber - 1],
    year: calendar.year,
    isDay: hour >= 6 && hour < 18,
  }
}

export function getWatchAngles(clock, milliseconds = 0) {
  const hour = Number(clock.hour)
  const minute = Number(clock.minute)
  const second = Number(clock.second)
  const fraction = Number(milliseconds) / 1000

  return {
    hour: ((hour % 12) * 30 + minute * 0.5 + (second + fraction) / 120),
    minute: minute * 6 + second * 0.1 + fraction * 0.1,
    second: (second + fraction) * 6,
  }
}
