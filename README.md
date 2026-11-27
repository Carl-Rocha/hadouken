# Hadouken Easter Egg

[Experimente a demo](https://carl-rocha.github.io/hadouken/) pelo teclado ou pelo botão, inclusive no celular.

Para rodar localmente: `npm ci` e `npm run dev`. O comando `npm run build` gera a demo em `dist`. A publicação no GitHub Pages acontece automaticamente a cada alteração na branch `main`, pelo workflow `.github/workflows/pages.yml`.

Easter egg de teclado para React. O jogador faz ↓ → e um soco, e um personagem solta um Hadouken que atravessa a tela.

Inclui 13 PNGs do Ryu em `assets/frames`, configurados em `assets/animation.json`. Sem frames válidos, o componente usa a animação em pixel art inclusa no código. Para usar outra arte, substitua os PNGs e atualize o JSON.

## Uso

Copie esta pasta para o projeto e monte o componente uma vez, na raiz da aplicação:

```jsx
import HadoukenEasterEgg from "./hadouken-easter-egg";

export default function App() {
  return (
    <>
      <SuaAplicacao />
      <HadoukenEasterEgg />
    </>
  );
}
```

Funciona em Vite e em outros bundlers com React 18+ e `import.meta.glob`. Em Next.js, importe o componente a partir de um Client Component.

## Comando

Fora de um campo de texto:

- ↓ → e depois A, S, D, F, J, K, L, P ou espaço
- Também vale ↓ ↘ → (setas ou numpad 2, 3 e 6)

Cada comando toca a animação inteira. Soltar de novo enfileira outro golpe. O personagem respira parado enquanto a bola cruza a tela e some depois do impacto na borda.

## Sprites próprios

`assets/animation.json`:

```json
{
  "scale": 1,
  "frames": [
    { "file": "frames/frame_01.png", "duration": 80, "width": 254, "height": 109 }
  ]
}
```

`duration` é em milissegundos. `scale` multiplica a largura e a altura. Os arquivos precisam estar em `assets/frames` com o mesmo nome citado em `file`.

A licença MIT se aplica ao código e à pixel art original. Os PNGs do Ryu são arte de terceiros do jogo e não estão cobertos pela licença MIT.
