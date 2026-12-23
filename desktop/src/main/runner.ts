import { Worker } from 'node:worker_threads'
import type { Result, runTool } from './providers'

type Request = Parameters<typeof runTool>[0]
export type WorkerRequest = Omit<Request, 'signal'> & { canceled: Int32Array }
export type WorkerReply = { result: Result } | { problem: string }

// On Windows a first launch can block inside CreateProcess while the OS checks
// the CLI. Keep that work (including login status) off Electron's main thread.
export function providerRunner(filename: string): typeof runTool {
  return ({ signal, timeout = 130000, ...request }) =>
    new Promise<Result>((resolve, reject) => {
      const aborted = 'Request canceled.'
      if (signal.aborted) return reject(Error(aborted))
      const canceled = new Int32Array(new SharedArrayBuffer(Int32Array.BYTES_PER_ELEMENT))
      const job: WorkerRequest = { ...request, timeout, canceled }
      const worker = new Worker(filename, { workerData: job, env: request.env, execArgv: [] })
      const cancel = () => stop(aborted)
      const timer = setTimeout(
        () => stop('The connection timed out. Check your sign-in and network, then retry.'),
        timeout,
      )
      function finish() {
        clearTimeout(timer)
        signal.removeEventListener('abort', cancel)
      }
      function stop(message: string) {
        // This also covers a cancel before the worker can handle any messages.
        Atomics.store(canceled, 0, 1)
        worker.postMessage('stop')
        finish()
        reject(Error(message))
      }
      const failed = () => {
        finish()
        reject(Error('Could not run the provider. Check its setup and try again.'))
      }
      signal.addEventListener('abort', cancel, { once: true })
      worker.once('message', (reply: WorkerReply) => {
        finish()
        if ('result' in reply) resolve(reply.result)
        else reject(Error(reply.problem))
      })
      worker.once('error', failed)
      worker.once('exit', failed)
    })
}
