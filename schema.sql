-- =====================================================
--  Folio — Supabase SQL 스키마
--  Supabase → SQL Editor에서 전체 실행하세요
-- =====================================================

-- 앨범 테이블
CREATE TABLE IF NOT EXISTS albums (
  id              bigserial PRIMARY KEY,
  name            text      NOT NULL,
  emoji           text      NOT NULL DEFAULT '📷',
  cover_photo_id  bigint,
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- 사진 테이블
CREATE TABLE IF NOT EXISTS photos (
  id                   bigserial PRIMARY KEY,
  src                  text      NOT NULL,
  cloudinary_public_id text,
  title                text      NOT NULL,
  date                 date      NOT NULL DEFAULT CURRENT_DATE,
  tags                 text[]    NOT NULL DEFAULT '{}',
  album_id             bigint    REFERENCES albums(id) ON DELETE SET NULL,
  favorite             boolean   NOT NULL DEFAULT false,
  size                 numeric   NOT NULL DEFAULT 0,
  created_at           timestamptz NOT NULL DEFAULT now()
);

-- 앨범의 cover_photo_id가 photos를 참조하도록 추가
ALTER TABLE albums
  ADD CONSTRAINT fk_album_cover
  FOREIGN KEY (cover_photo_id) REFERENCES photos(id) ON DELETE SET NULL;

-- 댓글 테이블
CREATE TABLE IF NOT EXISTS comments (
  id         bigserial PRIMARY KEY,
  photo_id   bigint NOT NULL REFERENCES photos(id) ON DELETE CASCADE,
  text       text   NOT NULL,
  author     text   NOT NULL DEFAULT '나',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ── RLS (Row Level Security) ──────────────────────
-- 개인용이므로 모든 작업 허용 (나중에 인증 추가 시 변경)
ALTER TABLE albums   ENABLE ROW LEVEL SECURITY;
ALTER TABLE photos   ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "allow_all_albums"   ON albums   FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_photos"   ON photos   FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_comments" ON comments FOR ALL USING (true) WITH CHECK (true);

-- ── 인덱스 ────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_photos_album_id   ON photos(album_id);
CREATE INDEX IF NOT EXISTS idx_photos_date       ON photos(date DESC);
CREATE INDEX IF NOT EXISTS idx_comments_photo_id ON comments(photo_id);
