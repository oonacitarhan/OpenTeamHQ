import { parentPort, workerData } from 'node:worker_threads'
import type { WorkerRequest, WorkerReply } from './runner'
import { runTool } from './providers'

const port = parentPort!
const request = workerData as WorkerRequest
const controller = new AbortController()
port.once('message', () => controller.abort())

function reply(message: WorkerReply) {
  port.postMessage(message)
  port.close()
}

void runTool({ ...request, signal: controller.signal }).then(
  (result) => reply({ result }),
  (problem) => reply({ problem: problem instanceof Error ? problem.message : 'Provider unavailable.' }),
)
