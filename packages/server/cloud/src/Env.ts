import {isDefined, Optional} from "@opendaw/lib-std"

export type Env = {
    DB: D1Database
    FILES: R2Bucket
    DISCORD_CLIENT_ID: string
    DISCORD_CLIENT_SECRET: string
    DISCORD_BOT_TOKEN: string
    DISCORD_SERVER_ID: string
    DISCORD_ROLE_ID: string
    // only the reminders need it
    DISCORD_CHANNEL_ID?: string
}

export namespace Env {
    export const isSet = (value: Optional<string>): boolean => isDefined(value) && value.length > 0

    export const missing = (env: Partial<Env>): ReadonlyArray<string> => Object.entries({
        DB: isDefined(env.DB),
        FILES: isDefined(env.FILES),
        DISCORD_CLIENT_ID: isSet(env.DISCORD_CLIENT_ID),
        DISCORD_CLIENT_SECRET: isSet(env.DISCORD_CLIENT_SECRET),
        DISCORD_BOT_TOKEN: isSet(env.DISCORD_BOT_TOKEN),
        DISCORD_SERVER_ID: isSet(env.DISCORD_SERVER_ID),
        DISCORD_ROLE_ID: isSet(env.DISCORD_ROLE_ID)
    }).filter(([_, present]) => !present).map(([name]) => name)

    export const isComplete = (env: Partial<Env>): env is Env => missing(env).length === 0
}
