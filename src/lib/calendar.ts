export interface CalendarEvent {
  id: string
  date: string
  scheduledAt: string | null
  pizzeriaName: string
  address: string
  city: string
}

const EVENT_DURATION_MS = 2 * 60 * 60 * 1000

function toUtcStamp(date: Date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
}

function toDayStamp(date: Date) {
  return date.toISOString().slice(0, 10).replace(/-/g, '')
}

// RFC 5545 TEXT values: backslash, semicolon, comma and newlines must be escaped.
function escapeIcsText(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
}

// RFC 5545 lines are limited to 75 octets; longer ones continue on a new line
// that starts with a space.
function foldIcsLine(line: string) {
  const encoder = new TextEncoder()
  const chunks: string[] = []
  let current = ''
  let size = 0
  for (const char of line) {
    const charSize = encoder.encode(char).length
    if (size + charSize > 74) {
      chunks.push(current)
      current = ''
      size = 0
    }
    current += char
    size += charSize
  }
  chunks.push(current)
  return chunks.join('\r\n ')
}

export function getCalendarTitle(event: CalendarEvent) {
  return `Pizzoni - ${event.pizzeriaName}`
}

// Google addresses usually already contain the city.
export function getCalendarLocation(event: CalendarEvent) {
  const address = event.address.trim()
  const city = event.city.trim()
  if (!address) return city
  if (!city || address.toLocaleLowerCase('it-IT').includes(city.toLocaleLowerCase('it-IT'))) return address
  return `${address}, ${city}`
}

// Events without a confirmed time are all-day; the end date is exclusive in
// both the ICS and the Google Calendar formats.
function getCalendarRange(event: CalendarEvent) {
  if (event.scheduledAt) {
    const start = new Date(event.scheduledAt)
    return { allDay: false, start: toUtcStamp(start), end: toUtcStamp(new Date(start.getTime() + EVENT_DURATION_MS)) }
  }

  const start = new Date(`${event.date}T00:00:00Z`)
  const end = new Date(start)
  end.setUTCDate(end.getUTCDate() + 1)
  return { allDay: true, start: toDayStamp(start), end: toDayStamp(end) }
}

export function buildIcs(event: CalendarEvent, eventUrl: string, now = new Date()) {
  const range = getCalendarRange(event)
  const dateParam = range.allDay ? ';VALUE=DATE' : ''

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Pizzoni//Agenda//IT',
    'BEGIN:VEVENT',
    `UID:${event.id}@pizzoni`,
    `DTSTAMP:${toUtcStamp(now)}`,
    `SUMMARY:${escapeIcsText(getCalendarTitle(event))}`,
    `LOCATION:${escapeIcsText(getCalendarLocation(event))}`,
    `URL:${eventUrl}`,
    `DTSTART${dateParam}:${range.start}`,
    `DTEND${dateParam}:${range.end}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
    .map(foldIcsLine)
    .join('\r\n')
}

export function buildGoogleCalendarUrl(event: CalendarEvent, eventUrl: string) {
  const range = getCalendarRange(event)
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: getCalendarTitle(event),
    dates: `${range.start}/${range.end}`,
    location: getCalendarLocation(event),
    details: eventUrl,
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}
