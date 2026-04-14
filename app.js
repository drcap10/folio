/* ===================================================
   Folio — Photo Gallery App
=================================================== */

// ===== SAMPLE DATA =====
const SAMPLE_PHOTOS = [
  { id:1,  src:'https://picsum.photos/seed/a1/600/800',  title:'산책하는 오후',  date:'2026-04-10', tags:['일상','풍경'], albumId:1, favorite:false, size:2.1 },
  { id:2,  src:'https://picsum.photos/seed/b2/800/600',  title:'봄 벚꽃 길',     date:'2026-03-28', tags:['여행','꽃'],   albumId:1, favorite:true,  size:3.4 },
  { id:3,  src:'https://picsum.photos/seed/c3/500/700',  title:'카페에서',       date:'2026-03-15', tags:['일상','카페'], albumId:null, favorite:false, size:1.8 },
  { id:4,  src:'https://picsum.photos/seed/d4/900/600',  title:'한강 야경',      date:'2026-03-01', tags:['풍경','야경'], albumId:2, favorite:true,  size:4.2 },
  { id:5,  src:'https://picsum.photos/seed/e5/600/900',  title:'강아지 낮잠',    date:'2026-02-20', tags:['동물'],        albumId:null, favorite:false, size:2.6 },
  { id:6,  src:'https://picsum.photos/seed/f6/700/500',  title:'제주 바다',      date:'2026-02-14', tags:['여행','바다'], albumId:3, favorite:true,  size:3.9 },
  { id:7,  src:'https://picsum.photos/seed/g7/500/600',  title:'아침 커피',      date:'2026-02-10', tags:['일상'],        albumId:null, favorite:false, size:1.2 },
  { id:8,  src:'https://picsum.photos/seed/h8/800/800',  title:'노을 풍경',      date:'2026-01-25', tags:['풍경','일몰'], albumId:2, favorite:false, size:5.1 },
  { id:9,  src:'https://picsum.photos/seed/i9/600/700',  title:'친구들과 저녁',  date:'2026-01-15', tags:['사람','음식'], albumId:null, favorite:false, size:3.3 },
  { id:10, src:'https://picsum.photos/seed/j10/900/700', title:'등산 정상',      date:'2026-01-05', tags:['여행','산'],   albumId:3, favorite:true,  size:4.7 },
  { id:11, src:'https://picsum.photos/seed/k11/500/800', title:'겨울 풍경',      date:'2025-12-25', tags:['풍경','겨울'],albumId:2, favorite:false, size:2.9 },
  { id:12, src:'https://picsum.photos/seed/l12/700/600', title:'크리스마스',     date:'2025-12-24', tags:['일상'],        albumId:null, favorite:true,  size:3.1 },
  { id:13, src:'https://picsum.photos/seed/m13/600/900', title:'동생 생일',      date:'2025-11-30', tags:['사람'],        albumId:null, favorite:false, size:2.5 },
  { id:14, src:'https://picsum.photos/seed/n14/800/500', title:'공원 산책',      date:'2025-11-20', tags:['일상','풍경'],albumId:1, favorite:false, size:1.9 },
  { id:15, src:'https://picsum.photos/seed/o15/700/900', title:'가을 단풍',      date:'2025-10-15', tags:['풍경','가을'],albumId:2, favorite:true,  size:4.4 },
  { id:16, src:'https://picsum.photos/seed/p16/600/600', title:'맛집 탐방',      date:'2025-10-08', tags:['음식'],        albumId:null, favorite:false, size:2.2 },
  { id:17, src:'https://picsum.photos/seed/q17/900/600', title:'서울 야경',      date:'2025-09-20', tags:['야경','풍경'],albumId:2, favorite:false, size:5.3 },
  { id:18, src:'https://picsum.photos/seed/r18/500/700', title:'여름 수영장',    date:'2025-08-10', tags:['여행','여름'],albumId:3, favorite:true,  size:3.6 },
];

const SAMPLE_ALBUMS = [
  { id:1, name:'봄 나들이', emoji:'🌸', coverId: null },
  { id:2, name:'풍경 모음', emoji:'🌅', coverId: null },
  { id:3, name:'여행 기록', emoji:'✈️', coverId: null },
];

// ===== STATE =====
let state = {
  photos: [...SAMPLE_PHOTOS],
  albums: [...SAMPLE_ALBUMS],
  filter: 'all',
  activeYear: 'all',
  sortBy: 'date-desc',
  search: '',
  lightboxIndex: -1,
  viewMode: 'masonry',
  pendingFiles: [],
  selectedEmoji: '📷',
  nextPhotoId: 100,
  nextAlbumId: 10,
  selectMode: false,
  selectedIds: new Set(),
  comments: {},          // { photoId: [{id, text, date, author}] }
  nextCommentId: 1,
  ss: { active: false, index: 0, playing: true, speed: 4000, timer: null, progressTimer: null },
};

// ===== DB FLAG =====
let dbEnabled = false;

// ===== DOM =====
const $ = id => document.getElementById(id);

// ===== UTILS =====
function formatDate(d) {
  return new Date(d).toLocaleDateString('ko-KR', { year:'numeric', month:'long', day:'numeric' });
}
function getYear(d) { return new Date(d).getFullYear(); }

function showToast(msg, type = '') {
  const tc = $('toastContainer');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  tc.appendChild(el);
  setTimeout(() => {
    el.style.animation = 'toastOut 0.3s ease forwards';
    setTimeout(() => el.remove(), 300);
  }, 2400);
}

function getFiltered() {
  let photos = [...state.photos];
  if (state.search) {
    const q = state.search.toLowerCase();
    photos = photos.filter(p => p.title.toLowerCase().includes(q) || p.tags.some(t => t.includes(q)));
  }
  if (state.filter === 'favorites') photos = photos.filter(p => p.favorite);
  else if (state.filter.startsWith('album:')) {
    const id = parseInt(state.filter.split(':')[1]);
    photos = photos.filter(p => p.albumId === id);
  } else if (state.filter.startsWith('tag:')) {
    const tag = state.filter.split(':')[1];
    photos = photos.filter(p => p.tags.includes(tag));
  }
  if (state.activeYear !== 'all') photos = photos.filter(p => getYear(p.date) === parseInt(state.activeYear));
  if (state.sortBy === 'date-desc') photos.sort((a,b) => new Date(b.date) - new Date(a.date));
  else if (state.sortBy === 'date-asc') photos.sort((a,b) => new Date(a.date) - new Date(b.date));
  else if (state.sortBy === 'name') photos.sort((a,b) => a.title.localeCompare(b.title, 'ko'));
  return photos;
}

