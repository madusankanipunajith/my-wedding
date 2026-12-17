-- Applied by `npm run db:migrate`. Every statement must be safe to run again.
-- Statements are split on semicolons, so keep them out of comments and strings.

CREATE TABLE IF NOT EXISTS rsvps (
  id            serial PRIMARY KEY,
  full_name     text        NOT NULL,
  phone         text        NOT NULL UNIQUE,
  attending     boolean     NOT NULL,
  guest_count   integer     NOT NULL,
  side          text        NOT NULL CHECK (side IN ('bride', 'groom')),
  wish          text        CHECK (char_length(wish) <= 500),
  wish_approved boolean     NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  CHECK ((attending AND guest_count BETWEEN 1 AND 8) OR (NOT attending AND guest_count = 0))
);

CREATE TABLE IF NOT EXISTS rsvp_attempts (
  ip text        NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS rsvp_attempts_ip_at_idx ON rsvp_attempts (ip, at);

-- Wrong admin passwords only, counted apart from RSVP submissions.
CREATE TABLE IF NOT EXISTS admin_attempts (
  ip text        NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS admin_attempts_ip_at_idx ON admin_attempts (ip, at);
