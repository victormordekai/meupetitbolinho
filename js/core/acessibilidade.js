/* =========================================================
   MEU PETIT BOLINHO® · acessibilidade (js/core/acessibilidade.js)

   Segue as opções de acessibilidade do aparelho, sem botão na página:
   - movimento reduzido → classe a11y-movimento-reduzido no <html>;
     carrosséis param de trocar sozinhos e a rolagem deixa de ser animada;
   - modo de descrições → classe a11y-descricoes no <html>; cada foto
     com data-descricao dá lugar ao texto [DESCRIÇÃO DE IMAGEM: …].

   As consultas ficam em MPB.A11Y (js/core/config.js). Se a pessoa muda a
   opção com a página aberta, o site acompanha e avisa os módulos pelo
   evento "mpb:a11y".

   Carregar logo depois de js/core/config.js.
   ========================================================= */

(() => {
  const raiz = document.documentElement;
  const consultas = {
    movimento: window.matchMedia(MPB.A11Y.movimento),
    descricoes: window.matchMedia(MPB.A11Y.descricoes)
  };

  MPB.a11y = {
    get movimentoReduzido() { return consultas.movimento.matches; },
    get descricoes() { return consultas.descricoes.matches; },
    /* carrosséis e trocas automáticas só andam sozinhos fora dos dois modos */
    get autoplay() { return !this.movimentoReduzido && !this.descricoes; },
    /* rolagem até um elemento, sem animação quando o movimento é reduzido */
    rolar(el) { el?.scrollIntoView({ behavior: this.movimentoReduzido ? 'auto' : 'smooth' }); }
  };

  function aplicar() {
    raiz.classList.toggle('a11y-movimento-reduzido', MPB.a11y.movimentoReduzido);
    raiz.classList.toggle('a11y-descricoes', MPB.a11y.descricoes);
    document.dispatchEvent(new CustomEvent('mpb:a11y'));
  }

  Object.values(consultas).forEach(c => c.addEventListener('change', aplicar));
  aplicar();

  /* ---------- descrições das fotos ----------
     Toda <img data-descricao="…"> ganha, logo depois dela, um texto
     [DESCRIÇÃO DE IMAGEM: …]. O CSS (css/base/acessibilidade.css) mostra
     o texto e esconde a foto só no modo de descrições; fora dele, o texto
     fica oculto para todos e o leitor de tela usa o alt da foto. */

  function descrever(img) {
    if (img.dataset.descrita) return;
    img.dataset.descrita = '';
    const texto = document.createElement('span');
    texto.className = 'a11y-desc';
    texto.textContent = `[DESCRIÇÃO DE IMAGEM: ${img.dataset.descricao}]`;
    img.after(texto);
  }

  const varrer = raizBusca => raizBusca.querySelectorAll?.('img[data-descricao]').forEach(descrever);

  varrer(document);

  /* cards, ficha e linhas são gerados depois, por js/pages/*.js */
  new MutationObserver(mudancas => {
    for (const m of mudancas) {
      m.addedNodes.forEach(n => {
        if (n.nodeType !== 1) return;
        if (n.matches('img[data-descricao]')) descrever(n);
        else varrer(n);
      });
    }
  }).observe(document.body, { childList: true, subtree: true });
})();