// ===== RENDER =====
function render() {
  renderSidebar();
  renderYearFilters();

  const filtered = getFiltered();
  $('totalBadge').textContent = state.photos.length;
  $('photoCount').textContent = filtered.length + '장';

  // Page title
  const titles = { all:'모든 사진', timeline:'타임라인', map:'지도로 보기', favorites:'즐겨찾기' };
  if (titles[state.filter]) {
    $('pageTitle').textContent = titles[state.filter];
  } else if (state.filter.startsWith('album:')) {
    const id = parseInt(state.filter.split(':')[1]);
    const a = state.albums.find(x => x.id === id);
    $('pageTitle').textContent = a ? `${a.emoji} ${a.name}` : '앨범';
  } else if (state.filter.startsWith('tag:')) {
    $('pageTitle').textContent = '#' + state.filter.split(':')[1];
  }

  const isTimeline = state.filter === 'timeline';
  const isMap = state.filter === 'map';

  $('galleryContainer').classList.toggle('hidden', isTimeline || isMap);
  $('timelineView').classList.toggle('hidden', !isTimeline);
  $('mapView').classList.toggle('hidden', !isMap);
  $('emptyState').classList.toggle('hidden', isMap || filtered.length > 0);

  if (isTimeline) renderTimeline(filtered);
  else if (!isMap) renderGallery(filtered);

  updateStorage();
}

function renderGallery(photos) {
  const grid = $('masonryGrid');
  grid.innerHTML = '';
  grid.className = 'masonry-grid'
    + (state.viewMode === 'uniform' ? ' uniform-grid' : '')
    + (state.selectMode ? ' select-mode' : '');

  photos.forEach((photo, i) => {
    const isSelected = state.selectedIds.has(photo.id);
    const card = document.createElement('div');
    card.className = 'photo-card' + (isSelected ? ' selected' : '');
    card.dataset.id = photo.id;
    card.style.animationDelay = Math.min(i * 25, 350) + 'ms';
    card.innerHTML = `
      <img src="${photo.src}" alt="${photo.title}" loading="lazy" />

      ${state.selectMode ? `
        <div class="card-checkbox">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>` : ''}

      <div class="photo-overlay">
        <div class="photo-overlay-actions">
          <button class="overlay-btn" data-action="fav" title="즐겨찾기">
            <svg width="13" height="13" viewBox="0 0 24 24"
              fill="${photo.favorite ? '#fbbf24' : 'none'}"
              stroke="${photo.favorite ? '#fbbf24' : 'white'}" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
          <button class="overlay-btn del" data-action="del" title="삭제">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              <path d="M10 11v6"/><path d="M14 11v6"/>
            </svg>
          </button>
        </div>
        <div class="photo-overlay-info">
          <div>${photo.title}</div>
          <div class="photo-date">${formatDate(photo.date)}</div>
        </div>
      </div>`;

    card.addEventListener('click', e => {
      if (state.selectMode) {
        toggleSelectPhoto(photo.id);
        return;
      }
      if (e.target.closest('[data-action="fav"]')) { toggleFav(photo.id); return; }
      if (e.target.closest('[data-action="del"]')) { deletePhoto(photo.id); return; }
      openLightbox(photos, i);
    });
    grid.appendChild(card);
  });
}

function renderTimeline(photos) {
  const view = $('timelineView');
  view.innerHTML = '';
  const groups = {};
  photos.forEach(p => {
    const d = new Date(p.date);
    const key = `${d.getFullYear()}년 ${d.getMonth()+1}월`;
    if (!groups[key]) groups[key] = [];
    groups[key].push(p);
  });
  if (!Object.keys(groups).length) {
    view.innerHTML = '<p style="text-align:center;padding:60px;color:#9ca3af">표시할 사진이 없습니다</p>';
    return;
  }
  Object.entries(groups).forEach(([month, ps]) => {
    const g = document.createElement('div');
    g.className = 'timeline-group';
    g.innerHTML = `
      <div class="timeline-header">${month}
        <span style="font-weight:400;font-size:12px;margin-left:4px">${ps.length}장</span>
      </div>
      <div class="timeline-photos"></div>`;
    const grid = g.querySelector('.timeline-photos');
    ps.forEach((p, i) => {
      const el = document.createElement('div');
      el.className = 'timeline-photo';
      el.innerHTML = `<img src="${p.src}" alt="${p.title}" loading="lazy" />`;
      el.addEventListener('click', () => openLightbox(ps, i));
      grid.appendChild(el);
    });
    view.appendChild(g);
  });
}

function renderSidebar() {
  // Albums
  const albumList = $('albumList');
  albumList.innerHTML = '';
  state.albums.forEach(album => {
    const count = state.photos.filter(p => p.albumId === album.id).length;
    const item = document.createElement('div');
    const hasCover = album.coverId && state.photos.find(p => p.id === album.coverId);
    const coverPhoto = hasCover ? state.photos.find(p => p.id === album.coverId) : null;
    item.className = 'album-item' + (state.filter === `album:${album.id}` ? ' active' : '') + (hasCover ? ' has-cover' : '');
    item.innerHTML = `
      ${coverPhoto
        ? `<div class="album-thumb"><img src="${coverPhoto.src}" alt="${album.name}" /></div>`
        : `<span class="album-emoji">${album.emoji}</span>`}
      <span class="album-name">${album.name}</span>
      <span class="album-count">${count}</span>
      <div class="album-actions">
        <button class="album-action-btn edit" title="앨범 수정" data-id="${album.id}">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </button>
        <button class="album-action-btn delete" title="앨범 삭제" data-id="${album.id}">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6"/><path d="M14 11v6"/>
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
          </svg>
        </button>
      </div>`;

    // 앨범 클릭 (수정/삭제 버튼 제외)
    item.addEventListener('click', (e) => {
      if (e.target.closest('.album-action-btn')) return;
      setFilter(`album:${album.id}`);
    });

    // 수정 버튼
    item.querySelector('.album-action-btn.edit').addEventListener('click', (e) => {
      e.stopPropagation();
      openEditAlbumModal(album.id);
    });

    // 삭제 버튼
    item.querySelector('.album-action-btn.delete').addEventListener('click', (e) => {
      e.stopPropagation();
      openDeleteAlbumConfirm(album.id);
    });

    albumList.appendChild(item);
  });

  // Tags
  const tagsList = $('tagsList');
  tagsList.innerHTML = '';
  const tags = [...new Set(state.photos.flatMap(p => p.tags))];
  tags.forEach(tag => {
    const chip = document.createElement('button');
    chip.className = 'tag-chip' + (state.filter === `tag:${tag}` ? ' active' : '');
    chip.textContent = '#' + tag;
    chip.addEventListener('click', () => setFilter(`tag:${tag}`));
    tagsList.appendChild(chip);
  });

  // Album select in upload modal
  const sel = $('uploadAlbumSelect');
  sel.innerHTML = '<option value="">앨범 없음</option>';
  state.albums.forEach(a => {
    const opt = document.createElement('option');
    opt.value = a.id;
    opt.textContent = `${a.emoji} ${a.name}`;
    sel.appendChild(opt);
  });

  // Nav active
  document.querySelectorAll('.nav-item[data-filter]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === state.filter);
  });
}

