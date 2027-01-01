import {
  type Draft,
  type Session,
  type Note,
  type Row,
  type Table,
  type Team,
  type Workspace,
  type Provider,
  type NotApplicable,
} from './model'
import type { RequestOptions } from './assistant'
import type { FeedbackFile, Exchange } from './exchange'
import type { Connections, State } from '../main/providers'
import type { ReportState, ReportResult } from '../../../registry/choices.mjs'

export type ListingChoice = 'default' | 'yes' | 'no' | 'skip'

export const formats = [
  'markdown',
  'email',
  'text',
  'pdf',
  'evidence',
  'backup',
  'review',
  'feedback',
  'calendar',
  'handover',
] as const
export type Format = (typeof formats)[number]
export interface AttachmentData {
  name: string
  data: Uint8Array
}
export interface RequestData {
  key: string
  draft: Draft
  provider: Provider
  options: RequestOptions
  preview: string
  model?: string
}
export interface Bridge {
  interfaceLanguage(language?: 'tr' | 'en'): Promise<'tr' | 'en'>
  session(): Promise<Session>
  open(): Promise<Workspace | null>
  demo(): Promise<Workspace>
  create(team: Team, choice: ListingChoice): Promise<Workspace | null>
  reports(): Promise<ReportState>
  setupResult(): Promise<ReportResult | null>
  registerTeam(key: string, number: string, share: boolean): Promise<ReportResult>
  reload(key: string): Promise<Workspace>
  reveal(key: string): Promise<void>
  saveDraft(key: string, draft: Draft): Promise<Pick<Draft, 'revision' | 'updated'>>
  saveRow(key: string, table: Table, row: Row, existingId: string, revision: string): Promise<Workspace>
  repairTable(key: string, table: Table, keep: number[], revision: string): Promise<Workspace>
  saveNote(key: string, note: Note, contents: string, revision: string): Promise<Workspace>
  setAside(key: string, value: NotApplicable): Promise<Workspace>
  onChange(handler: (key: string) => void): () => void
  importSource(key: string, name: string): Promise<string>
  importFile(): Promise<AttachmentData | null>
  attachments(): Promise<string[]>
  exportFile(
    key: string,
    format: Format,
    draft: Draft | null,
    feedback?: FeedbackFile,
  ): Promise<string | null>
  openReview(key: string): Promise<Exchange | null>
  shareDraft(key: string, id: string, share: boolean, revision: string): Promise<Workspace>
  copyBody(key: string, id: string, revision: string): Promise<void>
  connections(): Promise<Connections>
  installGoogle(): Promise<void>
  onDownload(handler: (percent: number) => void): () => void
  login(name: 'chatgpt' | 'antigravity', logout: boolean): Promise<State>
  gemini(key: string, model: string): Promise<void>
  run(request: RequestData): Promise<string>
  cancel(): Promise<void>
  link(
    key: 'project' | 'agy' | 'google' | 'openai' | 'ollama' | 'claude' | 'adopters' | 'remove',
  ): Promise<void>
  dirty(value: boolean): void
}
declare global {
  interface Window {
    hq: Bridge
  }
}
