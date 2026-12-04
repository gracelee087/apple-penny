# Apple Penny

A pixel adventure that teaches children how money works. In Penny's village, apples are money. Run, jump and glide through four seasons, collect apples, and then decide in the village: save, invest or spend? The goal is a treehouse, and it gets more expensive every season.

![Penny in the village with the apple bank and the shop](screenshot.png)

| In the game | What it teaches |
|---|---|
| **Apple bank:** 1 extra apple for every 3 apples, every season | Saving and interest |
| **Apple trees:** double in a great season, lose half when worms come | Investing and risk |
| **Shop:** boots, magnet and coat help in the next level, the party hat does not | Useful spending, needs and wants |
| **SALE monsters** sell you things unless you jump on them | Impulse buying |
| **The treehouse price** rises every season | Inflation |
| **Mr. Fox**, the boss, promises to "triple your apples" | Offers that are too good to be true |

## Play

Open `index.html` in a browser. There is nothing to install, and no account, tracking or real money.

| | Keyboard | Phone (held sideways) |
|---|---|---|
| Move | Arrow keys or A / D | ◀ ▶ |
| Jump, again in the air for a double jump, hold to glide | Space | JUMP |
| Use a building or a patch | E | USE |
| Sound on or off, pause | M, Esc | |

## Do the lessons hold up?

`node simulate.js` plays the money part 20,000 times for each plan. Results for a player who keeps 70% of the apples:

| Plan | Builds the treehouse |
|---|---|
| Keep everything in the basket | 0% |
| Two trees, rest in the bank | about 60% |
| Four trees, rest in the basket | about 64% |
| Everything in the bank | 100% |

These numbers describe the game, not real banks or markets. Apples grow much faster here so that children can see the effect within four seasons. This is not financial advice, and the game has not been tested with children yet.

## How it works

Plain HTML, CSS and JavaScript with a canvas. No libraries, image files or sound files.

| File | Job |
|---|---|
| `rules.js` | Money: bank, trees, shop, harvests, prices |
| `levels.js` | The four levels |
| `play.js` | Running, gliding, monsters and the boss |
| `village.js` | Bank, shop, trees, questions and the ending |
| `art.js`, `draw.js` | Pixel art and drawing |
| `sound.js` | Sounds and music |
| `simulate.js` | Checks the balance |

## Credits

Made for the Creators AI Winter Challenge, December 2026. The code, pixel art, sounds and texts were written with Claude Code (AI). The font is [Jersey 15](https://github.com/scfried/soft-type-jersey), SIL Open Font License (`font/OFL.txt`).
