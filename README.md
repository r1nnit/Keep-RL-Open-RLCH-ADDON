# Keep RL Open — an RLC Hub Addon Manager addon

By **r1nnit** · for RL Career Hub 0.2.0-beta.35 and later · manager and player careers · MIT license

The hub closes Rocket League after every series and after every training drill, so the game keeps launching
again. With this addon it stays open.

## After a series

Rocket League stays open where the last game ended and the RLBot server keeps running, so the next match starts in
the open game — the same way the games inside a series already do. The end-of-series card and the in-game curtain
still work.

## After training (new in 1.1.0)

When a drill ends, the hub normally closes Rocket League and waits for it to go before coming back. With this addon
the game stays open where the drill ended, RLBot keeps running, and the hub comes back straight away.

## Good to know

- The hub still restarts Rocket League when it has to: for example when an event poster has to go up or come down
  in the arena before a match, if something went wrong with a match, or when you cancel one.
- If anything ever acts up after a long session, close Rocket League yourself: the next match starts everything
  fresh, as it would without the addon.
- Careers without the addon behave exactly as before. The game's files are not changed.

## Needs

- [RLC Hub Addon Manager](https://github.com/Dizuyte/RLC-Hub-Addon-Manager).

## Install

1. Download the latest release (`Keep-RL-Open-v1.1.0.zip`), or this repository (green **Code** button > **Download ZIP**).
2. Close RLC Hub Addon Manager.
3. Put the `keep-rl-open` folder in `Documents\RLC Hub Addon Manager\addons`
   (you get `addons\keep-rl-open` with `addon.json`, `main.js` and `ui.js`).
4. Start RLC Hub Addon Manager and turn **Keep RL Open** on for your save
   (new career picker, or Setup > **Change the addons of this save**).

## Updating from an older version

1. Close RLC Hub Addon Manager.
2. Delete `Documents\RLC Hub Addon Manager\addons\keep-rl-open`.
3. Put the new `keep-rl-open` folder in the addons folder and start RLC Hub Addon Manager again.
   The addon stays on for your saves; there are no settings to lose.

## License

MIT — see [LICENSE](LICENSE). Not affiliated with RL Career Hub, Psyonix or Epic Games.
