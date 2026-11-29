import { DEFAULT_DURATIONS, NIGHT_PHASES, PHASE_META } from "@/lib/game-phases";
import { supabase } from "@/lib/supabaseClient";

const iso = (ms) => new Date(ms).toISOString();
const nameMap = (players) => Object.fromEntries(players.map((player) => [player.id, player.display_name]));

function durationFor(room, phase) {
  const key = PHASE_META[phase]?.durationKey;
  if (!key) return 0;
  const value = Number(room[key]);
  if (Number.isFinite(value) && value > 0) return value;
  return DEFAULT_DURATIONS[key] || 20;
}

async function setPhase(room, phase, now, extra = {}) {
  const seconds = durationFor(room, phase);
  const patch = {
    phase,
    phase_started_at: iso(now),
    phase_ends_at: seconds ? iso(now + seconds * 1000) : "",
    paused: false,
    pause_until: "",
    pause_remaining_ms: 0,
    paused_player_id: "",
    paused_player_name: "",
    ...extra,
  };
  await supabase.from("rooms").update(patch).eq("id", room.id);
  return { ...room, ...patch };
}

function nextNightPhase(current, players, roleByPlayer) {
  const living = players.filter((player) => player.is_alive !== false);
  const start = current ? NIGHT_PHASES.indexOf(current) + 1 : 0;
  for (let i = Math.max(0, start); i < NIGHT_PHASES.length; i += 1) {
    const key = NIGHT_PHASES[i];
    if (living.some((player) => roleByPlayer[player.id]?.role_key === key)) return key;
  }
  return "resolve";
}

function pickMostVoted(actions) {
  const counts = {};
  for (const action of actions) {
    if (!action.target_player_id) continue;
    counts[action.target_player_id] = (counts[action.target_player_id] || 0) + 1;
  }
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  if (!entries.length) return null;
  const top = entries[0][1];
  const tied = entries.filter(([, count]) => count === top).map(([id]) => id);
  return tied[Math.floor(Math.random() * tied.length)];
}

function checkWin(players, roleByPlayer) {
  const living = players.filter((player) => player.is_alive !== false);
  const mafia = living.filter((player) => roleByPlayer[player.id]?.team === "mafia").length;
  const town = living.length - mafia;
  if (mafia === 0) return "town";
  if (mafia >= town) return "mafia";
  return null;
}

async function awardStats(players, roleByPlayer, winner) {
  // Stats updating can be added later when auth is fully integrated
  return;
}

async function finishGame(room, players, roleByPlayer, now, winner, lastResult) {
  return setPhase(room, "ended", now, { status: "finished", winner, last_result: lastResult });
}

async function resolveNight(room, players, roleByPlayer, now) {
  const { data: actions } = await supabase
    .from("game_actions")
    .select("*")
    .eq("room_id", room.id)
    .eq("round", room.round);
  const names = nameMap(players);

  const mafiaTarget = pickMostVoted((actions || []).filter((action) => action.action_type === "mafia_kill"));
  const saveAction = (actions || []).find((action) => action.action_type === "doctor_save");
  const shotAction = (actions || []).find((action) => action.action_type === "sniper_shot");
  const checks = (actions || []).filter((action) => action.action_type === "detective_check");

  const lines = [];
  const deaths = new Set();

  if (mafiaTarget) {
    if (saveAction && saveAction.target_player_id === mafiaTarget) {
      lines.push(`الطبيب أنقذ ${names[mafiaTarget] || "أحد اللاعبين"} من محاولة القتل`);
    } else {
      deaths.add(mafiaTarget);
      lines.push(`قتلت المافيا ${names[mafiaTarget] || "أحد اللاعبين"}`);
    }
  } else {
    lines.push("لم تختَر المافيا هدفاً هذه الليلة");
  }

  if (shotAction?.target_player_id) {
    deaths.add(shotAction.target_player_id);
    lines.push(`القناص أصاب ${names[shotAction.target_player_id] || "أحد اللاعبين"}`);
  }

  for (const check of checks) {
    const verdict = roleByPlayer[check.target_player_id]?.team === "mafia" ? "مافيا" : "بريء";
    await supabase.from("game_actions").update({ result: verdict }).eq("id", check.id);
  }

  const deadIds = [...deaths].filter((id) => players.some((player) => player.id === id && player.is_alive !== false));
  for (const id of deadIds) {
    await supabase.from("room_players").update({ is_alive: false }).eq("id", id);
  }

  const updatedPlayers = players.map((player) => (deadIds.includes(player.id) ? { ...player, is_alive: false } : player));
  const winner = checkWin(updatedPlayers, roleByPlayer);
  const lastResult = lines.join(" • ");

  if (winner) {
    return finishGame(
      room,
      updatedPlayers,
      roleByPlayer,
      now,
      winner,
      `${lastResult} • ${winner === "mafia" ? "فازت المافيا" : "فاز أهل البلدة"}`
    );
  }

  return setPhase(room, "day", now, { last_result: lastResult });
}

async function resolveVote(room, players, roleByPlayer, now) {
  const { data: actions } = await supabase
    .from("game_actions")
    .select("*")
    .eq("room_id", room.id)
    .eq("round", room.round)
    .eq("action_type", "vote");
  const names = nameMap(players);
  const counts = {};
  for (const action of actions || []) {
    if (!action.target_player_id) continue;
    counts[action.target_player_id] = (counts[action.target_player_id] || 0) + 1;
  }

  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  let eliminated = null;
  if (sorted.length) {
    const top = sorted[0][1];
    const tied = sorted.filter(([, count]) => count === top);
    if (tied.length === 1) eliminated = tied[0][0];
  }

  let updatedPlayers = players;
  let lastResult;
  if (eliminated) {
    await supabase.from("room_players").update({ is_alive: false }).eq("id", eliminated);
    updatedPlayers = players.map((player) => (player.id === eliminated ? { ...player, is_alive: false } : player));
    lastResult = `أُقصى ${names[eliminated] || "أحد اللاعبين"} بالتصويت`;
  } else {
    lastResult = actions?.length ? "تعادل في التصويت، لم يُقصَ أحد" : "لم يصوّت أحد، لم يُقصَ أحد";
  }

  const winner = checkWin(updatedPlayers, roleByPlayer);
  return setPhase(room, "vote_result", now, winner ? { last_result: lastResult, winner } : { last_result: lastResult });
}

export async function advanceRoom(room) {
  const now = Date.now();
  const { data: players } = await supabase.from("room_players").select("*").eq("room_id", room.id);
  const { data: roleRecords } = await supabase.from("player_roles").select("*").eq("room_id", room.id);
  const roleByPlayer = Object.fromEntries(roleRecords?.map((record) => [record.player_id, record]) || []);

  switch (room.phase) {
    case "mafia":
    case "doctor":
    case "detective":
    case "sniper":
      return setPhase(room, nextNightPhase(room.phase, players || [], roleByPlayer), now);
    case "resolve":
      return resolveNight(room, players || [], roleByPlayer, now);
    case "day":
      return setPhase(room, "voting", now);
    case "voting":
      return resolveVote(room, players || [], roleByPlayer, now);
    case "vote_result":
      if (room.winner && room.winner !== "none") {
        return finishGame(room, players || [], roleByPlayer, now, room.winner, room.last_result);
      }
      return setPhase(room, nextNightPhase("", players || [], roleByPlayer), now, {
        round: (room.round || 1) + 1,
        last_result: "",
        winner: "none",
      });
    default:
      return room;
  }
}
