export namespace Schema {
    // one entry per version, never change an entry that is live
    const Versions: ReadonlyArray<ReadonlyArray<string>> = [
        [
            `CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                username TEXT NOT NULL,
                role_checked_at INTEGER NOT NULL
            )`,
            `CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                expires_at INTEGER NOT NULL
            )`,
            "CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id)"
        ]
    ]

    export const migrate = async (db: D1Database): Promise<void> => {
        await db.prepare("CREATE TABLE IF NOT EXISTS schema_versions (version INTEGER PRIMARY KEY)").run()
        const row = await db.prepare("SELECT COALESCE(MAX(version), 0) AS version FROM schema_versions")
            .first<{version: number}>()
        const current = row?.version ?? 0
        for (const [index, statements] of Versions.entries()) {
            const version = index + 1
            if (version <= current) {continue}
            await db.batch([
                ...statements.map(statement => db.prepare(statement)),
                db.prepare("INSERT OR IGNORE INTO schema_versions (version) VALUES (?)").bind(version)
            ])
        }
    }
}
