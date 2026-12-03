'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const caminhoJogo = path.join(__dirname, '..', 'jogo.js');

function carregarJogo() {
  assert.ok(fs.existsSync(caminhoJogo), 'criarPartida deve estar implementada em jogo.js');
  return require(caminhoJogo);
}

function contarPorObjeto(cartas) {
  return cartas.reduce((contagens, carta) => {
    contagens.set(carta.objeto, (contagens.get(carta.objeto) || 0) + 1);
    return contagens;
  }, new Map());
}

function exigirTransicoes(jogo) {
  assert.equal(typeof jogo.virarCarta, 'function', 'virarCarta deve estar implementada');
  assert.equal(typeof jogo.ocultarErro, 'function', 'ocultarErro deve estar implementada');
}

test('cria os três níveis com o número certo de pares e duas cartas por objeto', () => {
  const jogo = carregarJogo();
  const niveis = [
    ['facil', 3],
    ['medio', 5],
    ['dificil', 7]
  ];

  for (const [nivel, pares] of niveis) {
    const partida = jogo.criarPartida(nivel, () => 0.3);
    const contagens = contarPorObjeto(partida.cartas);

    assert.equal(partida.cartas.length, pares * 2);
    assert.equal(contagens.size, pares);
    assert.ok([...contagens.values()].every((quantidade) => quantidade === 2));
    assert.equal(partida.tentativas, 0);
    assert.equal(partida.concluida, false);
  }
});

test('embaralha as posições usando a fonte aleatória recebida', () => {
  const jogo = carregarJogo();
  const primeira = jogo.criarPartida('dificil', () => 0);
  const segunda = jogo.criarPartida('dificil', () => 0.9);

  assert.notDeepEqual(
    primeira.cartas.map((carta) => carta.id),
    segunda.cartas.map((carta) => carta.id)
  );
});

test('recusa um nível desconhecido sem criar uma partida inválida', () => {
  const jogo = carregarJogo();

  assert.throws(() => jogo.criarPartida('impossivel'), RangeError);
});

test('virar duas cartas iguais conta uma tentativa e mantém o par encontrado', () => {
  const jogo = carregarJogo();
  exigirTransicoes(jogo);
  const partida = jogo.criarPartida('facil', () => 0.3);
  const cartas = partida.cartas.filter((carta) => carta.objeto === partida.cartas[0].objeto);

  const primeira = jogo.virarCarta(partida, cartas[0].id);
  const resolvida = jogo.virarCarta(primeira, cartas[1].id);

  assert.equal(resolvida.tentativas, 1);
  assert.deepEqual(resolvida.encontradas, cartas.map((carta) => carta.id));
  assert.deepEqual(resolvida.abertas, []);
  assert.equal(resolvida.aguardandoErro, false);
  assert.equal(jogo.virarCarta(resolvida, cartas[0].id), resolvida);
});

test('par diferente bloqueia uma terceira carta até ser escondido', () => {
  const jogo = carregarJogo();
  exigirTransicoes(jogo);
  const partida = jogo.criarPartida('facil', () => 0.3);
  const primeiraCarta = partida.cartas[0];
  const segundaCarta = partida.cartas.find((carta) => carta.objeto !== primeiraCarta.objeto);
  const terceiraCarta = partida.cartas.find((carta) =>
    carta.id !== primeiraCarta.id && carta.id !== segundaCarta.id
  );

  const primeira = jogo.virarCarta(partida, primeiraCarta.id);
  const erro = jogo.virarCarta(primeira, segundaCarta.id);
  const bloqueada = jogo.virarCarta(erro, terceiraCarta.id);

  assert.equal(erro.tentativas, 1);
  assert.equal(erro.aguardandoErro, true);
  assert.deepEqual(erro.abertas, [primeiraCarta.id, segundaCarta.id]);
  assert.equal(bloqueada, erro);

  const liberada = jogo.ocultarErro(erro);
  const terceiraAberta = jogo.virarCarta(liberada, terceiraCarta.id);

  assert.equal(liberada.aguardandoErro, false);
  assert.deepEqual(liberada.abertas, []);
  assert.equal(terceiraAberta.tentativas, 1);
  assert.deepEqual(terceiraAberta.abertas, [terceiraCarta.id]);
});

test('ignora a mesma carta aberta e cartas de pares já encontrados', () => {
  const jogo = carregarJogo();
  exigirTransicoes(jogo);
  const partida = jogo.criarPartida('facil', () => 0.3);
  const carta = partida.cartas[0];
  const par = partida.cartas.filter((item) => item.objeto === carta.objeto);
  const primeira = jogo.virarCarta(partida, carta.id);

  assert.equal(jogo.virarCarta(primeira, carta.id), primeira);

  const resolvida = jogo.virarCarta(primeira, par[1].id);

  assert.equal(jogo.virarCarta(resolvida, carta.id), resolvida);
  assert.equal(resolvida.tentativas, 1);
});

test('ocultarErro não altera uma partida sem erro pendente', () => {
  const jogo = carregarJogo();
  exigirTransicoes(jogo);
  const partida = jogo.criarPartida('facil', () => 0.3);

  assert.equal(jogo.ocultarErro(partida), partida);
});

test('conclui a partida ao encontrar todos os pares e não conta novas tentativas', () => {
  const jogo = carregarJogo();
  exigirTransicoes(jogo);
  let partida = jogo.criarPartida('facil', () => 0.3);
  const pares = contarPorObjeto(partida.cartas);

  for (const objeto of pares.keys()) {
    const cartas = partida.cartas.filter((carta) => carta.objeto === objeto);
    partida = jogo.virarCarta(partida, cartas[0].id);
    partida = jogo.virarCarta(partida, cartas[1].id);
  }

  assert.equal(partida.concluida, true);
  assert.equal(partida.tentativas, pares.size);
  assert.equal(jogo.virarCarta(partida, partida.cartas[0].id), partida);
});
