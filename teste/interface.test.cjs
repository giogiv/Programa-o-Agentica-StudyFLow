'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const jogo = require('../jogo.js');
const { criarInterface } = require('../app.js');

const caminhoHtml = path.join(__dirname, '..', 'index.html');
const idsInterface = [
  'tela-inicial',
  'tela-jogo',
  'tela-final',
  'nivel-facil',
  'nivel-medio',
  'nivel-dificil',
  'tabuleiro',
  'tentativas',
  'status-jogo',
  'resultado-tentativas',
  'voltar-inicio',
  'voltar-jogo'
];

class ElementoFalso {
  constructor() {
    this.children = [];
    this.listeners = new Map();
    this.attributes = new Map();
    this.classes = new Set();
    this.dataset = {};
    this.disabled = false;
    this.hidden = false;
    this.textContent = '';
    this.classList = {
      toggle: (nome, ativo) => {
        if (ativo) {
          this.classes.add(nome);
        } else {
          this.classes.delete(nome);
        }
      }
    };
  }

  addEventListener(tipo, callback) {
    const callbacks = this.listeners.get(tipo) || [];
    callbacks.push(callback);
    this.listeners.set(tipo, callbacks);
  }

  append(...elementos) {
    this.children.push(...elementos);
  }

  replaceChildren(...elementos) {
    this.children = [];
    this.append(...elementos);
  }

  setAttribute(nome, valor) {
    this.attributes.set(nome, valor);
  }

  getAttribute(nome) {
    return this.attributes.get(nome);
  }

  click() {
    if (this.disabled) {
      return;
    }

    for (const callback of this.listeners.get('click') || []) {
      callback({ target: this });
    }
  }
}

function criarDocumentoDeTeste() {
  const elementos = new Map(idsInterface.map((id) => [id, new ElementoFalso()]));

  return {
    getElementById: (id) => elementos.get(id),
    createElement: () => new ElementoFalso()
  };
}

function criarTemporizadoresDeTeste() {
  let proximoId = 1;
  const temporizadores = {
    confirmacao: true,
    pendentes: new Map(),
    setTimeout(callback, atraso) {
      const id = proximoId;
      proximoId += 1;
      this.pendentes.set(id, { callback, atraso });
      return id;
    },
    clearTimeout(id) {
      this.pendentes.delete(id);
    },
    confirm() {
      return this.confirmacao;
    },
    executarProximo() {
      const proximo = this.pendentes.entries().next().value;

      if (!proximo) {
        return null;
      }

      const [id, temporizador] = proximo;
      this.pendentes.delete(id);
      temporizador.callback();
      return temporizador;
    }
  };

  return temporizadores;
}

function obterCartas(documento) {
  return documento.getElementById('tabuleiro').children;
}

function obterCarta(documento, id) {
  return obterCartas(documento).find((carta) => carta.dataset.cartaId === id);
}

function objetoDaCarta(carta) {
  return carta.dataset.cartaId.slice(0, carta.dataset.cartaId.lastIndexOf('-'));
}

test('declara as telas, níveis, tabuleiro, tentativas e retornos do jogo', () => {
  assert.ok(fs.existsSync(caminhoHtml), 'index.html deve existir');

  const html = fs.readFileSync(caminhoHtml, 'utf8');

  for (const id of [
    'tela-inicial',
    'tela-jogo',
    'tela-final',
    'nivel-facil',
    'nivel-medio',
    'nivel-dificil',
    'tabuleiro',
    'tentativas',
    'voltar-inicio',
    'voltar-jogo'
  ]) {
    assert.match(html, new RegExp(`id="${id}"`), `index.html deve conter #${id}`);
  }

  assert.match(html, /aria-live="polite"/, 'a interface deve anunciar mudanças de estado');
});

test('a interface bloqueia uma terceira carta até ocultar o par errado', () => {
  const documento = criarDocumentoDeTeste();
  const temporizadores = criarTemporizadoresDeTeste();

  criarInterface(documento, jogo, temporizadores);
  documento.getElementById('nivel-facil').click();

  const cartas = obterCartas(documento);
  const primeira = cartas[0];
  const segunda = cartas.find((carta) => objetoDaCarta(carta) !== objetoDaCarta(primeira));
  const terceira = cartas.find((carta) =>
    carta !== primeira && carta !== segunda
  );
  const idPrimeira = primeira.dataset.cartaId;
  const idSegunda = segunda.dataset.cartaId;
  const idTerceira = terceira.dataset.cartaId;

  obterCarta(documento, idPrimeira).click();
  obterCarta(documento, idSegunda).click();

  assert.equal(documento.getElementById('tentativas').textContent, 'Tentativas: 1');
  assert.equal(obterCarta(documento, idTerceira).disabled, true);
  assert.deepEqual(
    [...temporizadores.pendentes.values()].map((temporizador) => temporizador.atraso),
    [2000]
  );

  temporizadores.executarProximo();

  assert.equal(obterCarta(documento, idTerceira).disabled, false);
  obterCarta(documento, idTerceira).click();
  assert.equal(obterCarta(documento, idTerceira).getAttribute('aria-pressed'), 'true');
});

test('a interface mostra o total de tentativas quando todos os pares são encontrados', () => {
  const documento = criarDocumentoDeTeste();

  criarInterface(documento, jogo, criarTemporizadoresDeTeste());
  documento.getElementById('nivel-facil').click();

  const grupos = new Map();
  for (const carta of obterCartas(documento)) {
    const objeto = objetoDaCarta(carta);
    const grupo = grupos.get(objeto) || [];
    grupo.push(carta.dataset.cartaId);
    grupos.set(objeto, grupo);
  }

  for (const idsDoPar of grupos.values()) {
    obterCarta(documento, idsDoPar[0]).click();
    obterCarta(documento, idsDoPar[1]).click();
  }

  assert.equal(documento.getElementById('tela-jogo').hidden, true);
  assert.equal(documento.getElementById('tela-final').hidden, false);
  assert.equal(documento.getElementById('resultado-tentativas').textContent, 'Total de tentativas: 3.');
});

test('voltar ao início pede confirmação e cancela o temporizador ao sair', () => {
  const documento = criarDocumentoDeTeste();
  const temporizadores = criarTemporizadoresDeTeste();

  criarInterface(documento, jogo, temporizadores);
  documento.getElementById('nivel-facil').click();

  const cartas = obterCartas(documento);
  const primeira = cartas[0];
  const segunda = cartas.find((carta) => objetoDaCarta(carta) !== objetoDaCarta(primeira));
  const idPrimeira = primeira.dataset.cartaId;
  const idSegunda = segunda.dataset.cartaId;

  obterCarta(documento, idPrimeira).click();
  obterCarta(documento, idSegunda).click();
  temporizadores.confirmacao = false;
  documento.getElementById('voltar-inicio').click();

  assert.equal(documento.getElementById('tela-jogo').hidden, false);
  assert.equal(temporizadores.pendentes.size, 1);

  temporizadores.confirmacao = true;
  documento.getElementById('voltar-inicio').click();

  assert.equal(documento.getElementById('tela-inicial').hidden, false);
  assert.equal(documento.getElementById('tela-jogo').hidden, true);
  assert.equal(documento.getElementById('tabuleiro').children.length, 0);
  assert.equal(temporizadores.pendentes.size, 0);
});
