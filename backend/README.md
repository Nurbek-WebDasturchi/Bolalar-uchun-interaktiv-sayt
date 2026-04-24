# Backend — ColorLand

> ⚠️ This folder is reserved for future backend implementation.

## Planned Technology Stack

- **Runtime**: Node.js (Express) or Python (FastAPI)
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth (JWT)
- **Hosting**: Railway / Render / Vercel Edge Functions

---

## Supabase Integration Plan

### Authentication
- Email/Password sign-up and login via `supabase.auth.signUp()` / `signIn()`
- Session tokens stored in `localStorage` (or `httpOnly` cookies for SSR)
- Row-Level Security (RLS) enabled on all tables

### Database Tables

```sql
-- Users profile (extends Supabase auth.users)
CREATE TABLE profiles (
  id          UUID REFERENCES auth.users PRIMARY KEY,
  username    TEXT UNIQUE NOT NULL,
  name        TEXT NOT NULL,
  avatar      TEXT DEFAULT '🦁',
  points      INT  DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Level completions
CREATE TABLE level_completions (
  id         BIGSERIAL PRIMARY KEY,
  user_id    UUID REFERENCES profiles(id),
  level_id   INT NOT NULL,
  score      INT NOT NULL,
  completed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Rewards earned
CREATE TABLE rewards (
  id          BIGSERIAL PRIMARY KEY,
  user_id     UUID REFERENCES profiles(id),
  reward_emoji TEXT NOT NULL,
  earned_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Leaderboard (computed view)
CREATE VIEW leaderboard AS
  SELECT username, avatar, name, points
  FROM profiles
  ORDER BY points DESC
  LIMIT 100;
```

### Future API Structure

| Method | Endpoint                   | Description              |
|--------|----------------------------|--------------------------|
| POST   | `/api/auth/register`       | Register new user        |
| POST   | `/api/auth/login`          | Login + return JWT       |
| GET    | `/api/profile/:username`   | Get user profile         |
| PUT    | `/api/profile`             | Update profile           |
| POST   | `/api/levels/complete`     | Mark level as completed  |
| GET    | `/api/rewards`             | Get user rewards         |
| GET    | `/api/leaderboard`         | Global leaderboard       |

### Migration from localStorage to Supabase

1. Replace `Store.get/set` calls in `app.js` with Supabase client calls
2. Replace `Auth.login/register` with `supabase.auth.*` methods
3. Replace `Auth.updateUser` with `supabase.from('profiles').update(...)`
4. Add real-time subscriptions for leaderboard updates

### Environment Variables

```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
```