function renderYearFilters() {
  const el = $('yearFilters');
  el.innerHTML = '';
  const years = [...new Set(state.photos.map(p => getYear(p.date)))].sort((a,b) => b-a);

  const all = document.createElement('button');
  all.className = 'year-btn' + (state.activeYear === 'all' ? ' active' : '');
  all.textContent = '전체';
  all.addEventListener('click', () => { state.activeYear = 'all'; render(); });
  el.appendChild(all);

  years.forEach(y => {
    const btn = document.createElement('button');
    btn.className = 'year-btn' + (state.activeYear == y ? ' active' : '');
    btn.textContent = y + '년';
    btn.addEventListener('click', () => { state.activeYear = y; render(); });
    el.appendChild(btn);
  });
}

function updateStorage() {
  const total = state.photos.reduce((s, p) => s + (p.size || 0), 0);
  $('storageUsed').textContent = `${total.toFixed(0)} MB / 5 GB`;
  $('storageFill').style.width = Math.min((total / 5120) * 100, 100) + '%';
}

// ===== FILTER =====
function setFilter(filter) {
  state.filter = filter;
  state.activeYear = 'all';
  if (window.innerWidth < 900) $('sidebar').classList.remove('mobile-open');
  render();
}

// ===== LIGHTBOX =====
let currentPhotos = [];

function openLightbox(photos, idx) {
  currentPhotos = photos;
  state.lightboxIndex = idx;
  updateLB();
  $('lightbox').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  $('lightbox').classList.add('hidden');
  document.body.style.overflow = '';
}

function updateLB() {
  const p = currentPhotos[state.lightboxIndex];
  if (!p) return;

  // Image
  const img = $('lbImage');
  img.style.opacity = '0';
  img.src = p.src;
  img.onload = () => { img.style.opacity = '1'; };

  // Title (reset edit mode)
  $('lbTitle').textContent = p.title;
  $('lbTitleEdit').classList.add('hidden');
  $('lbEditTitleBtn').classList.remove('hidden');

  // Counter
  $('lbCounter').textContent = `${state.lightboxIndex + 1} / ${currentPhotos.length}`;

  // Meta (date, album, size only — tags shown separately)
  const album = p.albumId ? state.albums.find(a => a.id === p.albumId) : null;
  const commentCount = (state.comments[p.id] || []).length;
  $('lbMeta').innerHTML =
    `<span>📅 ${formatDate(p.date)}</span>` +
    (album ? `<span>${album.emoji} ${album.name}</span>` : '') +
    `<span>💾 ${p.size} MB</span>` +
    (commentCount > 0 ? `<span>💬 댓글 ${commentCount}</span>` : '');

  // Tags
  renderLBTags(p);

  // Favorite
  const favBtn = $('lbFavorite');
  favBtn.classList.toggle('active', p.favorite);
  const favSvg = favBtn.querySelector('svg');
  favSvg.setAttribute('fill', p.favorite ? '#fbbf24' : 'none');
  favSvg.setAttribute('stroke', p.favorite ? '#fbbf24' : 'currentColor');

  // Comment badge
  const badge = $('lbCommentBadge');
  if (commentCount > 0) {
    badge.textContent = commentCount;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }

  // Cover button: only show if photo belongs to an album
  const coverBtn = $('lbCoverBtn');
  if (p.albumId) {
    coverBtn.style.display = '';
    const isCurrentCover = album && album.coverId === p.id;
    coverBtn.classList.toggle('cover-set', isCurrentCover);
  } else {
    coverBtn.style.display = 'none';
  }

  // Nav arrows
  $('lbPrev').style.opacity = state.lightboxIndex === 0 ? '0.3' : '1';
  $('lbNext').style.opacity = state.lightboxIndex === currentPhotos.length - 1 ? '0.3' : '1';
}

// ---- TAG RENDERING IN LIGHTBOX ----
function renderLBTags(p) {
  const list = $('lbTagsList');
  list.innerHTML = '';
  (p.tags || []).forEach(tag => {
    const span = document.createElement('span');
    span.className = 'lb-tag';
    span.innerHTML = `#${tag}<button class="lb-tag-remove" data-tag="${tag}">✕</button>`;
    span.querySelector('.lb-tag-remove').addEventListener('click', () => {
      removeTag(p.id, tag);
    });
    list.appendChild(span);
  });
  // Clear tag input
  $('lbTagInput').value = '';
}

function removeTag(photoId, tag) {
  const p = state.photos.find(x => x.id === photoId);
  if (!p) return;
  p.tags = p.tags.filter(t => t !== tag);
  // also update in currentPhotos
  const cp = currentPhotos.find(x => x.id === photoId);
  if (cp) cp.tags = p.tags;
  renderLBTags(p);
  render();
  showToast(`#${tag} 태그를 삭제했습니다`);
  if (dbEnabled) dbUpdatePhoto(photoId, { tags: p.tags });
}

