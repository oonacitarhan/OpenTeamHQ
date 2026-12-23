import { upcoming } from '../shared/handoff'
import { realDay } from '../shared/records'
import type { Workspace } from '../shared/model'
import { digest } from './files'

function field(s: string) {
  return s
    .replaceAll('\\', '\\\\')
    .replace(/\r\n?|\n/g, '\\n')
    .replace(/[,;]/g, '\\$&')
    .replace(/[\x00-\x1f\x7f]/g, ' ')
}
// RFC 5545 folds lines by UTF-8 octets, including the continuation space.
function fold(line: string) {
  let current = '',
    bytes = 0
  const result = []
  for (const c of line) {
    const size = Buffer.byteLength(c)
    if (bytes + size > 75) {
      result.push(current)
      current = ' '
      bytes = 1
    }
    current += c
    bytes += size
  }
  result.push(current)
  return result.join('\r\n')
}
export function calendar(w: Workspace, now = new Date()) {
  const items = upcoming(w).filter((a) => realDay(a.date))
  if (!items.length) throw Error('Add at least one dated action, draft or grant deadline first.')
  const stamp = now.toISOString().replace(/[:-]|\.\d{3}/g, '')
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//IMC 4191//OpenTeamHQ PR//EN',
    'CALSCALE:GREGORIAN',
  ]
  for (const item of items) {
    const date = item.date.replaceAll('-', '')
    const label =
      item.type === 'grants'
        ? 'Grant deadline'
        : item.type === 'sponsors'
          ? 'Sponsor follow-up'
          : item.action
    const uid = digest(JSON.stringify([w.team.number, item.type, item.id])).slice(0, 32)
    // A date-only event without DTEND lasts one calendar day. It has no alarms,
    // invitation recipients, links or mail actions.
    lines.push(
      'BEGIN:VEVENT',
      'UID:' + uid + '@openteamhq.local',
      'DTSTAMP:' + stamp,
      'DTSTART;VALUE=DATE:' + date,
      'CLASS:PRIVATE',
      'TRANSP:TRANSPARENT',
      'SUMMARY:' + field(label + ' · ' + item.title),
      'DESCRIPTION:' +
        field(
          (item.type === 'grants'
            ? 'Verify the deadline and time zone with the funder.'
            : 'Team target.') +
            ' Owner · ' +
            item.owner,
        ),
      'END:VEVENT',
    )
  }
  lines.push('END:VCALENDAR')
  return lines.map(fold).join('\r\n') + '\r\n'
}
