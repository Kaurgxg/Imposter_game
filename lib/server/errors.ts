// A GameError is a mistake a player can understand ("It's not your turn"),
// so its message is safe to show in the UI along with the HTTP status code.
export class GameError extends Error {
  status: number

  constructor(message: string, status = 400) {
    super(message)
    this.name = 'GameError'
    this.status = status
  }
}