function addTag(photoId, tag) {
  const clean = tag.trim().replace(/^#+/, '').replace(/\s+/g, '_');
  if (!clean) return;
  const p = state.photos.find(x => x.id === photoId);
  if (!p) return;
  if (p.tags.includes(clean)) { showToast('이미 있는 태그입니다', 'error'); return; }
  if (p.tags.length >= 10) { showToast('태그는 최대 10개까지 추가할 수 있습니다', 'error'); return; }
  p.tags = [...p.tags, clean];
  const cp = currentPhotos.find(x => x.id === photoId);
  if (cp) cp.tags = p.tags;
  renderLBTags(p);
  render();
  showToast(`#${clean} 태그를 추가했습니다`, 'success');
  if (dbEnabled) dbUpdatePhoto(photoId, { tags: p.tags });
}

function lbNav(dir) {
  const next = state.lightboxIndex + dir;
  if (next >= 0 && next < currentPhotos.length) {
    state.lightboxIndex = next;
    updateLB();
  }
}

$('lbClose').addEventListener('click', closeLightbox);
$('lightboxOverlay').addEventListener('click', closeLightbox);
$('lbPrev').addEventListener('click', () => lbNav(-1));
$('lbNext').addEventListener('click', () => lbNav(1));

$('lbFavorite').addEventListener('click', () => {
  const p = currentPhotos[state.lightboxIndex];
  if (p) { toggleFav(p.id); updateLB(); }
});

$('lbDownload').addEventListener('click', () => {
  const p = currentPhotos[state.lightboxIndex];
  if (!p) return;
  const a = document.createElement('a');
  a.href = p.src; a.download = p.title + '.jpg'; a.target = '_blank'; a.click();
  showToast('다운로드를 시작합니다', 'success');
});

$('lbDelete').addEventListener('click', () => {
  const p = currentPhotos[state.lightboxIndex];
  if (!p || !confirm(`"${p.title}" 사진을 삭제하시겠어요?`)) return;
  const deletedId = p.id;
  const deletedCloudId = p.cloudinaryPublicId || null;
  state.photos = state.photos.filter(x => x.id !== p.id);
  currentPhotos = currentPhotos.filter(x => x.id !== p.id);
  if (!currentPhotos.length) { closeLightbox(); }
  else { state.lightboxIndex = Math.min(state.lightboxIndex, currentPhotos.length - 1); updateLB(); }
  render();
  showToast('사진을 삭제했습니다');
  if (dbEnabled) dbDeletePhoto(deletedId);
});

// ---- 제목 수정 ----
$('lbEditTitleBtn').addEventListener('click', () => {
  const p = currentPhotos[state.lightboxIndex];
  if (!p) return;
  $('lbTitleInput').value = p.title;
  $('lbTitle').closest('.lb-title-wrap') && null;
  $('lbTitle').style.display = 'none';
  $('lbEditTitleBtn').classList.add('hidden');
  $('lbTitleEdit').classList.remove('hidden');
  $('lbTitleInput').focus();
  $('lbTitleInput').select();
});

function saveLBTitle() {
  const p = currentPhotos[state.lightboxIndex];
  if (!p) return;
  const newTitle = $('lbTitleInput').value.trim();
  if (!newTitle) { showToast('제목을 입력해주세요', 'error'); return; }
  p.title = newTitle;
  const sp = state.photos.find(x => x.id === p.id);
  if (sp) sp.title = newTitle;
  $('lbTitle').textContent = newTitle;
  $('lbTitle').style.display = '';
  $('lbEditTitleBtn').classList.remove('hidden');
  $('lbTitleEdit').classList.add('hidden');
  render();
  showToast('제목을 수정했습니다 ✓', 'success');
  if (dbEnabled) dbUpdatePhoto(p.id, { title: newTitle });
}

$('lbTitleSave').addEventListener('click', saveLBTitle);
$('lbTitleCancel').addEventListener('click', () => {
  $('lbTitle').style.display = '';
  $('lbEditTitleBtn').classList.remove('hidden');
  $('lbTitleEdit').classList.add('hidden');
});
$('lbTitleInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') saveLBTitle();
  if (e.key === 'Escape') $('lbTitleCancel').click();
});

// ---- 태그 추가 ----
$('lbTagConfirm').addEventListener('click', () => {
  const p = currentPhotos[state.lightboxIndex];
  if (!p) return;
  addTag(p.id, $('lbTagInput').value);
});
$('lbTagInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const p = currentPhotos[state.lightboxIndex];
    if (p) addTag(p.id, $('lbTagInput').value);
  }
});

// ---- 공유 ----
$('lbShare').addEventListener('click', () => {
  const p = currentPhotos[state.lightboxIndex];
  if (!p) return;
  openShareModal(p);
});

document.addEventListener('keydown', e => {
  // Slideshow keyboard shortcuts (higher priority)
  if (!$('slideshowView').classList.contains('hidden')) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); ssAdvance(-1); return; }
    if (e.key === 'ArrowRight') { e.preventDefault(); ssAdvance(1); return; }
    if (e.key === ' ') { e.preventDefault(); state.ss.playing ? ssPause() : ssPlay(); return; }
    if (e.key === 'Escape') { ssClose(); return; }
    return;
  }
  if ($('lightbox').classList.contains('hidden')) return;
  if (e.key === 'ArrowLeft') lbNav(-1);
  if (e.key === 'ArrowRight') lbNav(1);
  if (e.key === 'Escape') closeLightbox();
});

// ===== COMMENTS =====
function renderLBComments(photoId) {
  const list = $('lbCpList');
  const comments = state.comments[photoId] || [];
  $('lbCpCount').textContent = comments.length;
  list.innerHTML = '';
  if (!comments.length) {
    list.innerHTML = '<div class="lb-cp-empty">아직 댓글이 없습니다<br/>첫 댓글을 남겨보세요!</div>';
    return;
  }
  comments.forEach(c => {
    const div = document.createElement('div');
    div.className = 'comment-item';
    div.innerHTML = `
      <div class="comment-author">${c.author}</div>
      <div class="comment-text">${c.text}</div>
      <div class="comment-date">${c.date}</div>
      <button class="comment-delete" data-cid="${c.id}">✕</button>`;
    div.querySelector('.comment-delete').addEventListener('click', () => {
      deleteComment(photoId, c.id);
    });
    list.appendChild(div);
  });
}

async function addComment(photoId, text) {
  const t = text.trim();
  if (!t) return;
  if (!state.comments[photoId]) state.comments[photoId] = [];
  $('lbCpInput').value = '';

  if (dbEnabled) {
    try {
      const saved = await dbInsertComment(photoId, t);
      state.comments[photoId].push(saved);
      renderLBComments(photoId);
      updateLB();
    } catch(e) {
      showToast('댓글 저장 실패', 'error');
    }
  } else {
    const now = new Date();
    const dateStr = now.toLocaleDateString('ko-KR', { month:'long', day:'numeric', hour:'2-digit', minute:'2-digit' });
    state.comments[photoId].push({ id: state.nextCommentId++, text: t, date: dateStr, author: '나' });
    renderLBComments(photoId);
    updateLB();
  }
}

