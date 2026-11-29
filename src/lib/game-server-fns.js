import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { advanceRoom } from "@/lib/game-engine.server";
import { ACTION_FOR_PHASE, NIGHT_PHASES, PHASE_META } from "@/lib/game-phases";
import { supabase } from "@/lib/supabaseClient";

const STALE_MS = 25000;
const PAUSE_FIRST_MS = 30000;
const PAUSE_NEXT_MS = 15000;

async function safeGet(table, id) {
  const { data } = await supabase.from(table).select("*").eq("id", id).single();
  return data || null;
}

async function findRoom(code) {
  const { data: rooms } = await supabase
    .from("rooms")
    .select("*")
    .eq("code", code.trim().toUpperCase())
    .neq("status", "finished")
    .order("created_at", { ascending: false })
    .limit(1);
  if (!rooms || rooms.length === 0) return null;
  return rooms[0];
}

async function buildView(room, playerId, guestId) {
  const { data: players } = await supabase
    .from("room_players")
    .select("*")
    .eq("room_id", room.id)
    .order("seat", { ascending: true });

  const { data: roleRecords } = await supabase
    .from("player_roles")
    .select("*")
    .eq("room_id", room.id);

  const { data: actions } = await supabase
    .from("game_actions")
    .select("*")
    .eq("room_id", room.id)
    .eq("round", room.round);

  const mine = playerId ? roleRecords?.find((record) => record.player_id === playerId) : null;
  const owns = Boolean(mine) && (guestId && mine.guest_id === guestId);

  const myAction = actions?.find((action) => action.actor_player_id === playerId && action.action_type !== "vote");
  const myVote = actions?.find((action) => action.actor_player_id === playerId && action.action_type === "vote");

  const tally = {};
  if (room.phase === "vote_result" || room.phase === "ended") {
    for (const action of (actions || []).filter((item) => item.action_type === "vote")) {
      const key = action.target_name || action.target_player_id;
      tally[key] = (tally[key] || 0) + 1;
    }
  }

  const checks =
    mine?.role_key === "detective"
      ? actions
          .filter((action) => action.action_type === "detective_check" && action.actor_player_id === playerId)
          .map((action) => ({ target_name: action.target_name, result: action.result }))
      : [];

  const { data: publicMessages } = await supabase
    .from("chat_messages")
    .select("*")
    .eq("room_id", room.id)
    .order("created_at", { ascending: false })
    .limit(50);

  let mafiaMessages = [];
  if (owns && mine?.role_key === "mafia") {
    const { data: mafiaData } = await supabase
      .from("mafia_messages")
      .select("*")
      .eq("room_id", room.id)
      .order("created_at", { ascending: false })
      .limit(50);
    mafiaMessages = (mafiaData || []).map((message) => ({ ...message, channel: "mafia" }));
  }

  const messages = [...(publicMessages || []), ...mafiaMessages].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );

  return {
    room,
    messages,
    players: (players || [])
      .sort((a, b) => (a.seat || 0) - (b.seat || 0))
      .map((player) => {
        const record = roleRecords?.find((item) => item.player_id === player.id);
        return {
          id: player.id,
          display_name: player.display_name,
          avatar: player.avatar,
          seat: player.seat,
          is_host: Boolean(player.is_host),
          is_alive: player.is_alive !== false,
          ...(room.phase === "ended" && record
            ? { role_name: record.role_name || "", team: record.team || "" }
            : {}),
        };
      }),
    myRole: owns
      ? {
          role_key: mine.role_key,
          role_name: mine.role_name,
          team: mine.team,
          description: mine.description,
        }
      : null,
    myTargetId: myAction?.target_player_id || null,
    myVoteId: myVote?.target_player_id || null,
    tally,
    checks,
  };
}

