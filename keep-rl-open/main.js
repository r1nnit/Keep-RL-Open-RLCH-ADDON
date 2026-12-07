// Keep RL Open - main process part.
// After a series the hub closes Rocket League (closeGameAfterSeries: "exit" over RCON, then the RLBot server and
// the game are stopped). With this addon, for careers that have it, Rocket League is left open where the last
// game ended and the RLBot server keeps running, so the next match starts in the open game, the way the games
// inside a series already do. Everything else the hub does after a series (the in-game curtain) still happens.
//
// After training (1.1.0): when a drill ends, the hub's drills.js shows "Heading back to your career", asks
// Rocket League to close (taskkill) and waits for it to go. For careers with this addon that close is turned into a
// harmless command, and the drill is told the game is gone so it finishes straight away (instead of waiting 20 s);
// Rocket League stays open, with RLBot still running, for the next drill or match.
// The game's files are not changed.
const childProcess = require("child_process");
const ID = "keep-rl-open";

module.exports = function (hub) {
  function activeState() {
    const state = hub.state();
    if (!state) return null;
    const listed = !!(state.hubPlus && Array.isArray(state.hubPlus.on) && state.hubPlus.on.includes(ID));
    return hub.isOn(state) || listed ? state : null;
  }
  const get = (name) => { try { return hub.get("main", name); } catch (e) { return undefined; } };

  hub.onSnapshot((snap) => { snap.keepRlOpen = { on: true }; });

  setupTraining();

  const original = get("closeGameAfterSeries");
  if (typeof original !== "function") {
    hub.log("closeGameAfterSeries was not found in this game version: Rocket League will still close after a series");
    return;
  }

  const keep = async function () {
    let st = null;
    try { st = activeState(); } catch (e) { st = null; }
    if (!st) return original.apply(this, arguments);
    if (st.pendingMatch != null) return;   // as the game: only once the series is over

    // Nothing is sent to the game: it stays where the last game ended, exactly as it does between the games of a
    // series, and the RLBot server stays up, so the next match starts in it the same way.
    hub.log("after the series: Rocket League kept open, RLBot left running for the next match");
    try { const lower = get("lowerCurtain"); if (typeof lower === "function") lower(); } catch (e) { /* not important */ }
  };
  keep.__hubPlusAddon = ID;   // checked above against the loaded save itself
  hub.set("main", "closeGameAfterSeries", keep);
  hub.log(get("closeGameAfterSeries") === keep ? "ready" : "could not hook the after-series close");

  // ---- after training ----
  function setupTraining() {
    // 1. The drill's watcher of the game window (setup/drill-game-watch.js). drills.js reads watchGame when the hub
    //    window opens, after addons load, so wrapping the export here reaches it. The wrapper only remembers the
    //    newest drill's callback, to tell it the game has gone once this addon has kept it open.
    let lastUpdate = null;
    const watchKey = Object.keys(require.cache).find((k) => /[\\/]setup[\\/]drill-game-watch\.js$/i.test(k));
    const watchMod = watchKey && require.cache[watchKey] && require.cache[watchKey].exports;
    if (watchMod && typeof watchMod.watchGame === "function" && !watchMod.watchGame.__keepRlOpen) {
      const watchGame = watchMod.watchGame;
      const wrapped = function (onUpdate, onError) {
        const mine = typeof onUpdate === "function" ? onUpdate : null;
        lastUpdate = mine;
        return watchGame.call(this, mine ? function (info) { return mine.apply(this, arguments); } : onUpdate, onError);
      };
      wrapped.__keepRlOpen = true;
      watchMod.watchGame = wrapped;
    } else if (!watchMod) {
      hub.log("the drill window watcher was not found: after training the hub will wait about 20 seconds before showing again");
    }

    // 2. The close itself: drills.js starts "taskkill /IM RocketLeague.exe" (and "/F" a few seconds later). Every
    //    process the hub starts goes through ChildProcess.prototype.spawn; only a taskkill of RocketLeague.exe that
    //    comes from drills.js, on a career with this addon, is changed (to "taskkill /?", which only prints its help).
    const proto = childProcess.ChildProcess && childProcess.ChildProcess.prototype;
    if (!proto || typeof proto.spawn !== "function" || proto.spawn.__keepRlOpen) return;
    const spawn = proto.spawn;
    let lastKept = 0;
    const wrappedSpawn = function (options) {
      try {
        const file = String((options && options.file) || "");
        const args = options && Array.isArray(options.args) ? options.args : [];
        if (/(^|[\\/])taskkill(\.exe)?$/i.test(file) && args.some((a) => /^rocketleague\.exe$/i.test(String(a)))
            && /[\\/]drills\.js:\d/.test(String(new Error().stack || "")) && activeState()) {
          options = Object.assign({}, options, { args: [args[0] || "taskkill", "/?"] });
          const now = Date.now();
          if (now - lastKept > 3000) {
            lastKept = now;
            hub.log("after training: Rocket League kept open, RLBot left running");
            const tell = lastUpdate;
            if (tell) setTimeout(() => { try { tell({ running: false, bounds: null }); } catch (e) { /* the drill is already over */ } }, 150);
          }
        }
      } catch (e) { /* leave the command as it was */ }
      return spawn.call(this, options);
    };
    wrappedSpawn.__keepRlOpen = true;
    proto.spawn = wrappedSpawn;
  }
};
