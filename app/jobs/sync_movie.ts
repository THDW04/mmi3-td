import { Job } from '@adonisjs/queue'
import type { JobOptions } from '@adonisjs/queue/types'

interface SyncMoviePayload {
  // Define your payload type here
}

export default class SyncMovie extends Job<SyncMoviePayload> {
  static options: JobOptions = {
    queue: 'default',
    maxRetries: 3,
  }

  async execute() {
    // Your job logic here
    console.log('Processing SyncMovie', this.payload)
  }

  async failed(error: Error) {
    console.error('SyncMovie failed:', error.message)
  }
}