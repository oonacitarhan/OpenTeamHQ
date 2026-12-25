import { contextBridge, ipcRenderer } from 'electron'
import type { Bridge } from './shared/bridge'

function invoke<K extends Exclude<keyof Bridge, 'dirty' | 'onDownload' | 'onChange'>>(name: K) {
  return async (...args: Parameters<Bridge[K]>) => {
    const result = await ipcRenderer.invoke('workspace:' + name, ...args)
    if (!result.ok) throw Error(result.message)
    return result.value
  }
}
const api: Bridge = {
  interfaceLanguage: invoke('interfaceLanguage'),
  installGoogle: invoke('installGoogle'),
  onDownload: (handler) => {
    const tick = (_event: Electron.IpcRendererEvent, value: number) => handler(value)
    ipcRenderer.on('workspace:download', tick)
    return () => {
      ipcRenderer.off('workspace:download', tick)
    }
  },
  onChange: (handler) => {
    const tick = (_event: Electron.IpcRendererEvent, key: string) => handler(key)
    ipcRenderer.on('workspace:changed', tick)
    return () => {
      ipcRenderer.off('workspace:changed', tick)
    }
  },
  setAside: invoke('setAside'),
  session: invoke('session'),
  open: invoke('open'),
  create: invoke('create'),
  reports: invoke('reports'),
  setupResult: invoke('setupResult'),
  registerTeam: invoke('registerTeam'),
  demo: invoke('demo'),
  reload: invoke('reload'),
  reveal: invoke('reveal'),
  saveDraft: invoke('saveDraft'),
  saveRow: invoke('saveRow'),
  repairTable: invoke('repairTable'),
  saveNote: invoke('saveNote'),
  importSource: invoke('importSource'),
  importFile: invoke('importFile'),
  attachments: invoke('attachments'),
  openReview: invoke('openReview'),
  exportFile: invoke('exportFile'),
  shareDraft: invoke('shareDraft'),
  copyBody: invoke('copyBody'),
  connections: invoke('connections'),
  login: invoke('login'),
  gemini: invoke('gemini'),
  run: invoke('run'),
  cancel: invoke('cancel'),
  link: invoke('link'),
  dirty: (value) => ipcRenderer.send('workspace:dirty', value === true),
}
contextBridge.exposeInMainWorld('hq', api)
