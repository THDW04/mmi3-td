import { Job } from '@adonisjs/queue'
import type { JobOptions } from '@adonisjs/queue/types'

interface SyncAllMoviesPayload {
  // Define your payload type here
}

export default class SyncAllMovies extends Job<SyncAllMoviesPayload> {
  static options: JobOptions = {
    queue: 'default',
    maxRetries: 3,
  }

  async execute() {
    // Your job logic here
    console.log('Processing SyncAllMovies', this.payload)
  }

  async failed(error: Error) {
    console.error('SyncAllMovies failed:', error.message)
  }
}