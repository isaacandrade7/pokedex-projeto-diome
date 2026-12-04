const pokeApi = {};
const API = 'https://pokeapi.co/api/v2';
const MAX_POKEMON = 151;

const cache = new Map(); // guarda as requisições; remove em caso de erro para permitir nova tentativa

function cachedJson(url, transform = (data) => data) {
    if (!cache.has(url)) {
        const request = fetch(url)
            .then((response) => {
                if (!response.ok) throw new Error(`Erro ${response.status} ao consultar a PokéAPI`);
                return response.json();
            })
            .then(transform)
            .catch((error) => { cache.delete(url); throw error; });
        cache.set(url, request);
    }
    return cache.get(url);
}

const idFromUrl = (url) => Number(url.split('/').filter(Boolean).pop());

function convertPokeApiDetailToPokemon(d) {
    const pokemon = new Pokemon();
    pokemon.number = d.id;
    pokemon.name = d.name;
    pokemon.types = d.types.map((slot) => slot.type.name);
    pokemon.type = pokemon.types[0];
    pokemon.photo = d.sprites.other?.dream_world?.front_default
        || d.sprites.other?.['official-artwork']?.front_default
        || d.sprites.front_default;
    pokemon.height = d.height / 10; // dm -> m
    pokemon.weight = d.weight / 10; // hg -> kg
    pokemon.abilities = d.abilities.map((a) => a.ability.name);
    pokemon.stats = d.stats.map((s) => ({ name: s.stat.name, value: s.base_stat }));
    return pokemon;
}

// Lista leve (id, nome, url) dos 151 Pokémon: base da busca e dos filtros
pokeApi.getPokemonIndex = () =>
    cachedJson(`${API}/pokemon?limit=${MAX_POKEMON}&offset=0`, (data) =>
        data.results.map((p) => ({ id: idFromUrl(p.url), name: p.name, url: p.url })));

// Conjunto de ids de um tipo
pokeApi.getIdsByType = (type) =>
    cachedJson(`${API}/type/${type}`, (data) =>
        new Set(data.pokemon.map((p) => idFromUrl(p.pokemon.url))));

pokeApi.getPokemonDetail = (entry) => cachedJson(entry.url, convertPokeApiDetailToPokemon);
