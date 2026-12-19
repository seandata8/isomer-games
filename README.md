# Isomer Games Studio

**Website: [seandata8.github.io/isomer-games](https://seandata8.github.io/isomer-games/)**

<img src="images/logo.svg" alt="Isomer Games Studio logo: the fluorobullvalene molecule" width="120" align="right">

Isomer Games Studio makes small, friendly games for Android phones and tablets: quick to learn, fun to play
again and again, and free of clutter. There are no ads, no accounts and no data collection.

This repository holds the studio's website, and the animated intro that plays when each game first opens.

The logo is fluorobullvalene, a molecule that keeps switching between four isomers.

## The games

| | Game | |
|---|---|---|
| <img src="images/wordx.svg" width="48" alt="WordX icon"> | [WordX](https://seandata8.github.io/isomer-games/games/wordx.html) | A crossing-word guessing game for 2 or 3 players on one phone. |
| <img src="images/amazing-mammal-quiz.svg" width="48" alt="Amazing Mammal Quiz icon"> | [Amazing Mammal Quiz](https://seandata8.github.io/isomer-games/games/amazing-mammal-quiz.html) | Name the mammal in the photo: over 1,100 pictures, from shrews to whales. |
| <img src="images/rum-runner.svg" width="48" alt="Rum-Runner icon"> | [Rum-Runner](https://seandata8.github.io/isomer-games/games/rum-runner.html) | A rummy race against the computer. |
| <img src="images/acey-deucy.svg" width="48" alt="Acey-Deucy icon"> | [Acey-Deucy](https://seandata8.github.io/isomer-games/games/acey-deucy.html) | The classic backgammon-family race game, with the famous 1-2 roll. |
| <img src="images/royal-ur.svg" width="48" alt="Royal Ur icon"> | [Royal Ur](https://seandata8.github.io/isomer-games/games/royal-ur.html) | The Royal Game of Ur, played for 3,000 years: race a friend or the AI. |

All five are coming soon to Google Play.

## The website

The site is made with [Quarto](https://quarto.org). Every push to `main` builds it and publishes it to GitHub Pages
(see `.github/workflows/publish.yml`).

To preview it on your own computer, install Quarto and run:

```sh
quarto preview
```

| Where | What |
|---|---|
| `index.qmd` | Home page, with the spinning logo and the list of games |
| `games/` | A page for each game |
| `about.qmd` | About the studio, and how to get in touch |
| `privacy.qmd` | The privacy policy for all the games, linked from Google Play |
| `images/` | The studio logo and the game icons, as SVG |
| `styles.scss` | The site's colours and layout, on top of the Cosmo theme |
| `_quarto.yml` | Site settings and the menu |

When a game goes live on Google Play, its page has a commented-out "Get it on Google Play" button to swap in for the
"Coming soon" line.

## The intro animation

`animation/` holds the studio's intro, where "A Morse enigma" turns into "An Isomer Game". Each game shows it the
first time it's opened, and has a "Watch the intro" button to play it again.

- `isomer-splash.html`: the intro itself, a self-contained page with no sound and no internet. Open it in a
  browser to watch it: click to replay, or add `#still` to the address for the final picture.
- `IsomerSplash.java`: the Android code that shows it.
- `ADD-SPLASH.md`: how to add it to a game, test it, and update it.

These are the originals: change them here, then copy them into each game.

## Contact

Email [isomer.games.studio@gmail.com](mailto:isomer.games.studio@gmail.com).

© 2026 Isomer Games Studio