function deleteComment(photoId, commentId) {
  if (!state.comments[photoId]) return;
  state.comments[photoId] = state.comments[photoId].filter(c => c.id !== commentId);
  renderLBComments(photoId);
  updateLB();
  if (dbEnabled) dbDeleteComment(commentId);
}

$('lbCommentBtn').addEventListener('click', () => {
  const panel = $('lbCommentsPanel');
  const p = currentPhotos[state.lightboxIndex];
  const isOpening = !panel.classList.contains('open');
  panel.classList.toggle('open');
  if (isOpening && p) renderLBComments(p.id);
});

$('lbCpClose').addEventListener('click', () => {
  $('lbCommentsPanel').classList.remove('open');
});

$('lbCpSubmit').addEventListener('click', () => {
  const p = currentPhotos[state.lightboxIndex];
  if (p) addComment(p.id, $('lbCpInput').value);
});

$('lbCpInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const p = currentPhotos[state.lightboxIndex];
    if (p) addComment(p.id, $('lbCpInput').value);
  }
});

// ===== ALBUM COVER =====
function setAlbumCover(albumId, photoId) {
  const album = state.albums.find(a => a.id === albumId);
  if (!album) return;
  album.coverId = photoId;
  $('lbCoverBtn').classList.add('cover-set');
  renderSidebar();
  showToast('앨범 커버로 설정했습니다 ✓', 'success');
  if (dbEnabled) dbUpdateAlbum(albumId, { coverId: photoId });
}

$('lbCoverBtn').addEventListener('click', () => {
  const p = currentPhotos[state.lightboxIndex];
  if (!p || !p.albumId) return;
  setAlbumCover(p.albumId, p.id);
});

// ===== SLIDESHOW =====
let ssPhotos = [];

function openSlideshow(photos, startIndex) {
  if (!photos.length) { showToast('표시할 사진이 없습니다', 'error'); return; }
  ssPhotos = photos;
  state.ss.index = startIndex || 0;
  state.ss.playing = true;
  state.ss.speed = parseInt($('ssSpeed').value) || 4000;
  $('slideshowView').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  ssUpdateUI();
  ssPlay();
}

function ssClose() {
  ssPause();
  $('slideshowView').classList.add('hidden');
  document.body.style.overflow = '';
  state.ss.active = false;
  // Reset progress bar
  const fill = $('ssProgressFill');
  fill.style.transition = 'none';
  fill.style.width = '0%';
}

function ssUpdateUI() {
  const p = ssPhotos[state.ss.index];
  if (!p) return;
  const img = $('ssImg');
  img.style.opacity = '0';
  img.src = p.src;
  img.onload = () => { img.style.opacity = '1'; };
  $('ssTitle').textContent = p.title;
  const album = p.albumId ? state.albums.find(a => a.id === p.albumId) : null;
  $('ssCaptionMeta').textContent = formatDate(p.date) + (album ? ` · ${album.emoji} ${album.name}` : '');
  $('ssCounter').textContent = `${state.ss.index + 1} / ${ssPhotos.length}`;
  $('ssPrev').disabled = state.ss.index === 0;
  $('ssNext').disabled = state.ss.index === ssPhotos.length - 1;
}

function ssAdvance(dir) {
  const wasPlaying = state.ss.playing;
  ssPause();
  const next = state.ss.index + dir;
  if (next >= 0 && next < ssPhotos.length) {
    state.ss.index = next;
    ssUpdateUI();
    if (wasPlaying) {
      state.ss.playing = true; // restore before ssPlay sets it
      ssPlay();
    }
  }
}

function ssPlay() {
  state.ss.playing = true;
  updateSsPausePlayBtn();
  ssStartProgress();
  clearTimeout(state.ss.timer);
  state.ss.timer = setTimeout(() => {
    if (!state.ss.playing) return;
    if (state.ss.index < ssPhotos.length - 1) {
      state.ss.index++;
    } else {
      // Loop back to start
      state.ss.index = 0;
    }
    ssUpdateUI();
    ssPlay();
  }, state.ss.speed);
}

function ssPause() {
  state.ss.playing = false;
  clearTimeout(state.ss.timer);
  clearTimeout(state.ss.progressTimer);
  updateSsPausePlayBtn();
  // Freeze progress bar
  const fill = $('ssProgressFill');
  const computed = getComputedStyle(fill).width;
  fill.style.transition = 'none';
  fill.style.width = computed;
}

function ssStartProgress() {
  const fill = $('ssProgressFill');
  // Reset without transition
  fill.style.transition = 'none';
  fill.style.width = '0%';
  // Force reflow then animate
  clearTimeout(state.ss.progressTimer);
  state.ss.progressTimer = setTimeout(() => {
    fill.style.transition = `width ${state.ss.speed}ms linear`;
    fill.style.width = '100%';
  }, 30);
}

function updateSsPausePlayBtn() {
  const icon = $('ssPausePlayIcon');
  if (state.ss.playing) {
    // Show pause icon
    icon.innerHTML = '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>';
  } else {
    // Show play icon
    icon.innerHTML = '<polygon points="5 3 19 12 5 21 5 3"/>';
    icon.setAttribute('fill', 'currentColor');
  }
}

$('ssClose').addEventListener('click', ssClose);

$('ssPrev').addEventListener('click', () => {
  ssAdvance(-1);
});

$('ssNext').addEventListener('click', () => {
  ssAdvance(1);
});

$('ssPausePlay').addEventListener('click', () => {
  if (state.ss.playing) ssPause();
  else ssPlay();
});

$('ssSpeed').addEventListener('change', e => {
  state.ss.speed = parseInt(e.target.value);
  if (state.ss.playing) {
    ssPause();
    ssPlay();
  }
});

$('slideshowBtn').addEventListener('click', () => {
  openSlideshow(getFiltered(), 0);
});

$('lbSlideshowBtn').addEventListener('click', () => {
  const idx = state.lightboxIndex;
  closeLightbox();
  openSlideshow(currentPhotos, idx);
});

// Touch swipe
let txStart = 0;
$('lightbox').addEventListener('touchstart', e => { txStart = e.touches[0].clientX; }, { passive: true });
$('lightbox').addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - txStart;
  if (Math.abs(dx) > 50) lbNav(dx < 0 ? 1 : -1);
}, { passive: true });

