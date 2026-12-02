# EMBERFEN — Tidal Basin, Thermal Snow-Melt & Light-Line Survival

![EMBERFEN — Dusk Camp Siege & Relay Dilemma](screenshots/1-dusk-camp-siege.jpg)

A zero-dependency, offline-first HTML5 Canvas survival game built in 62 modular ES modules with procedural WebAudio, sepia-ink storybook gouache visuals, and interlocking ecological survival systems.

> Placed **#44 Paid (Top 0.44%) out of 10,031 submissions** in make.fun's *Make the Best Survival Game* bounty.

---

## Screenshots

| Day — Low-Tide River Crossing & Turf Clash | Night 5 — Glacier Whiteout & Leviathan Breach |
| :---: | :---: |
| ![Day River Crossing](screenshots/2-day-river-forage.jpg) | ![Night Leviathan Breach](screenshots/3-night-leviathan-siege.jpg) |

| Day 7 Dawn — Beacon 3/3, *Dawnbreaker* & Expedition Codex |
| :---: |
| ![Dawn Rescue & Codex](screenshots/4-dawn-rescue-chronicle.jpg) |

---

## Core Systems & Features

- **Tidal Shatter Creek & Exposed Shoals:** Water rises at dusk/night and recedes at dawn, exposing Tidal Sulfur shoals and filling built **Tidal Fish-Weirs** (`world/tideAndVents.js`, `world/tidalWeirAndShrines.js`).
- **Thermal-Melt Snowfront:** Winter whiteout snow buries the valley from Day 4+, chilling movement and warmth, while Stone Hearths, lit Pitch Braziers, Geothermal Steam Vents, and Ember Fire-Pools dynamically melt thawed sanctuaries (`destination-out` thermal mask).
- **Light-Line Relay Network:** Chain Pitch Braziers and the Signal Beacon from your Stone Hearth via BFS light tethers (`survival/lightNetwork.js`). Toggle relays (`[T]`) or burn timber to overcharge (`[O]`)—trading central fuel for warded territory.
- **16 Threat-Counter Recipes:** Every tool, ward, trap, and building answers a specific ecological danger—including Recurve Bows, Ember Flasks (to crack the River Leviathan's frost carapace), Iron Snares (to stun charging Briar Boars), Ward Lanterns (to repel Mire Stalkers), Wolf-Fur Mantles, and Signal Beacon Wards (`config/recipes.js`).
- **5 Distinct Creature AI Brains + Soot the Camp Hound:** Prowling Ash-Wolves, charging Briar Boars (bait them into **Turf Clashes** with `[G]` raw meat!), light-fearing Mire Stalkers, Cinder Moths, the 8-segment **Rime-Carapace Leviathan**, plus **Soot** (`ai/campHoundBrain.js`), a loyal camp hound who barks warnings, fetches drops, and assists in combat when fed.
- **Live Resource Trade-Off Dilemmas & 7-Day Campaign:** Contextual dilemmas (`survival/dilemmaEngine.js`), 3 difficulty modes (`Warden`, `Harsh`, `Endless`), 7-day vitals telemetry chart, 12 Expedition Feats, and the **Rescue Longship *Dawnbreaker*** climax.

---

## Quick Start

Requires **Node.js 22+** (or any static HTTP server serving `game/`):

```bash
node serve.ts
```

Then open **http://localhost:8080** in desktop Chrome. Runs 100% offline with zero external network requests and zero build step.

---

## Controls

| Input | Action |
| :--- | :--- |
| `WASD` / Arrow Keys | Move (`Shift` to sprint, `Space` to dodge roll) |
| `LMB` | Chop / Melee / Shoot Recurve Bow / Place Building |
| `RMB` | Eat active food or cancel placement |
| `E` | Gather / Harvest Tidal Weir / Salvage Waystone Shrine / Feed Soot |
| `F` | Stoke nearest Stone Hearth |
| `Q` | Throw Ember Flask (spawns fire-pool & melts boss armor) |
| `G` | Toss Raw Meat Bait (lures predators & triggers Turf Clashes) |
| `T` / `O` | Toggle Light-Line Relays / Overcharge Light Network |
| `C` / `J` | Open 16-Recipe Crafting Drawer / Expedition Chronicle |
| `1–8` | Select hotbar slot (or pick Dilemma choice `[1]` / `[2]`) |

---

## Project Structure

```text
game/
  index.html              # Offline static entrypoint
  styles/hud.css          # Responsive full-viewport styling
  src/
    main.js               # Fixed-timestep simulation loop & orchestration
    config/               # Constants, biomes, creatures, recipes, dilemmas, forecast
    world/                # Day/night cycle, tides & snow-melt domes, weirs, rescue ship
    survival/             # Vitals, light-line BFS, crafting, building, gathering, dilemmas
    combat/               # Melee, ranged arrows, ember flasks, hitstop & player controller
    ai/                   # 5 creature brains + Soot camp hound brain
    camera/               # Threat-aware dynamic camera
    audio/                # Procedural WebAudio synthesizer
    render/               # Painterly atlas, terrain, articulated characters & lighting
    ui/                   # Woodcut HUD, crafting drawer, minimap, boss bar & codex
screenshots/              # 4 in-engine 1280x720 showcase captures
serve.ts                  # Local static dev server
LICENSE                   # MIT License
```

## License

[MIT](LICENSE)
