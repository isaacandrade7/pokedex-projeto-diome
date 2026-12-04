const pokemonList = document.getElementById('pokemonList');
const loadMoreButton = document.getElementById('loadMoreButton');
const statusEl = document.getElementById('status');

const maxRecords = 151; // primeira geração
const limit = 10;
let offset = 0;

function convertPokemonToLi(pokemon) {
    return `
        <li class="pokemon ${pokemon.type}">
            <span class="number">#${String(pokemon.number).padStart(3, '0')}</span>
            <span class="name">${pokemon.name}</span>

            <div class="detail">
                <ol class="types">
                    ${pokemon.types.map((type) => `<li class="type ${type}">${type}</li>`).join('')}
                </ol>

                <img src="${pokemon.photo}" alt="${pokemon.name}" loading="lazy">
            </div>
        </li>
    `;
}

function setStatus(message, isError = false) {
    statusEl.textContent = message;
    statusEl.classList.toggle('error', isError);
}

function loadPokemonItems(offset, limit) {
    loadMoreButton.disabled = true;
    setStatus('Carregando...');

    return pokeApi.getPokemons(offset, limit)
        .then((pokemons = []) => {
            pokemonList.insertAdjacentHTML('beforeend', pokemons.map(convertPokemonToLi).join(''));
            setStatus('');
            loadMoreButton.disabled = false;
        })
        .catch((error) => {
            console.error(error);
            setStatus('Não foi possível carregar os Pokémon. Verifique sua conexão e tente de novo.', true);
            loadMoreButton.disabled = false;
        });
}

loadPokemonItems(offset, limit);

loadMoreButton.addEventListener('click', () => {
    offset += limit;
    const qtdRecordsWithNexPage = offset + limit;

    if (qtdRecordsWithNexPage >= maxRecords) {
        // Última página: ajusta o limite para não passar de 151 e remove o botão
        const newLimit = maxRecords - offset;
        loadPokemonItems(offset, newLimit).then(() => {
            loadMoreButton.parentElement.remove();
        });
    } else {
        loadPokemonItems(offset, limit);
    }
});
