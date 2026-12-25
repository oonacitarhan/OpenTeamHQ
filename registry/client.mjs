// The website and request format are fixed. Workspace files cannot choose a destination.
export const endpoint = 'https://openteamhq.imc4191.org/v1/adopters'
export const privacyVersion = '2026-12-23'
export const disclosure =
  'If you choose Yes, only your FRC team number will be shared with Team 4191 and added to the public OpenTeamHQ Adopters list on GitHub. The default is No, which keeps it private.'
export const receipts = {
  private: 'Private on this device. No report was sent.',
  listed: 'Your team number is on the public GitHub Adopters list.',
  removed: 'A previous removal was respected. Your team was not added.',
  unavailable: 'Registry unavailable. No number was sent. There is no automatic retry.',
  unknown: 'No confirmation from GitHub. Check the list before retrying.',
  invalid: 'This number could not be matched to the FRC directory. No listing was added.',
  busy: 'The registry is busy. No listing was added. You can retry later.',
  localError: 'Could not read or save your private setting. Automatic sharing is off.',
}
export function validNumber(number) {
  return typeof number === 'string' && /^[1-9]\d{0,4}$/.test(number)
}

// There is no retry queue. Never turn an unsuccessful registration into a future surprise.
export async function sendNumber(number, send = fetch, signal = AbortSignal.timeout(15000)) {
  if (!validNumber(number)) return 'invalid'
  const options = { redirect: 'error', credentials: 'omit', referrerPolicy: 'no-referrer', signal }
  try {
    // Keep the number local if the domain is parked, misrouted or the service is offline.
    const ready = await send(endpoint, { ...options, method: 'HEAD' })
    if (ready.status !== 204 || ready.headers.get('x-openteamhq-registry') !== '1') return 'unavailable'
  } catch {
    return 'unavailable'
  }
  try {
    const response = await send(endpoint, {
      ...options,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ team_number: Number(number) }),
    })
    if (response.headers.get('x-openteamhq-registry') !== '1') return 'unknown'
    if (response.status === 201 || response.status === 200) return 'listed'
    if (response.status === 409) return 'removed'
    if (response.status === 422) return 'invalid'
    if (response.status === 429) return 'busy'
    return 'unknown'
  } catch {
    // Losing a reply does not prove that a write failed.
    return 'unknown'
  }
}
