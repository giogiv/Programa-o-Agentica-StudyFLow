# Jogo da memória

Jogo de memória para navegador, feito com HTML, CSS e JavaScript sem dependências externas. As cartas usam imagens SVG locais.

## Como jogar

1. Abra `index.html` em um navegador de computador.
2. Escolha um nível: Fácil (3 pares), Médio (5 pares) ou Difícil (7 pares).
3. Vire duas cartas por tentativa. Pares iguais ficam abertos; pares diferentes fecham depois de 2 segundos.
4. Encontre todos os pares para ver o total de tentativas.

Durante uma partida incompleta, **Voltar ao início** pede confirmação antes de descartá-la.

## Executar os testes

Com Node.js 22 ou mais novo, rode na pasta do projeto:

```powershell
node --test
```

Não é necessário instalar pacotes, iniciar um servidor ou ter conexão com a internet para jogar.

## Arquivos principais

- `index.html`: telas e estrutura do jogo.
- `app.js`: interação entre a interface e as regras.
- `jogo.js`: níveis, baralho e regras da partida.
- `estilos.css`: layout, cores e animação das cartas.
- `imagens/objetos/`: ilustrações SVG locais.
- `teste/`: testes automatizados das regras e da interface.
