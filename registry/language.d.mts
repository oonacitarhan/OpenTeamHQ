import type { ReportStatus } from './choices.mjs'
export type Language = 'en' | 'tr'
export const sharingText: Record<Language, string>
export const reportMessages: Record<Language, Record<ReportStatus, string>>
export function languageFlag(args: string[]): Language | undefined
