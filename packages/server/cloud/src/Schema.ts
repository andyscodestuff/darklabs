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
        ],
        [
            `CREATE TABLE IF NOT EXISTS projects (
                id TEXT PRIMARY KEY,
                version INTEGER NOT NULL
            )`,
            // the member who joined first owns the project
            `CREATE TABLE IF NOT EXISTS members (
                project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
                user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                permission TEXT NOT NULL,
                joined_at INTEGER NOT NULL,
                PRIMARY KEY (project_id, user_id)
            )`,
            "CREATE INDEX IF NOT EXISTS members_user ON members(user_id)",
            `CREATE TABLE IF NOT EXISTS versions (
                project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
                version INTEGER NOT NULL,
                file TEXT NOT NULL,
                size INTEGER NOT NULL,
                meta TEXT NOT NULL,
                saved_at INTEGER NOT NULL,
                saved_by TEXT REFERENCES users(id) ON DELETE SET NULL,
                PRIMARY KEY (project_id, version)
            )`,
            `CREATE TABLE IF NOT EXISTS assets (
                id TEXT PRIMARY KEY,
                kind TEXT NOT NULL,
                size INTEGER NOT NULL,
                meta TEXT NOT NULL,
                uploaded INTEGER NOT NULL DEFAULT 0,
                used_at INTEGER NOT NULL
            )`,
            `CREATE TABLE IF NOT EXISTS version_assets (
                project_id TEXT NOT NULL,
                version INTEGER NOT NULL,
                asset_id TEXT NOT NULL REFERENCES assets(id),
                PRIMARY KEY (project_id, version, asset_id),
                FOREIGN KEY (project_id, version) REFERENCES versions(project_id, version) ON DELETE CASCADE
            )`,
            "CREATE INDEX IF NOT EXISTS version_assets_asset ON version_assets(asset_id)"
        ],
        [
            `CREATE TABLE IF NOT EXISTS invites (
                code_hash TEXT PRIMARY KEY,
                project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
                expires_at INTEGER NOT NULL
            )`,
            "CREATE INDEX IF NOT EXISTS invites_project ON invites(project_id)",
            // one row per project that is open for editing, client is the browser tab
            `CREATE TABLE IF NOT EXISTS editors (
                project_id TEXT PRIMARY KEY REFERENCES projects(id) ON DELETE CASCADE,
                user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                client TEXT NOT NULL,
                seen_at INTEGER NOT NULL
            )`
        ],
        [
            "DROP TABLE IF EXISTS invites",
            // one link per project, readable so that it can be shown again
            `CREATE TABLE invites (
                project_id TEXT PRIMARY KEY REFERENCES projects(id) ON DELETE CASCADE,
                code TEXT NOT NULL UNIQUE,
                expires_at INTEGER NOT NULL
            )`
        ],
        [
            "ALTER TABLE projects ADD COLUMN kept_at INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE projects ADD COLUMN reminded_at INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE projects ADD COLUMN deleted_at INTEGER",
            // days since 1970 on which the clean-up ran
            "CREATE TABLE IF NOT EXISTS clean_ups (day INTEGER PRIMARY KEY)"
        ]
    ]

    const migrated = new WeakSet<D1Database>()

    export const migrate = async (db: D1Database): Promise<void> => {
        if (migrated.has(db)) {return}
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
        migrated.add(db)
    }
}
