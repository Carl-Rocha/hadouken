import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import HadoukenEasterEgg from '../HadoukenEasterEgg.jsx';
import './style.css';

function Demo() {
  const [shots, setShots] = useState(0);
  function fire() {
    // Use the real keyboard detector so the demo exercises the shipped component.
    for (const code of ['ArrowDown', 'ArrowRight', 'KeyA']) {
      window.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true }));
      window.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true }));
    }
    setShots(value => value + 1);
  }
  return <>
    <header><a className="brand" href="./">H<span>↘</span>DOUKEN</a><a href="https://github.com/Carl-Rocha/hadouken">Ver no GitHub</a></header>
    <main>
      <p className="eyebrow">REACT EASTER EGG · PLAYER 1 READY</p>
      <h1>Tem um clássico<br />escondido <em>aqui.</em></h1>
      <p className="intro">Um movimento de memória. Uma bola de energia.<br />Um pequeno segredo para qualquer site.</p>
      <div className="combo" aria-label="Comando: baixo, direita e A"><kbd>↓</kbd><kbd>→</kbd><span>+</span><kbd>A</kbd></div>
      <p className="hint">Faça o comando no teclado ou experimente pelo botão.</p>
      <button onClick={fire}>Soltar Hadouken <span>✦</span></button>
      <p className="status" role="status">{shots ? `${shots} ${shots === 1 ? 'golpe pelo botão' : 'golpes pelo botão'} · Pode mandar outro para enfileirar.` : 'Setas ou numpad · A, S, D, F, J, K, L, P ou espaço'}</p>
      <section className="details" aria-label="Sobre a demo"><div><strong>13 frames</strong><span>Sprites com transparência</span></div><div><strong>Combo livre</strong><span>Enfileire mais de um golpe</span></div><div><strong>Plug & play</strong><span>Um componente na raiz</span></div></section>
    </main>
    <footer><span>FEITO PARA QUEM LEMBRA DO COMANDO.</span><span>CÓDIGO MIT · SPRITES DE TERCEIROS</span></footer>
    <HadoukenEasterEgg />
  </>;
}
createRoot(document.getElementById('root')).render(<Demo />);
