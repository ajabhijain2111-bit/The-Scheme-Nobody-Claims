CREATE TABLE households (
  owner TEXT PRIMARY KEY, members TEXT NOT NULL DEFAULT '[]', revision INTEGER NOT NULL DEFAULT 0,
  invitation TEXT UNIQUE, expires INTEGER
);
--> statement-breakpoint
CREATE TABLE access (
  uid TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES households(owner) ON DELETE CASCADE,
  label TEXT NOT NULL, handle TEXT UNIQUE NOT NULL,
  consent TEXT UNIQUE, until_ms INTEGER, phone TEXT UNIQUE, linked INTEGER, last_digest TEXT
);
--> statement-breakpoint
CREATE INDEX access_owner ON access(owner);
--> statement-breakpoint
CREATE TABLE bulletins (id TEXT PRIMARY KEY, title TEXT NOT NULL, seen INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE jobs (job TEXT PRIMARY KEY, stamp INTEGER NOT NULL);