// ===== SHARE MODAL =====
function openShareModal(photo) {
  $('shareThumb').src = photo.src;
  $('sharePhotoTitle').textContent = photo.title;
  const shareUrl = `${location.href.split('?')[0]}?photo=${photo.id}`;
  $('shareLinkInput').value = shareUrl;
  $('shareModal').classList.remove('hidden');
}

function closeShareModal() {
  $('shareModal').classList.add('hidden');
}

$('shareModalClose').addEventListener('click', closeShareModal);
$('shareModalOverlay').addEventListener('click', closeShareModal);

// 카카오톡
$('shareKakao').addEventListener('click', () => {
  const p = currentPhotos[state.lightboxIndex];
  if (!p) return;
  const url = `${location.href.split('?')[0]}?photo=${p.id}`;
  // 카카오 SDK가 없으면 Web Share API 또는 링크 복사
  if (navigator.share) {
    navigator.share({ title: p.title, text: `📷 ${p.title} - Folio 갤러리`, url })
      .then(() => { closeShareModal(); showToast('카카오톡으로 공유했습니다 ✓', 'success'); })
      .catch(() => {});
  } else {
    copyToClipboard(url);
    showToast('링크를 복사했습니다. 카카오톡에 붙여넣기 하세요 📋', 'success');
    closeShareModal();
  }
});

// 인스타그램
$('shareInsta').addEventListener('click', () => {
  const p = currentPhotos[state.lightboxIndex];
  if (!p) return;
  // 인스타그램은 직접 URL 공유를 지원하지 않으므로 이미지/링크 복사 안내
  copyToClipboard(p.src);
  showToast('이미지 링크를 복사했습니다. 인스타그램 앱에서 업로드하세요 📸', 'success');
  closeShareModal();
  // 약간의 딜레이 후 instagram.com 오픈 (선택사항)
  setTimeout(() => window.open('https://www.instagram.com/', '_blank'), 800);
});

// 문자(SMS)
$('shareSms').addEventListener('click', () => {
  const p = currentPhotos[state.lightboxIndex];
  if (!p) return;
  const url = `${location.href.split('?')[0]}?photo=${p.id}`;
  const body = encodeURIComponent(`📷 ${p.title}\n${url}`);
  window.open(`sms:?&body=${body}`, '_self');
  closeShareModal();
  showToast('문자 앱을 열었습니다 💬', 'success');
});

// 링크 복사 (버튼)
$('shareCopy').addEventListener('click', () => {
  const url = $('shareLinkInput').value;
  copyToClipboard(url);
  showToast('링크를 복사했습니다 ✓', 'success');
  closeShareModal();
});

// 하단 링크 복사 버튼
$('shareLinkCopyBtn').addEventListener('click', () => {
  copyToClipboard($('shareLinkInput').value);
  $('shareLinkCopyBtn').textContent = '✓ 복사됨';
  setTimeout(() => { $('shareLinkCopyBtn').textContent = '복사'; }, 1800);
  showToast('링크를 복사했습니다 ✓', 'success');
});

function copyToClipboard(text) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.cssText = 'position:fixed;opacity:0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  ta.remove();
}

// ===== 사진 삭제 (단건) =====
function deletePhoto(photoId) {
  const p = state.photos.find(x => x.id === photoId);
  if (!p) return;
  if (!confirm(`"${p.title}" 사진을 삭제할까요?`)) return;
  state.photos = state.photos.filter(x => x.id !== photoId);
  render();
  showToast('사진을 삭제했습니다');
  if (dbEnabled) dbDeletePhoto(photoId);
}

// ===== 선택 모드 =====
function toggleSelectMode(on) {
  state.selectMode = on;
  state.selectedIds = new Set();
  $('selectModeBtn').classList.toggle('active', on);
  $('bulkActionBar').classList.toggle('hidden', !on);
  updateBulkBar();
  render();
}

function toggleSelectPhoto(photoId) {
  if (state.selectedIds.has(photoId)) {
    state.selectedIds.delete(photoId);
  } else {
    state.selectedIds.add(photoId);
  }
  // 카드 UI만 빠르게 업데이트 (전체 re-render 없이)
  const card = document.querySelector(`.photo-card[data-id="${photoId}"]`);
  if (card) {
    card.classList.toggle('selected', state.selectedIds.has(photoId));
  }
  updateBulkBar();
}

function updateBulkBar() {
  const n = state.selectedIds.size;
  $('bulkCount').textContent = n > 0 ? `${n}장 선택됨` : '사진을 선택하세요';
  $('bulkDelete').disabled = n === 0;
  $('bulkSelectAll').textContent =
    state.selectedIds.size === getFiltered().length ? '선택 해제' : '전체 선택';
}

// 선택 모드 버튼
$('selectModeBtn').addEventListener('click', () => {
  toggleSelectMode(!state.selectMode);
});

// 전체 선택 / 전체 해제
$('bulkSelectAll').addEventListener('click', () => {
  const filtered = getFiltered();
  if (state.selectedIds.size === filtered.length) {
    // 전체 해제
    state.selectedIds = new Set();
  } else {
    // 전체 선택
    state.selectedIds = new Set(filtered.map(p => p.id));
  }
  render();
  updateBulkBar();
});

// 일괄 삭제
$('bulkDelete').addEventListener('click', () => {
  const n = state.selectedIds.size;
  if (n === 0) return;
  if (!confirm(`선택한 사진 ${n}장을 모두 삭제할까요?\n이 작업은 되돌릴 수 없습니다.`)) return;
  const deletedIds = [...state.selectedIds];
  state.photos = state.photos.filter(p => !state.selectedIds.has(p.id));
  toggleSelectMode(false);
  showToast(`사진 ${n}장을 삭제했습니다`, 'success');
  if (dbEnabled) deletedIds.forEach(id => dbDeletePhoto(id));
});

// 선택 취소
$('bulkCancel').addEventListener('click', () => {
  toggleSelectMode(false);
});

// ===== FAVORITES =====
function toggleFav(id) {
  const p = state.photos.find(x => x.id === id);
  if (!p) return;
  p.favorite = !p.favorite;
  render();
  showToast(p.favorite ? '즐겨찾기에 추가했습니다 ⭐' : '즐겨찾기에서 제거했습니다');
  if (dbEnabled) dbUpdatePhoto(id, { favorite: p.favorite });
}

