const AL_ENDPOINT = 'https://graphql.anilist.co';
const searchForm = document.getElementById('searchForm');
const qInput = document.getElementById('q');
const resultsEl = document.getElementById('results');
const playerContainer = document.getElementById('playerContainer');
const playerEl = document.getElementById('player');
const closePlayer = document.getElementById('closePlayer');

searchForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const q = qInput.value.trim();
  if(!q) return;
  resultsEl.innerHTML = 'Searching…';
  try {
    const data = await anilistSearch(q);
    renderResults(data);
  } catch (err) {
    resultsEl.innerHTML = `<p style="color:#ff8a8a">Error: ${err.message}</p>`;
    console.error(err);
  }
});

async function anilistSearch(query) {
  const graphql = `
    query ($search: String) {
      Page(page: 1, perPage: 12) {
        media(search: $search, type: ANIME) {
          id
          title { romaji english native }
          coverImage { large medium color }
          description(asHtml: false)
          episodes
          status
          season
          seasonYear
          trailer { id site }
          streamingEpisodes { title thumbnail url }
          siteUrl
        }
      }
    }
  `;
  const resp = await fetch(AL_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: graphql, variables: { search: query } })
  });
  if(!resp.ok) throw new Error('AniList request failed');
  const json = await resp.json();
  return json.data.Page.media;
}

function renderResults(list) {
  if(!list || list.length === 0) {
    resultsEl.innerHTML = '<p>No results found.</p>';
    return;
  }
  resultsEl.innerHTML = '';
  list.forEach(item => {
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <img class="cover" src="${item.coverImage.large || item.coverImage.medium}" alt="${escapeHtml(item.title.romaji||item.title.english||item.title.native)}" />
      <div class="title">${escapeHtml(item.title.romaji || item.title.english || item.title.native)}</div>
      <div class="meta">${item.season ? (item.season + ' ' + (item.seasonYear||'')) : ''} • ${item.episodes ? item.episodes + ' eps' : '—'}</div>
      <div class="btn-row">
        <button class="small-btn" data-trailer='${JSON.stringify(item.trailer||null)}'>Play Trailer</button>
        <a class="small-btn" href="${item.siteUrl}" target="_blank" rel="noopener">AniList page</a>
      </div>
    `;
    const btn = card.querySelector('button[data-trailer]');
    btn.addEventListener('click', () => {
      const trailer = JSON.parse(btn.getAttribute('data-trailer'));
      openPlayer(trailer);
    });
    resultsEl.appendChild(card);
  });
}

function openPlayer(trailer) {
  playerEl.innerHTML = '';
  if(!trailer || !trailer.id) {
    playerEl.innerHTML = `<div style="padding:20px;color:#d1d7e0">No trailer available for this title.</div>`;
    playerContainer.hidden = false;
    return;
  }
  if(trailer.site && trailer.site.toLowerCase() === 'youtube') {
    const iframe = document.createElement('iframe');
    iframe.width = '100%';
    iframe.height = '100%';
    iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(trailer.id)}?autoplay=1&rel=0`;
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;
    playerEl.appendChild(iframe);
    playerContainer.hidden = false;
    return;
  }
  playerEl.innerHTML = `<div style="padding:20px">Trailer available on ${escapeHtml(trailer.site)}: ${escapeHtml(trailer.id)}</div>`;
  playerContainer.hidden = false;
}

closePlayer.addEventListener('click', () => {
  playerContainer.hidden = true;
  playerEl.innerHTML = '';
});

function escapeHtml(s='') {
  return String(s).replace(/[&<>"']/g, (m) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}
