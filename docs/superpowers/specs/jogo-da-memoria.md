# Especificação: jogo da memória

## Objetivo

Um jogo de memória simples para pessoas com memória fraca, executado localmente em um navegador comum de computador e operado com o mouse.

## Regras

- A pessoa escolhe um nível antes de jogar: fácil (3 pares/6 cartas), médio (5/10) ou difícil (7/14).
- Cada objeto aparece em exatamente duas cartas. As posições são embaralhadas em cada partida.
- Só é possível virar duas cartas por vez. Uma tentativa é contada quando a segunda carta é virada.
- Um par igual continua visível. Um par diferente fica visível por 2 segundos e bloqueia novas cartas; depois, as duas cartas são escondidas.
- A partida termina quando todos os pares forem encontrados.
- Durante uma partida incompleta, “Voltar ao início” pede confirmação. Se a pessoa cancelar, continua na partida; se confirmar, a partida é descartada e volta à escolha de nível.
- A tela final informa parabéns e o total de tentativas.

## Interface e acessibilidade

- Tela inicial: escolha entre os três níveis.
- Tela de jogo: cartas grandes com imagens simples de objetos, contador de tentativas e botão para voltar ao início.
- Tela final: mensagem de parabéns, total de tentativas e opção para voltar à escolha de nível.
- Usar sete objetos reconhecíveis: maçã, casa, livro, chave, xícara, carro e flor; os níveis menores selecionam subconjuntos.
- Cada carta tem animação de virar; texto acessível identifica o estado da carta e o objeto revelado.
- Usar a identidade visual Baia já instalada e SVGs originais locais, sem imagens externas.

## Fora do escopo

Cronômetro, pontuação, melhor resultado salvo, sons, tela de instruções, backend, publicação e instalação de dependências externas.

## Critérios de aceitação

- Os níveis mostram exatamente 6, 10 e 14 cartas.
- Cada um dos 3, 5 ou 7 objetos aparece duas vezes, em posições embaralhadas.
- Pares iguais permanecem abertos; pares diferentes fecham após 2 segundos.
- Enquanto um par diferente aguarda para fechar, uma terceira carta não pode ser virada.
- O contador aumenta uma vez por par virado e aparece durante o jogo.
- O fim da partida mostra o total de tentativas.
- A animação funciona ao revelar e esconder cartas.
- As cartas são grandes e os objetos fáceis de reconhecer.
- O fluxo completo funciona localmente no navegador, sem erros.
