# tide-and-tackle

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/calebakinjomo/tide-and-tackle/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/calebakinjomo/tide-and-tackle/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Tide &amp; Tackle** — a dawn fishing game on Gullrock Bay. Cast your line from a wooden dock, read the bobber, hook the bite, and fight the fish in with a tension-based reel: hold to reel, ease off when the line glows red or it snaps. Nine species swim the bay — the Golden Koi only feeds at dawn and dusk. Every catch lands in the day's log, and the dockside shop sells gear that changes how you fish: longer rods, stronger line, faster reels, silver bait, lucky charms. The day runs 06:00 to 18:00; when dusk falls you see what the day was worth.

## The bay

Nine species, each with its own depth, feeding hours, fight and value: Silver Minnow, Bluegill, Golden Perch, Whisker Catfish, Rock Bass, Rainbow Trout, Glass Eel, the legendary Golden Koi — and the Old Boot, which is not a fish but still counts. The sky, the light and the fish all follow the clock from dawn gold to dusk purple.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or serve `game/` with any static server and open `game/index.html`. No build step, no network requests — all art is drawn on canvas and all sound is synthesized with WebAudio.

## How to play

- **Mouse** to aim, **click** to cast. Click again when the bobber dips to hook the bite.
- **Hold mouse or Space** to reel. Watch the tension bar — a running fish builds tension fast; let go to let it drop.
- **B** opens the dock shop, **1–5** buy gear, **M** mutes.
- The day ends at 18:00 with a summary of what the day was worth.

---

<sub>Entered on [make.fun](https://make.fun/?ref=calebakinjomo&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
