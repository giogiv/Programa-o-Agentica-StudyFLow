'use strict';

(function (ambiente) {
  function criarInterface(documento, jogo, temporizadores) {
    if (!documento || !jogo || !temporizadores) {
      throw new TypeError('A interface precisa do documento, das regras e dos temporizadores.');
    }

    function exigirElemento(id) {
      const elemento = documento.getElementById(id);

      if (!elemento) {
        throw new Error(`Elemento obrigatório não encontrado: #${id}`);
      }

      return elemento;
    }

    const telaInicial = exigirElemento('tela-inicial');
    const telaJogo = exigirElemento('tela-jogo');
    const telaFinal = exigirElemento('tela-final');
    const tabuleiro = exigirElemento('tabuleiro');
    const tentativas = exigirElemento('tentativas');
    const statusJogo = exigirElemento('status-jogo');
    const resultadoTentativas = exigirElemento('resultado-tentativas');
    const botaoVoltarInicio = exigirElemento('voltar-inicio');
    const botaoVoltarJogo = exigirElemento('voltar-jogo');
    let partida = null;
    let temporizadorErro = null;

    function mostrarTela(telaAtiva) {
      for (const tela of [telaInicial, telaJogo, telaFinal]) {
        tela.hidden = tela !== telaAtiva;
      }
    }

    function limparTemporizador() {
      if (temporizadorErro !== null) {
        temporizadores.clearTimeout(temporizadorErro);
        temporizadorErro = null;
      }
    }

    function renderizarTabuleiro() {
      tabuleiro.replaceChildren();

      partida.cartas.forEach((carta, indice) => {
        const objeto = jogo.objetos.find((item) => item.id === carta.objeto);
        const estaAberta = partida.abertas.includes(carta.id);
        const estaEncontrada = partida.encontradas.includes(carta.id);
        const estaVisivel = estaAberta || estaEncontrada;
        const botao = documento.createElement('button');
        const interior = documento.createElement('span');
        const frente = documento.createElement('span');
        const imagem = documento.createElement('img');
        const verso = documento.createElement('span');

        botao.type = 'button';
        botao.className = 'carta';
        botao.dataset.cartaId = carta.id;
        botao.classList.toggle('carta--visivel', estaVisivel);
        botao.classList.toggle('carta--encontrada', estaEncontrada);
        botao.disabled = estaEncontrada || partida.aguardandoErro;
        botao.setAttribute(
          'aria-label',
          estaVisivel ? `${objeto.nome}, ${estaEncontrada ? 'par encontrado' : 'aberta'}` : `Carta ${indice + 1}, fechada`
        );
        botao.setAttribute('aria-pressed', String(estaVisivel));

        interior.className = 'carta__interior';
        frente.className = 'carta__face carta__frente';
        frente.setAttribute('aria-hidden', 'true');
        imagem.src = objeto.imagem;
        imagem.alt = '';
        verso.className = 'carta__face carta__verso';
        verso.setAttribute('aria-hidden', 'true');
        verso.textContent = '?';

        frente.append(imagem);
        interior.append(frente, verso);
        botao.append(interior);
        botao.addEventListener('click', () => selecionarCarta(carta.id));
        tabuleiro.append(botao);
      });
    }

    function atualizarTentativas() {
      tentativas.textContent = `Tentativas: ${partida.tentativas}`;
    }

    function selecionarCarta(id) {
      const partidaAnterior = partida;
      partida = jogo.virarCarta(partida, id);

      if (partida === partidaAnterior) {
        return;
      }

      atualizarTentativas();
      renderizarTabuleiro();

      if (partida.concluida) {
        resultadoTentativas.textContent = `Total de tentativas: ${partida.tentativas}.`;
        mostrarTela(telaFinal);
        return;
      }

      if (partida.aguardandoErro) {
        statusJogo.textContent = 'Essas cartas são diferentes. Elas vão fechar em 2 segundos.';
        const partidaComErro = partida;

        temporizadorErro = temporizadores.setTimeout(() => {
          temporizadorErro = null;

          if (partida !== partidaComErro) {
            return;
          }

          partida = jogo.ocultarErro(partida);
          statusJogo.textContent = 'Tente encontrar outro par.';
          renderizarTabuleiro();
        }, 2000);
      } else if (partida.abertas.length === 0) {
        statusJogo.textContent = 'Par encontrado!';
      } else {
        statusJogo.textContent = 'Escolha mais uma carta.';
      }
    }

    function iniciarPartida(nivel) {
      limparTemporizador();
      partida = jogo.criarPartida(nivel);
      tentativas.textContent = 'Tentativas: 0';
      resultadoTentativas.textContent = '';
      statusJogo.textContent = 'Escolha duas cartas para encontrar um par.';
      renderizarTabuleiro();
      mostrarTela(telaJogo);
    }

    function voltarAoInicio(confirmarPartida) {
      if (confirmarPartida && partida && !partida.concluida) {
        const confirmou = temporizadores.confirm(
          'Quer voltar ao início? A partida atual será descartada.'
        );

        if (!confirmou) {
          return;
        }
      }

      limparTemporizador();
      partida = null;
      tabuleiro.replaceChildren();
      statusJogo.textContent = '';
      tentativas.textContent = 'Tentativas: 0';
      mostrarTela(telaInicial);
    }

    for (const nivel of Object.keys(jogo.niveis)) {
      exigirElemento(`nivel-${nivel}`).addEventListener('click', () => iniciarPartida(nivel));
    }

    botaoVoltarInicio.addEventListener('click', () => voltarAoInicio(true));
    botaoVoltarJogo.addEventListener('click', () => voltarAoInicio(false));

    mostrarTela(telaInicial);
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { criarInterface };
  }

  if (typeof ambiente.window !== 'undefined') {
    criarInterface(ambiente.document, ambiente.window.JogoMemoria, ambiente.window);
  }
})(globalThis);
