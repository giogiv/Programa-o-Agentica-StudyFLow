# Jogo da memória — Plano de implementação

> **Para agentes executores:** use `executing-plans` e execute as tarefas na ordem, com teste primeiro e commits pequenos.

**Objetivo:** Entregar um jogo de memória local para navegador que cumpra a [especificação](../specs/jogo-da-memoria.md).

**Arquitetura:** `jogo.js` contém transições puras de estado e funciona tanto como módulo CommonJS nos testes quanto como script clássico no navegador. `app.js` liga o estado à interface; `estilos.css` e SVGs locais cuidam da apresentação, usando os tokens da identidade instalada.

**Tecnologias:** HTML, CSS, JavaScript sem framework ou dependências; `node:test` para as regras.

**Especificação:** `docs/superpowers/specs/jogo-da-memoria.md`.

## Restrições globais

- Executar localmente em navegador de computador; não depender de rede, servidor, conta ou serviço pago.
- Não adicionar dependências externas.
- Implementar os níveis com 3, 5 e 7 pares; contar uma tentativa ao virar a segunda carta.
- Manter o par errado visível por 2000 ms e bloquear a terceira carta nesse intervalo.
- Usar a identidade Baia instalada e SVGs originais locais.
- Não incluir cronômetro, pontuação, recordes, sons ou instruções.

## Foco da revisão

- Uma carta já aberta não pode contar duas vezes: testar clique repetido.
- Cartas encontradas não podem ser jogadas novamente: testar tentativa de reabrir um par resolvido.
- Uma terceira carta durante o par errado não pode mudar estado nem tentativas: testar até e depois da resolução do par.
- Uma callback atrasada de par errado não pode modificar uma nova partida: limpar o temporizador ao sair ou iniciar partida.
- A última combinação deve encerrar o jogo uma única vez: testar conclusão e contador final.

---

Linha de partida para retomar esta frente: `.\tools\ah.cmd open memoria-jogo --plano docs/superpowers/plans/2026-12-03-jogo-da-memoria.md`

execute o plano

### Task 1: Regras e estado da partida

**Nível:** medio

**Arquivos:**
- Criar: `jogo.js`
- Criar: `teste/jogo.test.cjs`

**Interface:**
- `criarPartida(nivel, aleatorio = Math.random)` retorna `{ nivel, cartas, abertas, encontradas, tentativas, aguardandoErro, concluida }`.
- `virarCarta(estado, id)` retorna um novo estado; jogadas inválidas ou bloqueadas retornam o estado sem alterações.
- `ocultarErro(estado)` fecha o par errado e remove o bloqueio, ou mantém o estado se não houver erro pendente.
- `objetos` exporta `[{ id, nome, imagem }]` para maçã, casa, livro, chave, xícara, carro e flor.
- O módulo exporta as funções para Node e publica `window.JogoMemoria` no navegador.

**Passos:**
- [ ] Escrever testes de `criarPartida` para níveis, quantidade e duplicidade dos objetos, embaralhamento determinístico e nível desconhecido.
- [ ] Rodar `node --test teste/jogo.test.cjs`; confirmar falha de asserção porque `jogo.js`/`criarPartida` ainda não existe.
- [ ] Implementar objetos, níveis e `criarPartida`; rejeitar nível desconhecido com `RangeError`.
- [ ] Rodar `node --test teste/jogo.test.cjs`; confirmar aprovação dos testes de criação.
- [ ] Escrever testes de `virarCarta` e `ocultarErro` para pares iguais, tentativas, pares diferentes, bloqueio, clique repetido, carta encontrada e conclusão.
- [ ] Rodar `node --test teste/jogo.test.cjs`; confirmar falha de asserção para as transições ainda ausentes.
- [ ] Implementar `virarCarta` e `ocultarErro` como transições imutáveis.
- [ ] Rodar `node --test teste/jogo.test.cjs`; confirmar aprovação de toda a suíte.
- [ ] Commitar como `feat: implementa regras do jogo da memória`.

### Task 2: Telas, cartas e interação no navegador

**Nível:** medio

**Arquivos:**
- Criar: `index.html`
- Criar: `app.js`
- Criar: `estilos.css`
- Criar: `imagens/objetos/maca.svg`
- Criar: `imagens/objetos/casa.svg`
- Criar: `imagens/objetos/livro.svg`
- Criar: `imagens/objetos/chave.svg`
- Criar: `imagens/objetos/xicara.svg`
- Criar: `imagens/objetos/carro.svg`
- Criar: `imagens/objetos/flor.svg`
- Criar: `teste/interface.test.cjs`

**Interface:**
- Carregar `identidade/identidade.css`, `jogo.js` e `app.js` como arquivos locais.
- Manter as regiões `tela-inicial`, `tela-jogo` e `tela-final`, o `tabuleiro`, `tentativas` e botões de retorno identificáveis por `id`.
- Cada botão de carta expõe estado/objeto acessível; anúncios de tentativas e resultado usam região `aria-live`.
- `window.setTimeout` resolve o par errado após 2000 ms; guardar e limpar o identificador ao voltar ao início.

**Passos:**
- [ ] Escrever um teste com `existsSync` e leitura de `index.html` que exija as três telas, opções de nível, tabuleiro, contador e botões de retorno.
- [ ] Rodar `node --test teste/interface.test.cjs`; confirmar falha de asserção porque `index.html` ainda não existe.
- [ ] Criar a estrutura semântica das telas, escolhas de nível, tabuleiro e botões de retorno.
- [ ] Rodar `node --test teste/interface.test.cjs`; confirmar aprovação.
- [ ] Escrever o controlador para iniciar uma partida, renderizar cartas, contar tentativas e lidar com cliques; rodar a suíte de regras.
- [ ] Ligar o temporizador de 2000 ms, bloquear terceira seleção e limpar callbacks ao sair da partida; rodar a suíte de regras.
- [ ] Escrever sete SVGs originais locais e ligá-los aos objetos do baralho.
- [ ] Aplicar tokens da identidade, cartões grandes e animação de virar; adicionar rótulos acessíveis.
- [ ] Verificar manualmente no navegador: os três níveis, par igual, par diferente (incluindo os 2 segundos), terceira carta bloqueada, confirmação para voltar, vitória e total de tentativas.
- [ ] Rodar `node --test` e corrigir qualquer falha.
- [ ] Commitar como `feat: cria interface do jogo da memória`.

### Task 3: Verificação final e integração

**Nível:** medio

**Arquivos:**
- Nenhum arquivo de produção esperado; corrigir apenas falhas verificadas.

**Passos:**
- [ ] Repassar cada critério da especificação no navegador e registrar comando e resultado.
- [ ] Rodar `node --test` e `.\tools\ah.cmd doctor`.
- [ ] Fazer revisão final do diff contra a especificação e corrigir falhas com teste primeiro.
- [ ] Integrar `feat/memoria-jogo` em `dev` localmente, guardar os registros exigidos e fechar com `.\tools\ah.cmd close`.
