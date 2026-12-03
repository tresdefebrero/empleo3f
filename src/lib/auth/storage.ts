import type { Database } from "@/lib/data/database";

export function setupAuthStorage(database: Database) {
  database.$client.exec(`
    CREATE TABLE IF NOT EXISTS auth_users (
      id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
      email_verified INTEGER NOT NULL DEFAULT 0, image TEXT, created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL, username TEXT UNIQUE, display_username TEXT,
      role TEXT NOT NULL DEFAULT 'user', banned INTEGER NOT NULL DEFAULT 0,
      ban_reason TEXT, ban_expires INTEGER
    );
    CREATE TABLE IF NOT EXISTS auth_sessions (
      id TEXT PRIMARY KEY NOT NULL, user_id TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
      token TEXT NOT NULL UNIQUE, expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL, ip_address TEXT, user_agent TEXT, impersonated_by TEXT,
      client_location TEXT, last_seen INTEGER
    );
    CREATE INDEX IF NOT EXISTS auth_sessions_user ON auth_sessions(user_id,expires_at);
    CREATE TABLE IF NOT EXISTS auth_accounts (
      id TEXT PRIMARY KEY NOT NULL, user_id TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
      account_id TEXT NOT NULL, provider_id TEXT NOT NULL, password TEXT, access_token TEXT,
      refresh_token TEXT, id_token TEXT, access_token_expires_at INTEGER, refresh_token_expires_at INTEGER,
      scope TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL,
      UNIQUE(provider_id,account_id)
    );
    CREATE INDEX IF NOT EXISTS auth_accounts_user ON auth_accounts(user_id);
    CREATE TABLE IF NOT EXISTS auth_verifications (
      id TEXT PRIMARY KEY NOT NULL, identifier TEXT NOT NULL, value TEXT NOT NULL,
      expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS auth_verifications_identifier ON auth_verifications(identifier);
    CREATE TABLE IF NOT EXISTS api_rate_limits (
      key TEXT NOT NULL, expires INTEGER NOT NULL, count INTEGER NOT NULL,
      PRIMARY KEY (key,expires)
    );
    CREATE INDEX IF NOT EXISTS api_rate_limit_expiry ON api_rate_limits(expires);
    CREATE TABLE IF NOT EXISTS auth_cv_receipts (
      session_id TEXT NOT NULL REFERENCES auth_sessions(id) ON DELETE CASCADE,
      application_id TEXT NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
      PRIMARY KEY (session_id,application_id)
    );
  `);
}