async function tickRoom(room) {
  const now = Date.now();
  const { data: players } = await supabase.from("room_players").select("*").eq("room_id", room.id);

  if (room.paused) {
    const pausedPlayer = players?.find((player) => player.id === room.paused_player_id);
    const returned = pausedPlayer?.last_seen && now - new Date(pausedPlayer.last_seen).getTime() < STALE_MS;
    const expired = now >= new Date(room.pause_until || 0).getTime();
    if (returned || expired) {
      const remaining = Math.max(0, Number(room.pause_remaining_ms) || 0);
      const patch = {
        paused: false,
        pause_until: "",
        pause_remaining_ms: 0,
        paused_player_id: "",
        paused_player_name: "",
        phase_ends_at: new Date(now + remaining).toISOString(),
      };
      await supabase.from("rooms").update(patch).eq("id", room.id);
      return { ...room, ...patch };
    }
    return room;
  }

  const stale = players?.find(
    (player) =>
      player.is_alive !== false &&
      player.last_seen &&
      now - new Date(player.last_seen).getTime() > STALE_MS
  );

  if (stale) {
    const remaining = Math.max(0, new Date(room.phase_ends_at || 0).getTime() - now);
    const grace = (stale.pause_count || 0) >= 1 ? PAUSE_NEXT_MS : PAUSE_FIRST_MS;
    const patch = {
      paused: true,
      pause_until: new Date(now + grace).toISOString(),
      pause_remaining_ms: remaining,
      paused_player_id: stale.id,
      paused_player_name: stale.display_name,
    };
    await supabase.from("rooms").update(patch).eq("id", room.id);
    await supabase.from("room_players").update({
      pause_count: (stale.pause_count || 0) + 1,
      last_seen: new Date(now).toISOString(),
    }).eq("id", stale.id);
    return { ...room, ...patch };
  }

  if (room.phase_ends_at && now < new Date(room.phase_ends_at).getTime()) return room;
  if (!room.phase || room.phase === "lobby" || room.phase === "ended") return room;
  return advanceRoom(room);
}

export const tickGame = createServerFn({ method: "POST" })
  .validator(
    z.object({
      code: z.string().min(4).max(8),
      playerId: z.string().max(80).optional(),
      guestId: z.string().max(80).optional(),
    })
  )
  .handler(async ({ data }) => {
    const room = await findRoom(data.code);
    if (!room) return null;

    const current = room.status === "playing" ? await tickRoom(room) : room;
    return buildView(current, data.playerId, data.guestId);
  });

export const heartbeat = createServerFn({ method: "POST" })
  .validator(z.object({ playerId: z.string().max(80) }))
  .handler(async ({ data }) => {
    try {
      await supabase.from("room_players").update({ last_seen: new Date().toISOString() }).eq("id", data.playerId);
    } catch {
      return { ok: false };
    }
    return { ok: true };
  });

export const submitNightAction = createServerFn({ method: "POST" })
  .validator(z.object({ playerId: z.string(), targetPlayerId: z.string() }))
  .handler(async ({ data }) => {
    const player = await safeGet("room_players", data.playerId);
    if (!player) return { ok: false, error: "لم نجد مقعدك في الغرفة" };

    const room = await safeGet("rooms", player.room_id);
    if (!room || room.status !== "playing") return { ok: false, error: "اللعبة غير جارية" };
    if (player.is_alive === false) return { ok: false, error: "أنت خارج اللعبة" };

    const requiredRole = PHASE_META[room.phase]?.role;
    if (!requiredRole) return { ok: false, error: "لا توجد حركة في هذه المرحلة" };

    const { data: roleRecords } = await supabase
      .from("player_roles")
      .select("*")
      .eq("room_id", room.id)
      .eq("player_id", player.id);
    if (!roleRecords || roleRecords.length === 0 || roleRecords[0].role_key !== requiredRole) {
      return { ok: false, error: "هذه المرحلة ليست لدورك" };
    }

    const target = await safeGet("room_players", data.targetPlayerId);
    if (!target || target.room_id !== room.id || target.is_alive === false) {
      return { ok: false, error: "الهدف غير متاح" };
    }
    if (target.id === player.id && requiredRole !== "doctor") {
      return { ok: false, error: "لا يمكنك اختيار نفسك" };
    }

    const actionType = ACTION_FOR_PHASE[requiredRole];

    if (requiredRole === "sniper") {
      const { data: used } = await supabase
        .from("game_actions")
        .select("*")
        .eq("room_id", room.id)
        .eq("action_type", "sniper_shot");
      if (used?.some((action) => action.actor_player_id === player.id && action.round !== room.round)) {
        return { ok: false, error: "استهلكت رصاصتك الوحيدة" };
      }
    }

    const { data: previous } = await supabase
      .from("game_actions")
      .select("*")
      .eq("room_id", room.id)
      .eq("round", room.round)
      .eq("action_type", actionType)
      .eq("actor_player_id", player.id);
    for (const item of previous || []) {
      await supabase.from("game_actions").delete().eq("id", item.id);
    }

    await supabase.from("game_actions").insert({
      room_id: room.id,
      round: room.round,
      phase: "night",
      action_type: actionType,
      actor_player_id: player.id,
      actor_name: player.display_name,
      target_player_id: target.id,
      target_name: target.display_name,
    });

    return { ok: true };
  });

