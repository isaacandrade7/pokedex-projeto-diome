const pokemonList = document.getElementById('pokemonList');
const loadMoreButton = document.getElementById('loadMoreButton');
const statusEl = document.getElementById('status');
const searchInput = document.getElementById('searchInput');
const typeFilters = document.getElementById('typeFilters');
const modal = document.getElementById('pokemonModal');

const limit = 10;
const TYPES = ['normal', 'fire', 'water', 'grass', 'electric', 'ice', 'fighting', 'poison', 'ground',
    'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'];
const STAT_LABELS = { hp: 'HP', attack: 'Ataque', defense: 'Defesa', 'special-attack': 'Ataque Esp.',
    'special-defense': 'Defesa Esp.', speed: 'Velocidade' };

const state = { index: [], results: [], shown: 0, query: '', type: '', token: 0 };
const loaded = new Map(); // id -> Pokemon já exibido (usado no modal)
let retryAction = null;

const pad = (n) => String(n).padStart(3, '0');
const clean = (s) => s.replace(/-/g, ' ');
const fmt = (n) => n.toLocaleString('pt-BR');

function setStatus(message, isError = false) {
    statusEl.textContent = message;
    statusEl.classList.toggle('error', isError);
}

function setBusy() {
    retryAction = null;
    loadMoreButton.disabled = true;
    setStatus('Carregando...');
}

function showError(action) {
    console.error('Falha ao carregar');
    retryAction = action;
    setStatus('Não foi possível carregar os Pokémon. Verifique sua conexão.', true);
    loadMoreButton.textContent = 'Tentar novamente';
    loadMoreButton.hidden = false;
    loadMoreButton.disabled = false;
}

function updateControls() {
    const total = state.results.length;
    loadMoreButton.textContent = 'Carregar mais';
    loadMoreButton.hidden = state.shown >= total;
    loadMoreButton.disabled = false;
    setStatus(total ? `Mostrando ${state.shown} de ${total}` : 'Nenhum Pokémon encontrado.');
}

function convertPokemonToLi(p) {
    return `
        <li class="pokemon ${p.type}">
            <div class="pokemon-card" role="button" tabindex="0" data-id="${p.number}"
                 aria-label="Ver detalhes de ${p.name}">
                <span class="number">#${pad(p.number)}</span>
                <span class="name">${p.name}</span>
                <div class="detail">
                    <ol class="types">
                        ${p.types.map((t) => `<li class="type ${t}">${t}</li>`).join('')}
                    </ol>
                    <img src="${p.photo}" alt="${p.name}" loading="lazy">
                </div>
            </div>
        </li>`;
}

async function loadNextPage(token) {
    setBusy();
    try {
        const slice = state.results.slice(state.shown, state.shown + limit);
        const pokemons = await Promise.all(slice.map(pokeApi.getPokemonDetail));
        if (token !== state.token) return; // filtro mudou enquanto carregava
        pokemons.forEach((p) => loaded.set(p.number, p));
        pokemonList.insertAdjacentHTML('beforeend', pokemons.map(convertPokemonToLi).join(''));
        state.shown += slice.length;
        updateControls();
    } catch (error) {
        if (token === state.token) showError(() => loadNextPage(token));
    }
}

function matches(entry, q) {
    return /^\d+$/.test(q) ? entry.id === Number(q) : entry.name.includes(q);
}

async function applyFilters() {
    if (!state.index.length) return init();
    const token = ++state.token;
    setBusy();
    try {
        let entries = state.index;
        if (state.type) {
            const ids = await pokeApi.getIdsByType(state.type);
            if (token !== state.token) return;
            entries = entries.filter((e) => ids.has(e.id));
        }
        const q = state.query.trim().toLowerCase().replace(/^#/, '').replace(/\s+/g, '-');
        if (q) entries = entries.filter((e) => matches(e, q));
        state.results = entries;
        state.shown = 0;
        pokemonList.innerHTML = '';
        await loadNextPage(token);
    } catch (error) {
        if (token === state.token) showError(applyFilters);
    }
}

async function init() {
    setBusy();
    try {
        state.index = await pokeApi.getPokemonIndex();
        applyFilters();
    } catch (error) {
        showError(init);
    }
}

/* ---------- Busca e filtro por tipo ---------- */
let debounce;
searchInput.addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => { state.query = searchInput.value; applyFilters(); }, 250);
});

typeFilters.innerHTML = [''].concat(TYPES).map((t) =>
    `<button type="button" class="chip ${t}" data-type="${t}" aria-pressed="${t === ''}">${t || 'Todos'}</button>`).join('');

typeFilters.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-type]');
    if (!chip || chip.dataset.type === state.type) return;
    state.type = chip.dataset.type;
    typeFilters.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', c === chip));
    applyFilters();
});

loadMoreButton.addEventListener('click', () => {
    if (retryAction) return retryAction();
    loadNextPage(state.token);
});

/* ---------- Detalhes (modal) ---------- */
function openModal(p) {
    modal.className = `modal ${p.type}`;
    modal.innerHTML = `
        <div class="modal-header">
            <button type="button" class="modal-close" data-close aria-label="Fechar">&times;</button>
            <img src="${p.photo}" alt="${p.name}">
            <span class="modal-number">#${pad(p.number)}</span>
            <h2 id="modalTitle">${p.name}</h2>
            <ol class="types">${p.types.map((t) => `<li class="type ${t}">${t}</li>`).join('')}</ol>
        </div>
        <div class="modal-body">
            <dl class="info">
                <div><dt>Altura</dt><dd>${fmt(p.height)} m</dd></div>
                <div><dt>Peso</dt><dd>${fmt(p.weight)} kg</dd></div>
                <div class="wide"><dt>Habilidades</dt><dd>${p.abilities.map(clean).join(', ')}</dd></div>
            </dl>
            <h3>Atributos base</h3>
            <ul class="stats">
                ${p.stats.map((s) => `
                <li><span>${STAT_LABELS[s.name] || clean(s.name)}</span>
                    <span class="stat-value">${s.value}</span>
                    <span class="stat-bar" aria-hidden="true"><span style="width:${Math.min(s.value / 255 * 100, 100)}%"></span></span>
                </li>`).join('')}
            </ul>
        </div>`;
    modal.showModal ? modal.showModal() : modal.setAttribute('open', '');
}

function openFromCard(card) {
    const p = loaded.get(Number(card.dataset.id));
    if (p) openModal(p);
}

pokemonList.addEventListener('click', (e) => {
    const card = e.target.closest('.pokemon-card');
    if (card) openFromCard(card);
});

pokemonList.addEventListener('keydown', (e) => {
    const card = e.target.closest('.pokemon-card');
    if (card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openFromCard(card); }
});

modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.closest('[data-close]')) modal.close();
});

init();