// ===== UPLOAD =====
$('uploadBtn').addEventListener('click', () => {
  state.pendingFiles = [];
  $('uploadPreview').innerHTML = '';
  $('confirmUpload').disabled = true;
  $('uploadModal').classList.remove('hidden');
});

function closeUpload() {
  $('uploadModal').classList.add('hidden');
  state.pendingFiles = [];
  $('uploadPreview').innerHTML = '';
  $('confirmUpload').disabled = true;
}
$('modalClose').addEventListener('click', closeUpload);
$('modalOverlay').addEventListener('click', closeUpload);
$('cancelUpload').addEventListener('click', closeUpload);

const dz = $('dropZone');
dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('dragover'); });
dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('dragover'); handleFiles([...e.dataTransfer.files]); });
$('fileInput').addEventListener('change', e => handleFiles([...e.target.files]));

function handleFiles(files) {
  const imgs = files.filter(f => f.type.startsWith('image/'));
  if (!imgs.length) { showToast('이미지 파일만 업로드할 수 있습니다', 'error'); return; }
  imgs.forEach(file => {
    const reader = new FileReader();
    reader.onload = e => {
      const obj = { file, dataUrl: e.target.result, name: file.name.replace(/\.[^.]+$/, '') };
      state.pendingFiles.push(obj);
      addThumb(obj);
      $('confirmUpload').disabled = false;
    };
    reader.readAsDataURL(file);
  });
}

function addThumb(obj) {
  const div = document.createElement('div');
  div.className = 'preview-thumb';
  div.innerHTML = `<img src="${obj.dataUrl}" /><button class="preview-remove">✕</button>`;
  div.querySelector('.preview-remove').addEventListener('click', () => {
    state.pendingFiles = state.pendingFiles.filter(f => f !== obj);
    div.remove();
    if (!state.pendingFiles.length) $('confirmUpload').disabled = true;
  });
  $('uploadPreview').appendChild(div);
}

$('confirmUpload').addEventListener('click', async () => {
  if (!state.pendingFiles.length) return;
  const albumId = $('uploadAlbumSelect').value ? parseInt($('uploadAlbumSelect').value) : null;
  const today = new Date().toISOString().split('T')[0];
  const files = [...state.pendingFiles];
  const count = files.length;

  if (dbEnabled) {
    // Cloudinary → Supabase 순서로 저장
    closeUpload();
    showToast(`${count}장 업로드 중...`);
    let done = 0;
    for (const obj of files) {
      try {
        const { url, publicId, sizeMB } = await uploadToCloudinary(obj.file);
        const photoData = {
          src: url, cloudinaryPublicId: publicId,
          title: obj.name, date: today, tags: [], albumId, favorite: false, size: sizeMB,
        };
        const saved = await dbInsertPhoto(photoData);
        state.photos.unshift(saved);
        done++;
        render();
      } catch (e) {
        showToast(`업로드 실패: ${obj.name}`, 'error');
        console.error(e);
      }
    }
    if (done > 0) showToast(`${done}장의 사진을 저장했습니다 ✓`, 'success');
  } else {
    // DB 없음 — 로컬 메모리에만 저장
    files.forEach(obj => {
      state.photos.unshift({
        id: state.nextPhotoId++, src: obj.dataUrl, title: obj.name,
        date: today, tags: [], albumId, favorite: false,
        size: parseFloat((obj.file.size / 1024 / 1024).toFixed(1)),
      });
    });
    closeUpload();
    render();
    showToast(`${count}장의 사진을 업로드했습니다 ✓`, 'success');
  }
});

// ===== ALBUMS =====
let albumEditingId = null; // null = 새 앨범, number = 수정 중인 앨범 id

// 새 앨범 만들기
$('addAlbumBtn').addEventListener('click', () => {
  albumEditingId = null;
  $('albumModalTitle').textContent = '새 앨범 만들기';
  $('albumNameInput').value = '';
  $('confirmAlbum').textContent = '만들기';
  $('deleteAlbumBtn').classList.add('hidden');
  $('albumDeleteConfirm').classList.remove('show');
  state.selectedEmoji = '📷';
  renderEmoji();
  $('albumModal').classList.remove('hidden');
  setTimeout(() => $('albumNameInput').focus(), 120);
});

// 앨범 수정 모달 열기
function openEditAlbumModal(albumId) {
  const album = state.albums.find(a => a.id === albumId);
  if (!album) return;
  albumEditingId = albumId;
  $('albumModalTitle').textContent = '앨범 수정';
  $('albumNameInput').value = album.name;
  $('confirmAlbum').textContent = '저장';
  $('deleteAlbumBtn').classList.remove('hidden');
  $('albumDeleteConfirm').classList.remove('show');
  state.selectedEmoji = album.emoji;
  renderEmoji();
  $('albumModal').classList.remove('hidden');
  setTimeout(() => { $('albumNameInput').focus(); $('albumNameInput').select(); }, 120);
}

// 앨범 삭제 확인 표시
function openDeleteAlbumConfirm(albumId) {
  const album = state.albums.find(a => a.id === albumId);
  if (!album) return;
  // 삭제 확인을 수정 모달 내에서 보여주기
  openEditAlbumModal(albumId);
  const photoCount = state.photos.filter(p => p.albumId === albumId).length;
  const msg = photoCount > 0
    ? `⚠️ "${album.name}" 앨범을 삭제하면 이 앨범의 사진 <strong>${photoCount}장</strong>은 앨범 없음으로 이동됩니다. 계속하시겠어요?`
    : `⚠️ "${album.name}" 앨범을 삭제합니다. 계속하시겠어요?`;
  const box = $('albumDeleteConfirm');
  box.innerHTML = msg;
  box.classList.add('show');
}

function closeAlbum() {
  $('albumModal').classList.add('hidden');
  albumEditingId = null;
  $('albumDeleteConfirm').classList.remove('show');
  // 삭제 버튼 상태 초기화
  const delBtn = $('deleteAlbumBtn');
  delBtn.textContent = '앨범 삭제';
  delBtn.style.background = '';
  delBtn.style.color = '';
}
$('albumModalClose').addEventListener('click', closeAlbum);
$('albumModalOverlay').addEventListener('click', closeAlbum);
$('cancelAlbum').addEventListener('click', closeAlbum);

