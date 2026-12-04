'use strict';

(function (ambiente) {
  const niveis = Object.freeze({
    facil: 3,
    medio: 5,
    dificil: 7
  });

  const objetos = Object.freeze([
    { id: 'maca', nome: 'Maçã', imagem: 'imagens/objetos/maca.svg' },
    { id: 'casa', nome: 'Casa', imagem: 'imagens/objetos/casa.svg' },
    { id: 'livro', nome: 'Livro', imagem: 'imagens/objetos/livro.svg' },
    { id: 'chave', nome: 'Chave', imagem: 'imagens/objetos/chave.svg' },
    { id: 'xicara', nome: 'Xícara', imagem: 'imagens/objetos/xicara.svg' },
    { id: 'carro', nome: 'Carro', imagem: 'imagens/objetos/carro.svg' },
    { id: 'flor', nome: 'Flor', imagem: 'imagens/objetos/flor.svg' }
  ].map((objeto) => Object.freeze(objeto)));

  function embaralhar(itens, aleatorio) {
    const resultado = [...itens];

    for (let indice = resultado.length - 1; indice > 0; indice -= 1) {
      const outroIndice = Math.floor(aleatorio() * (indice + 1));
      [resultado[indice], resultado[outroIndice]] = [resultado[outroIndice], resultado[indice]];
    }

    return resultado;
  }

  function criarPartida(nivel, aleatorio = Math.random) {
    const quantidadeDePares = niveis[nivel];

    if (!quantidadeDePares) {
      throw new RangeError(`Nível desconhecido: ${nivel}`);
    }

    const selecionados = embaralhar(objetos, aleatorio).slice(0, quantidadeDePares);
    const cartas = embaralhar(
      selecionados.flatMap((objeto) => [
        { id: `${objeto.id}-1`, objeto: objeto.id },
        { id: `${objeto.id}-2`, objeto: objeto.id }
      ]),
      aleatorio
    );

    return {
      nivel,
      cartas,
      abertas: [],
      encontradas: [],
      tentativas: 0,
      aguardandoErro: false,
      concluida: false
    };
  }

  function virarCarta(estado, id) {
    if (estado.concluida || estado.aguardandoErro) {
      return estado;
    }

    const carta = estado.cartas.find((item) => item.id === id);

    if (!carta || estado.abertas.includes(id) || estado.encontradas.includes(id)) {
      return estado;
    }

    const abertas = [...estado.abertas, id];

    if (abertas.length < 2) {
      return { ...estado, abertas };
    }

    const [primeira, segunda] = abertas.map((cartaId) =>
      estado.cartas.find((item) => item.id === cartaId)
    );
    const tentativas = estado.tentativas + 1;

    if (primeira.objeto === segunda.objeto) {
      const encontradas = [...estado.encontradas, ...abertas];

      return {
        ...estado,
        abertas: [],
        encontradas,
        tentativas,
        concluida: encontradas.length === estado.cartas.length
      };
    }

    return { ...estado, abertas, tentativas, aguardandoErro: true };
  }

  function ocultarErro(estado) {
    if (!estado.aguardandoErro) {
      return estado;
    }

    return { ...estado, abertas: [], aguardandoErro: false };
  }

  const jogo = Object.freeze({ niveis, objetos, criarPartida, virarCarta, ocultarErro });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = jogo;
  }

  if (typeof ambiente.window !== 'undefined') {
    ambiente.window.JogoMemoria = jogo;
  }
})(globalThis);
