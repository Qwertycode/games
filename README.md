# qwertyCODE games

**Play: https://qwertycode.github.io/games/**

- [Pug Walks Human](https://qwertycode.github.io/games/pug-walks-human/)
- [No You Can’t](https://qwertycode.github.io/games/no-you-cant/)
- [Wobbly Penguin](https://qwertycode.github.io/games/wobbly-penguin/)
- [Last Car Running](https://qwertycode.github.io/games/last-car-running/)

Plain HTML and JavaScript, no build. Each game is a folder in `public/`, installs to the home screen on its own, runs full screen and works offline. The games page installs too, as a launcher: it downloads every game, and a game opened from it has an All games button.

On iPhone: open a game or the games page in Safari, open the Share menu (on iOS 27 it is under the three lines left of the address, on iOS 26 under the three dots), then Add to Home Screen. Safari gives full screen only to home screen apps.

## Change

```bash
npm run stamp     # after any change in public/, or phones will keep the old game
npm test
npm run itch      # ZIP files for itch.io in workspace/, upload them there by hand
```

A push to `main` runs the tests and publishes `public/` to GitHub Pages. An installed game downloads an update in the background and shows it on the next launch.

A new game: a folder in `public/` with `index.html` (`data-game` set to the folder name, `../shell.js` at the end), `manifest.webmanifest`, icons and `og.png`, plus a card in `public/index.html` and, if it keeps a record, a line in `record` in `public/launcher.js`. Installed launchers then announce the game by themselves. `public/og.png` shows every game, redraw it too. The launcher icons are made by `python3 scripts/icon.py`.

`public/lab/` holds rough trials. They are published at their address, but are not listed, cached or counted.

No You Can’t is in English and Ukrainian (`i18n.js`, keys are the English lines). Its mini games are in `games.js`, `games2.js` and `games3.js`. Challenge links (`duel.js`) name games by their order, so add new games only at the end.

Pug Walks Human is in English and Ukrainian too (`i18n.js`): a new line or a new food needs its translation there, `npm test` checks that.

`public/shell.js` counts visits with GoatCounter, without cookies, and handles full screen, install and offline.

Includes [three.js](https://threejs.org) (MIT) and the [Baloo 2](https://github.com/EkType/Baloo2), [Gabarito](https://github.com/naipefoundry/gabarito), [Nunito](https://github.com/googlefonts/nunito) and [Rubik](https://github.com/googlefonts/rubik) fonts (SIL OFL 1.1). The GitHub and itch.io icons are from [Simple Icons](https://simpleicons.org) (CC0).
