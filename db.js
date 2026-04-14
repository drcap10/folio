// =====================================================
//  Folio — DB & Storage 레이어
//  Supabase (DB) + Cloudinary (이미지 저장) 연동
// =====================================================

let _sb = null; // Supabase 클라이언트

// ── 초기화 ────────────────────────────────────────
async function initDB() {
  if (!isConfigured()) return false;
  try {
    const { createClient } = window.supabase;
    _sb = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
    // 연결 테스트 (5초 타임아웃)
    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('연결 시간 초과')), 5000)
    );
    const test = _sb.from('photos').select('id').limit(1);
    const { error } = await Promise.race([test, timeout]);
    if (error) throw error;
    console.log('%cSupabase 연결 성공 ✓', 'color:#6366f1;font-weight:bold');
    return true;
  } catch (e) {
    console.error('Supabase 연결 실패:', e.message);
    return false;
  }
}

// ── 데이터 변환 (DB ↔ 앱) ─────────────────────────
function photoFromDB(row) {
  return {
    id:                  row.id,
    src:                 row.src,
    cloudinaryPublicId:  row.cloudinary_public_id || null,
    title:               row.title,
    date:                row.date,
    tags:                row.tags || [],
    albumId:             row.album_id || null,
    favorite:            !!row.favorite,
    size:                parseFloat(row.size) || 0,
  };
}

function albumFromDB(row) {
  return {
    id:      row.id,
    name:    row.name,
    emoji:   row.emoji,
    coverId: row.cover_photo_id || null,
  };
}

function commentFromDB(row) {
  return {
    id:     row.id,
    text:   row.text,
    author: row.author,
    date:   new Date(row.created_at).toLocaleString('ko-KR', {
              month:'numeric', day:'numeric',
              hour:'2-digit', minute:'2-digit'
            }),
  };
}

// ── 전체 로드 ──────────────────────────────────────
async function dbLoadAll() {
  const [photosRes, albumsRes, commentsRes] = await Promise.all([
    _sb.from('photos').select('*').order('date', { ascending: false }).order('created_at', { ascending: false }),
    _sb.from('albums').select('*').order('created_at', { ascending: true }),
    _sb.from('comments').select('*').order('created_at', { ascending: true }),
  ]);

  if (photosRes.error)  throw photosRes.error;
  if (albumsRes.error)  throw albumsRes.error;
  if (commentsRes.error) throw commentsRes.error;

  // 댓글을 photo_id 기준으로 그룹핑
  const commentMap = {};
  (commentsRes.data || []).forEach(row => {
    const pid = row.photo_id;
    if (!commentMap[pid]) commentMap[pid] = [];
    commentMap[pid].push(commentFromDB(row));
  });

  return {
    photos:   (photosRes.data  || []).map(photoFromDB),
    albums:   (albumsRes.data  || []).map(albumFromDB),
    comments: commentMap,
  };
}

// ── 사진 CRUD ──────────────────────────────────────
async function dbInsertPhoto(photo) {
  const { data, error } = await _sb.from('photos').insert({
    src:                  photo.src,
    cloudinary_public_id: photo.cloudinaryPublicId || null,
    title:                photo.title,
    date:                 photo.date,
    tags:                 photo.tags || [],
    album_id:             photo.albumId || null,
    favorite:             !!photo.favorite,
    size:                 photo.size || 0,
  }).select().single();

  if (error) throw error;
  return photoFromDB(data);
}

async function dbUpdatePhoto(id, updates) {
  const mapped = {};
  if ('title'    in updates) mapped.title     = updates.title;
  if ('tags'     in updates) mapped.tags      = updates.tags;
  if ('favorite' in updates) mapped.favorite  = updates.favorite;
  if ('albumId'  in updates) mapped.album_id  = updates.albumId;

  const { error } = await _sb.from('photos').update(mapped).eq('id', id);
  if (error) console.error('사진 업데이트 오류:', error.message);
}

async function dbDeletePhoto(id) {
  const { error } = await _sb.from('photos').delete().eq('id', id);
  if (error) console.error('사진 삭제 오류:', error.message);
}

// ── 앨범 CRUD ──────────────────────────────────────
async function dbInsertAlbum(album) {
  const { data, error } = await _sb.from('albums').insert({
    name:  album.name,
    emoji: album.emoji,
  }).select().single();

  if (error) throw error;
  return albumFromDB(data);
}

async function dbUpdateAlbum(id, updates) {
  const mapped = {};
  if ('name'    in updates) mapped.name           = updates.name;
  if ('emoji'   in updates) mapped.emoji          = updates.emoji;
  if ('coverId' in updates) mapped.cover_photo_id = updates.coverId;

  const { error } = await _sb.from('albums').update(mapped).eq('id', id);
  if (error) console.error('앨범 업데이트 오류:', error.message);
}

async function dbDeleteAlbum(id) {
  const { error } = await _sb.from('albums').delete().eq('id', id);
  if (error) console.error('앨범 삭제 오류:', error.message);
}

// ── 댓글 CRUD ──────────────────────────────────────
async function dbInsertComment(photoId, text, author = '나') {
  const { data, error } = await _sb.from('comments').insert({
    photo_id: photoId,
    text,
    author,
  }).select().single();

  if (error) throw error;
  return commentFromDB(data);
}

async function dbDeleteComment(id) {
  const { error } = await _sb.from('comments').delete().eq('id', id);
  if (error) console.error('댓글 삭제 오류:', error.message);
}

// ── Cloudinary 업로드 ──────────────────────────────
async function uploadToCloudinary(file) {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('upload_preset', CONFIG.CLOUDINARY_UPLOAD_PRESET);
  fd.append('folder', 'folio');

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CONFIG.CLOUDINARY_CLOUD_NAME}/image/upload`,
    { method: 'POST', body: fd }
  );

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error?.message || 'Cloudinary 업로드 실패');
  }

  const data = await res.json();
  return {
    url:      data.secure_url,
    publicId: data.public_id,
    sizeMB:   parseFloat((data.bytes / 1024 / 1024).toFixed(2)),
  };
}
