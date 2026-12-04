# Pokédex

Desafio de Projeto da DIO: uma Pokédex feita com HTML, CSS e JavaScript puro, consumindo a [PokéAPI](https://pokeapi.co/).

## O que tem
- Lista dos 151 primeiros Pokémon com número, nome, tipos e imagem
- Cor do card e das etiquetas de acordo com o tipo
- Botão "Carregar mais" (paginação de 10 em 10)
- Busca por nome ou número e filtro por tipo (podem ser combinados)
- Detalhes ao clicar no card (altura, peso, habilidades e atributos base)
- Layout responsivo (1 a 4 colunas)
- Tratamento de erro e estado de carregamento

## Como rodar
Abra o `index.html` no navegador (ou use a extensão Live Server do VS Code).

## Estrutura
```
index.html
assets/
  css/global.css, pokedex.css
  js/pokemon-model.js, poke-api.js, main.js
```

## Publicar no GitHub Pages
Settings > Pages > Branch `main` / pasta `/ (root)`.