function renderEmoji() {
  const emojis = ['📷','🌅','🏖','🏔','🎉','🍜','👨‍👩‍👧','🐶','🌸','🎸','✈️','🏠'];
  const c = $('emojiOptions');
  c.innerHTML = '';
  emojis.forEach(em => {
    const span = document.createElement('span');
    span.textContent = em;
    if (em === state.selectedEmoji) span.classList.add('selected');
    span.addEventListener('click', () => { state.selectedEmoji = em; renderEmoji(); });
    c.appendChild(span);
  });
}

// 만들기 / 저장
$('confirmAlbum').addEventListener('click', () => {
  const name = $('albumNameInput').value.trim();
  if (!name) { showToast('앨범 이름을 입력해주세요', 'error'); return; }

  if (albumEditingId !== null) {
    // 수정 모드
    const album = state.albums.find(a => a.id === albumEditingId);
    if (album) {
      album.name = name;
      album.emoji = state.selectedEmoji;
      closeAlbum();
      render();
      showToast(`앨범 이름을 "${name}"(으)로 수정했습니다 ✓`, 'success');
      if (dbEnabled) dbUpdateAlbum(album.id, { name, emoji: state.selectedEmoji });
    }
  } else {
    // 새 앨범
    if (dbEnabled) {
      dbInsertAlbum({ name, emoji: state.selectedEmoji }).then(saved => {
        state.albums.push(saved);
        render();
      }).catch(e => showToast('앨범 저장 실패', 'error'));
    } else {
      state.albums.push({ id: state.nextAlbumId++, name, emoji: state.selectedEmoji, coverId: null });
    }
    closeAlbum();
    render();
    showToast(`"${name}" 앨범을 만들었습니다 ✓`, 'success');
  }
});

// 앨범 삭제 (2단계 확인)
$('deleteAlbumBtn').addEventListener('click', () => {
  if (albumEditingId === null) return;
  const album = state.albums.find(a => a.id === albumEditingId);
  if (!album) return;

  const confirmBox = $('albumDeleteConfirm');

  // 1단계: 경고 메시지 표시
  if (!confirmBox.classList.contains('show')) {
    const photoCount = state.photos.filter(p => p.albumId === albumEditingId).length;
    const msg = photoCount > 0
      ? `⚠️ "${album.name}" 앨범을 삭제하면 이 앨범의 사진 <strong>${photoCount}장</strong>은 앨범 없음으로 이동됩니다. 정말 삭제할까요?`
      : `⚠️ "${album.name}" 앨범을 삭제합니다. 정말 삭제할까요?`;
    confirmBox.innerHTML = msg;
    confirmBox.classList.add('show');
    $('deleteAlbumBtn').textContent = '네, 삭제합니다';
    $('deleteAlbumBtn').style.background = 'var(--danger)';
    $('deleteAlbumBtn').style.color = 'white';
    return;
  }

  // 2단계: 실제 삭제 실행
  const deletingAlbumId = albumEditingId;
  state.photos.forEach(p => { if (p.albumId === deletingAlbumId) p.albumId = null; });
  state.albums = state.albums.filter(a => a.id !== deletingAlbumId);
  if (state.filter === `album:${deletingAlbumId}`) setFilter('all');

  closeAlbum();
  render();
  showToast(`"${album.name}" 앨범을 삭제했습니다`);
  if (dbEnabled) dbDeleteAlbum(deletingAlbumId);
});

// ===== SIDEBAR TOGGLE =====
$('sidebarToggle').addEventListener('click', () => {
  if (window.innerWidth < 900) {
    $('sidebar').classList.toggle('mobile-open');
  } else {
    const sb = $('sidebar');
    const mc = $('mainContent');
    const collapsed = sb.classList.toggle('collapsed');
    mc.classList.toggle('expanded', collapsed);
  }
});

// ===== SEARCH =====
let searchTimer;
$('searchInput').addEventListener('input', e => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => { state.search = e.target.value.trim(); render(); }, 250);
});

// ===== SORT =====
$('sortSelect').addEventListener('change', e => { state.sortBy = e.target.value; render(); });

// ===== VIEW TOGGLE =====
$('viewToggle').addEventListener('click', () => {
  state.viewMode = state.viewMode === 'masonry' ? 'uniform' : 'masonry';
  render();
  showToast(state.viewMode === 'masonry' ? 'Masonry 그리드로 전환' : '균등 그리드로 전환');
});

// ===== NAV =====
document.querySelectorAll('.nav-item[data-filter]').forEach(btn => {
  btn.addEventListener('click', () => setFilter(btn.dataset.filter));
});

// ===== INIT =====
renderEmoji();

async function initApp() {
  const overlay = $('loadingOverlay');
  const statusBadge = $('dbStatus');

  // 안전망: 8초 안에 무조건 로딩 해제
  const safetyTimer = setTimeout(() => {
    overlay.classList.add('fade-out');
    setTimeout(() => overlay.classList.add('hidden'), 420);
    render();
  }, 8000);

  try {
    // DB 연결 시도
    if (isConfigured()) {
      $('loadingMsg').textContent = 'DB에 연결하는 중...';
      dbEnabled = await initDB();
    }

    if (dbEnabled) {
      // DB에서 데이터 로드
      $('loadingMsg').textContent = '사진을 불러오는 중...';
      try {
        const { photos, albums, comments } = await dbLoadAll();
        state.photos   = photos;
        state.albums   = albums;
        state.comments = comments;
      } catch(e) {
        console.error('DB 로드 실패:', e);
        showToast('데이터 로드에 실패했습니다. 로컬 모드로 전환합니다.', 'error');
        dbEnabled = false;
      }
    }
  } catch(e) {
    console.error('initApp 오류:', e);
    dbEnabled = false;
  }

  clearTimeout(safetyTimer);

  // 로딩 오버레이 숨기기
  overlay.classList.add('fade-out');
  setTimeout(() => overlay.classList.add('hidden'), 420);

  // DB 상태 배지
  statusBadge.classList.remove('hidden');
  if (dbEnabled) {
    statusBadge.className = 'db-status online';
    statusBadge.textContent = '클라우드 저장 중';
    setTimeout(() => { statusBadge.style.opacity = '0'; }, 4000);
    setTimeout(() => { statusBadge.style.opacity = ''; statusBadge.style.display = 'none'; }, 4500);
  } else {
    statusBadge.className = 'db-status offline';
    statusBadge.textContent = '로컬 모드 (새로고침하면 초기화)';
  }

  render();
}

initApp();
