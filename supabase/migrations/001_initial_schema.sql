-- ============================================================
-- 北海道旅行アプリ: Initial Database Schema
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. PROFILES (Supabase Auth と連携)
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- auth.users 作成時に自動でプロフィール作成
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- 2. TRIPS (旅行グループ)
-- ============================================================
CREATE TABLE IF NOT EXISTS trips (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  description TEXT,
  start_date  DATE,
  end_date    DATE,
  created_by  UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 3. TRIP_MEMBERS (旅行参加者)
-- ============================================================
CREATE TABLE IF NOT EXISTS trip_members (
  id        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id   UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  user_id   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role      TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'member')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (trip_id, user_id)
);

-- trip 作成時に作成者を owner として自動追加
CREATE OR REPLACE FUNCTION handle_new_trip()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.trip_members (trip_id, user_id, role)
  VALUES (NEW.id, NEW.created_by, 'owner');
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_trip_created
  AFTER INSERT ON trips
  FOR EACH ROW EXECUTE FUNCTION handle_new_trip();

-- ============================================================
-- 4. ITINERARY_ITEMS (旅程)
-- ============================================================
CREATE TABLE IF NOT EXISTS itinerary_items (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id       UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  scheduled_date DATE,                          -- NULL = 日付未定
  start_time    TIME,
  end_time      TIME,
  title         TEXT NOT NULL,
  location_name TEXT,
  latitude      DOUBLE PRECISION,
  longitude     DOUBLE PRECISION,
  address       TEXT,
  memo          TEXT,
  category      TEXT NOT NULL DEFAULT 'other'
                CHECK (category IN (
                  'sightseeing','food','hot_spring','shopping',
                  'transport','accommodation','activity','other'
                )),
  status        TEXT NOT NULL DEFAULT 'tentative'
                CHECK (status IN ('confirmed', 'tentative')),
  sort_order    INTEGER NOT NULL DEFAULT 0,
  created_by    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_itinerary_trip_date ON itinerary_items (trip_id, scheduled_date, sort_order);

-- ============================================================
-- 5. TODO_ITEMS (ToDoリスト)
-- ============================================================
CREATE TABLE IF NOT EXISTS todo_items (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id     UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  description TEXT,
  priority    TEXT NOT NULL DEFAULT 'if_time_allows'
              CHECK (priority IN ('must_go', 'if_time_allows', 'optional')),
  status      TEXT NOT NULL DEFAULT 'pending'
              CHECK (status IN ('pending', 'done')),
  area        TEXT CHECK (area IN (
                'sapporo','otaru','hakodate','niseko','furano',
                'asahikawa','abashiri','kushiro','shiretoko','other'
              )),
  category    TEXT NOT NULL DEFAULT 'other'
              CHECK (category IN ('sightseeing','food','shopping','activity','other')),
  created_by  UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_todo_trip ON todo_items (trip_id, priority, status);

-- ============================================================
-- 6. FLIGHTS (フライト情報 — 旅のしおり)
-- ============================================================
CREATE TABLE IF NOT EXISTS flights (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id             UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  direction           TEXT NOT NULL CHECK (direction IN ('outbound', 'return')),
  airline             TEXT,
  flight_number       TEXT,
  departure_airport   TEXT NOT NULL,
  arrival_airport     TEXT NOT NULL,
  departure_time      TIMESTAMPTZ NOT NULL,
  arrival_time        TIMESTAMPTZ NOT NULL,
  booking_reference   TEXT,
  notes               TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 7. HOTELS (ホテル情報 — 旅のしおり)
-- ============================================================
CREATE TABLE IF NOT EXISTS hotels (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id           UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  area              TEXT NOT NULL CHECK (area IN (
                      'sapporo','otaru','hakodate','niseko','furano',
                      'asahikawa','abashiri','kushiro','shiretoko','other'
                    )),
  name              TEXT NOT NULL,
  address           TEXT,
  check_in_date     DATE NOT NULL,
  check_out_date    DATE NOT NULL,
  booking_reference TEXT,
  notes             TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 8. PACKING_ITEMS (持ち物チェックリスト — 旅のしおり)
-- ============================================================
CREATE TABLE IF NOT EXISTS packing_items (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id    UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  category   TEXT NOT NULL DEFAULT 'other'
             CHECK (category IN ('clothing','electronics','documents','toiletries','medicine','other')),
  is_checked BOOLEAN NOT NULL DEFAULT FALSE,
  added_by   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 9. EXPENSES (支出 — 割り勘計算)
-- ============================================================
CREATE TABLE IF NOT EXISTS expenses (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id      UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  paid_by      UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount       NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  description  TEXT NOT NULL,
  category     TEXT NOT NULL DEFAULT 'other'
               CHECK (category IN ('food','transport','accommodation','activity','shopping','other')),
  expense_date DATE NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_expenses_trip ON expenses (trip_id, expense_date);

-- ============================================================
-- 10. EXPENSE_SPLITS (支出の分担)
-- ============================================================
CREATE TABLE IF NOT EXISTS expense_splits (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  expense_id UUID NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount     NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
  is_settled BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE (expense_id, user_id)
);

-- ============================================================
-- 11. TIMELINE_POSTS (リアルタイム共有)
-- ============================================================
CREATE TABLE IF NOT EXISTS timeline_posts (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id    UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  author_id  UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content    TEXT,
  post_type  TEXT NOT NULL DEFAULT 'text'
             CHECK (post_type IN ('text', 'photo', 'url', 'location')),
  media_urls TEXT[],
  url        TEXT,
  latitude   DOUBLE PRECISION,
  longitude  DOUBLE PRECISION,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_posts_trip ON timeline_posts (trip_id, created_at DESC);

-- ============================================================
-- 12. POST_REACTIONS (リアクション)
-- ============================================================
CREATE TABLE IF NOT EXISTS post_reactions (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id    UUID NOT NULL REFERENCES timeline_posts(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  emoji      TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (post_id, user_id, emoji)
);

-- ============================================================
-- updated_at 自動更新トリガー
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_trips_updated_at
  BEFORE UPDATE ON trips FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_itinerary_updated_at
  BEFORE UPDATE ON itinerary_items FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_todo_updated_at
  BEFORE UPDATE ON todo_items FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_expenses_updated_at
  BEFORE UPDATE ON expenses FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_posts_updated_at
  BEFORE UPDATE ON timeline_posts FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE profiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE trips           ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_members    ENABLE ROW LEVEL SECURITY;
ALTER TABLE itinerary_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE todo_items      ENABLE ROW LEVEL SECURITY;
ALTER TABLE flights         ENABLE ROW LEVEL SECURITY;
ALTER TABLE hotels          ENABLE ROW LEVEL SECURITY;
ALTER TABLE packing_items   ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses        ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_splits  ENABLE ROW LEVEL SECURITY;
ALTER TABLE timeline_posts  ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_reactions  ENABLE ROW LEVEL SECURITY;

-- Helper: 指定 trip のメンバーかを確認
CREATE OR REPLACE FUNCTION is_trip_member(p_trip_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM trip_members
    WHERE trip_id = p_trip_id AND user_id = auth.uid()
  );
$$;

-- profiles: 本人のみ更新可、全員閲覧可
CREATE POLICY "profiles_select" ON profiles FOR SELECT USING (TRUE);
CREATE POLICY "profiles_update" ON profiles FOR UPDATE USING (id = auth.uid());

-- trips: メンバーのみ閲覧、認証済みユーザーが作成
CREATE POLICY "trips_select"  ON trips FOR SELECT  USING (is_trip_member(id));
CREATE POLICY "trips_insert"  ON trips FOR INSERT  WITH CHECK (auth.uid() = created_by);
CREATE POLICY "trips_update"  ON trips FOR UPDATE  USING (is_trip_member(id));
CREATE POLICY "trips_delete"  ON trips FOR DELETE  USING (
  EXISTS (SELECT 1 FROM trip_members WHERE trip_id = id AND user_id = auth.uid() AND role = 'owner')
);

-- trip_members
CREATE POLICY "trip_members_select" ON trip_members FOR SELECT USING (is_trip_member(trip_id));
CREATE POLICY "trip_members_insert" ON trip_members FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM trip_members WHERE trip_id = trip_members.trip_id AND user_id = auth.uid() AND role = 'owner')
);
CREATE POLICY "trip_members_delete" ON trip_members FOR DELETE USING (
  user_id = auth.uid() OR
  EXISTS (SELECT 1 FROM trip_members tm WHERE tm.trip_id = trip_members.trip_id AND tm.user_id = auth.uid() AND tm.role = 'owner')
);

-- 残テーブルは「tripのメンバーのみCRUD可」ポリシー
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'itinerary_items','todo_items','flights','hotels',
    'packing_items','expenses','expense_splits','timeline_posts','post_reactions'
  ]
  LOOP
    EXECUTE format('
      CREATE POLICY "%s_member_all" ON %I
      USING (is_trip_member(trip_id))
      WITH CHECK (is_trip_member(trip_id));
    ', tbl, tbl);
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- expense_splits は trip_id を持たないため個別設定
DROP POLICY IF EXISTS "expense_splits_member_all" ON expense_splits;
CREATE POLICY "expense_splits_member_all" ON expense_splits
  USING (
    EXISTS (
      SELECT 1 FROM expenses e
      WHERE e.id = expense_splits.expense_id AND is_trip_member(e.trip_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM expenses e
      WHERE e.id = expense_splits.expense_id AND is_trip_member(e.trip_id)
    )
  );

-- post_reactions は trip_id を持たないため個別設定
DROP POLICY IF EXISTS "post_reactions_member_all" ON post_reactions;
CREATE POLICY "post_reactions_member_all" ON post_reactions
  USING (
    EXISTS (
      SELECT 1 FROM timeline_posts p
      WHERE p.id = post_reactions.post_id AND is_trip_member(p.trip_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM timeline_posts p
      WHERE p.id = post_reactions.post_id AND is_trip_member(p.trip_id)
    )
  );

-- ============================================================
-- Realtime を有効化
-- ============================================================
ALTER PUBLICATION supabase_realtime ADD TABLE timeline_posts;
ALTER PUBLICATION supabase_realtime ADD TABLE post_reactions;
ALTER PUBLICATION supabase_realtime ADD TABLE itinerary_items;
