export class CloudFailure extends Error {
    static messageOf(error: unknown): string {return error instanceof Error ? error.message : String(error)}

    constructor(readonly status: number,
                message: string) {
        super(message)
    }
}