export const submitVote = createServerFn({ method: "POST" })
  .validator(z.object({ playerId: z.string(), targetPlayerId: z.string() }))
  .handler(async ({ data }) => {
    const player = await safeGet("room_players", data.playerId);
    if (!player) return { ok: false, error: "لم نجد مقعدك في الغرفة" };

    const room = await safeGet("rooms", player.room_id);
    if (!room || room.status !== "playing") return { ok: false, error: "اللعبة غير جارية" };
    if (room.phase !== "voting") return { ok: false, error: "التصويت مغلق الآن" };
    if (player.is_alive === false) return { ok: false, error: "اللاعبون خارج اللعبة لا يصوّتون" };

    const target = await safeGet("room_players", data.targetPlayerId);
    if (!target || target.room_id !== room.id || target.is_alive === false) {
      return { ok: false, error: "الهدف غير متاح" };
    }
    if (target.id === player.id) return { ok: false, error: "لا يمكنك التصويت لنفسك" };

    const { data: previous } = await supabase
      .from("game_actions")
      .select("*")
      .eq("room_id", room.id)
      .eq("round", room.round)
      .eq("action_type", "vote")
      .eq("actor_player_id", player.id);
    for (const item of previous || []) {
      await supabase.from("game_actions").delete().eq("id", item.id);
    }

    await supabase.from("game_actions").insert({
      room_id: room.id,
      round: room.round,
      phase: "voting",
      action_type: "vote",
      actor_player_id: player.id,
      actor_name: player.display_name,
      target_player_id: target.id,
      target_name: target.display_name,
    });

    return { ok: true };
  });

export const updateRoomSettings = createServerFn({ method: "POST" })
  .validator(
    z.object({
      playerId: z.string(),
      settings: z.object({
        duration_mafia: z.number().int().min(10).max(180),
        duration_doctor: z.number().int().min(10).max(180),
        duration_detective: z.number().int().min(10).max(180),
        duration_sniper: z.number().int().min(10).max(180),
        duration_day: z.number().int().min(5).max(180),
        duration_voting: z.number().int().min(10).max(180),
        duration_vote_result: z.number().int().min(5).max(180),
        mafia_count: z.number().int().min(0).max(10),
        sniper_enabled: z.boolean(),
        mode: z.enum(["classic", "fast", "expert"]),
      }),
    })
  )
  .handler(async ({ data }) => {
    const player = await safeGet("room_players", data.playerId);
    if (!player || !player.is_host) return { ok: false, error: "التعديل متاح للمضيف فقط" };

    const room = await safeGet("rooms", player.room_id);
    if (!room) return { ok: false, error: "الغرفة غير موجودة" };
    if (room.status !== "waiting") return { ok: false, error: "لا يمكن تعديل المدد بعد بدء اللعبة" };

    await supabase.from("rooms").update(data.settings).eq("id", room.id);
    return { ok: true };
  });

export const sendMessage = createServerFn({ method: "POST" })
  .validator(z.object({ playerId: z.string(), text: z.string().min(1).max(300) }))
  .handler(async ({ data }) => {
    const player = await safeGet("room_players", data.playerId);
    if (!player) return { ok: false, error: "لم نجد مقعدك في الغرفة" };

    const room = await safeGet("rooms", player.room_id);
    if (!room) return { ok: false, error: "الغرفة غير موجودة" };
    if (player.is_alive === false) return { ok: false, error: "اللاعبون خارج اللعبة لا يشاركون في الدردشة" };

    const text = data.text.trim();
    if (!text) return { ok: false, error: "اكتب رسالة أولاً" };

    const isNight = NIGHT_PHASES.includes(room.phase);
    const { data: roleRecords } = await supabase
      .from("player_roles")
      .select("*")
      .eq("room_id", room.id)
      .eq("player_id", player.id);
    const isMafia = roleRecords?.[0]?.role_key === "mafia";

    if (isNight) {
      if (!isMafia) return { ok: false, error: "الدردشة العامة مغلقة أثناء الليل" };
      await supabase.from("mafia_messages").insert({
        room_id: room.id,
        room_code: room.code,
        author_player_id: player.id,
        author_name: player.display_name,
        author_avatar: player.avatar || "",
        text,
        round: room.round,
        phase: room.phase,
      });
      return { ok: true, channel: "mafia" };
    }

    if (!["lobby", "day", "voting", "vote_result"].includes(room.phase)) {
      return { ok: false, error: "الدردشة مغلقة في هذه المرحلة" };
    }

    await supabase.from("chat_messages").insert({
      room_id: room.id,
      room_code: room.code,
      author_player_id: player.id,
      author_name: player.display_name,
      author_avatar: player.avatar || "",
      text,
      round: room.round,
      phase: room.phase,
    });
    return { ok: true, channel: "public" };
  });
