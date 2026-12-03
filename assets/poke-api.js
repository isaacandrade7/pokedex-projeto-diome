const pokeApi = {};

// Converte o JSON detalhado da PokéAPI para o nosso modelo Pokemon
function convertPokeApiDetailToPokemon(pokeDetail) {
    const pokemon = new Pokemon();
    pokemon.number = pokeDetail.id;
    pokemon.name = pokeDetail.name;

    pokemon.types = pokeDetail.types.map((typeSlot) => typeSlot.type.name);
    const [type] = pokemon.types;
    pokemon.type = type;

    pokemon.photo =
        pokeDetail.sprites.other.dream_world.front_default ||
        pokeDetail.sprites.other['official-artwork'].front_default ||
        pokeDetail.sprites.front_default;

    return pokemon;
}

// Busca os detalhes de um Pokémon a partir da URL retornada na listagem
pokeApi.getPokemonDetail = (pokemon) => {
    return fetch(pokemon.url)
        .then((response) => response.json())
        .then(convertPokeApiDetailToPokemon);
};

// Lista paginada: busca a lista e depois os detalhes de cada item em paralelo
pokeApi.getPokemons = (offset = 0, limit = 10) => {
    const url = `https://pokeapi.co/api/v2/pokemon?offset=${offset}&limit=${limit}`;

    return fetch(url)
        .then((response) => {
            if (!response.ok) throw new Error(`Erro ${response.status} ao consultar a PokéAPI`);
            return response.json();
        })
        .then((jsonBody) => jsonBody.results)
        .then((pokemons) => pokemons.map(pokeApi.getPokemonDetail))
        .then((detailRequests) => Promise.all(detailRequests));
};
