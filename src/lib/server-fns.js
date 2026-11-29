import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { GAME_MODES } from "@/lib/game-phases";
import { supabase } from "@/lib/supabaseClient";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const MIN_PLAYERS = 5;
const MAX_PLAYERS = 15;

const FALLBACK_ROLES = [
  { key: "mafia", name_ar: "مافيا", team: "mafia", night_action: true, min_players: 0, max_per_game: 0, sort_order: 1, description: "تختار ضحية كل ليلة وتضلّل النقاش نهاراً." },
  { key: "doctor", name_ar: "طبيب", team: "town", night_action: true, min_players: 5, max_per_game: 1, sort_order: 2, description: "يحمي لاعباً واحداً كل ليلة من محاولة القتل." },
  { key: "detective", name_ar: "محقق", team: "town", night_action: true, min_players: 6, max_per_game: 1, sort_order: 3, description: "يتحقق من حقيقة لاعب واحد كل ليلة." },
  { key: "sniper", name_ar: "قناص", team: "town", night_action: true, min_players: 8, max_per_game: 1, sort_order: 4, description: "يملك رصاصة واحدة قد تحسم اللعبة." },
  { key: "villager", name_ar: "قروي", team: "town", night_action: false, min_players: 0, max_per_game: 0, sort_order: 5, description: "لا يملك سلاحاً غير صوته في التصويت." },
];

const randomCode = () =>
  Array.from({ length: 6 }, () => CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]).join("");

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDeck(count, roles, options = {}) {
  const active = roles.length ? roles : FALLBACK_ROLES;
  const byKey = Object.fromEntries(active.map((role) => [role.key, role]));
  const mafiaRole = byKey.mafia || FALLBACK_ROLES[0];
  const villagerRole = byKey.villager || FALLBACK_ROLES[4];
  const requested = Number(options.mafiaCount) || 0;
  const mafiaCount =
    requested > 0
      ? Math.min(Math.max(1, requested), Math.max(1, count - 2))
      : Math.max(1, Math.round(count / 3));
  const deck = Array.from({ length: mafiaCount }, () => mafiaRole);
  let remaining = count - mafiaCount;

  const specials = active
    .filter(
      (role) =>
        role.key !== "mafia" &&
        role.key !== "villager" &&
        role.night_action !== false &&
        (options.sniperEnabled !== false || role.key !== "sniper")
    )
    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

  for (const role of specials) {
    if (remaining <= 0) break;
    if ((role.min_players || 0) > count) continue;
    const cap = role.max_per_game > 0 ? role.max_per_game : 1;
    for (let i = 0; i < cap && remaining > 0; i += 1) {
      deck.push(role);
      remaining -= 1;
    }
  }

  while (remaining > 0) {
    deck.push(villagerRole);
    remaining -= 1;
  }

  return shuffle(deck);
}

const guestShape = {
  guestId: z.string().min(6).max(80).optional(),
  guestName: z.string().min(2).max(24).optional(),
  guestAvatar: z.string().max(8).optional(),
};

export const createRoom = createServerFn({ method: "POST" })
  .validator(
    z.object({
      maxPlayers: z.number().int().min(MIN_PLAYERS).max(MAX_PLAYERS),
      mode: z.enum(["classic", "fast", "expert"]).optional(),
      ...guestShape,
    })
  )
  .handler(async ({ data }) => {
    let code = randomCode();
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const { data: existing } = await supabase.from("rooms").select("code").eq("code", code).eq("status", "waiting");
      if (!existing || existing.length === 0) break;
      code = randomCode();
    }

    const mode = GAME_MODES[data.mode] ? data.mode : "classic";
    const { data: room, error: roomError } = await supabase
      .from("rooms")
      .insert({
        code,
        status: "waiting",
        phase: "lobby",
        mode,
        ...GAME_MODES[mode].values,
        min_players: MIN_PLAYERS,
        max_players: data.maxPlayers,
        players_count: 1,
        round: 0,
        host_name: data.guestName || "مضيف",
        host_guest_id: data.guestId || "",
      })
      .select()
      .single();

    if (roomError) return { ok: false, error: roomError.message };

    const { data: player, error: playerError } = await supabase
      .from("room_players")
      .insert({
        room_id: room.id,
        room_code: code,
        guest_id: data.guestId || "",
        display_name: data.guestName || "مضيف",
        avatar: data.guestAvatar || "🎩",
        is_host: true,
        is_ready: true,
        is_alive: true,
        seat: 1,
      })
      .select()
      .single();

    if (playerError) return { ok: false, error: playerError.message };

    return { ok: true, room, player };
  });

export const joinRoom = createServerFn({ method: "POST" })
  .validator(z.object({ code: z.string().min(4).max(8), ...guestShape }))
  .handler(async ({ data }) => {
    const code = data.code.trim().toUpperCase();

    const { data: rooms } = await supabase
      .from("rooms")
      .select("*")
      .eq("code", code)
      .neq("status", "finished")
      .order("created_at", { ascending: false })
      .limit(1);

    if (!rooms || rooms.length === 0) return { ok: false, error: "لم نجد غرفة بهذا الرمز" };

    const room = rooms[0];

    const { data: players } = await supabase
      .from("room_players")
      .select("*")
      .eq("room_id", room.id);

    if (players.length >= room.max_players) return { ok: false, error: "الغرفة ممتلئة" };
    if (room.status !== "waiting") return { ok: false, error: "اللعبة بدأت بالفعل في هذه الغرفة" };

    const { data: player, error } = await supabase
      .from("room_players")
      .insert({
        room_id: room.id,
        room_code: room.code,
        guest_id: data.guestId || "",
        display_name: data.guestName || "لاعب",
        avatar: data.guestAvatar || "🎩",
        is_host: false,
        is_ready: true,
        is_alive: true,
        seat: (players?.length || 0) + 1,
      })
      .select()
      .single();

    if (error) return { ok: false, error: error.message };

    await supabase.from("rooms").update({ players_count: (players?.length || 0) + 1 }).eq("id", room.id);

    return { ok: true, room, player };
  });

export const getRoom = createServerFn({ method: "GET" })
  .validator(z.object({ code: z.string().min(4).max(8) }))
  .handler(async ({ data }) => {
    const code = data.code.trim().toUpperCase();

    const { data: rooms } = await supabase
      .from("rooms")
      .select("*")
      .eq("code", code)
      .neq("status", "finished")
      .order("created_at", { ascending: false })
      .limit(1);

    if (!rooms || rooms.length === 0) return { room: null, players: [] };

    const room = rooms[0];

    const { data: players } = await supabase
      .from("room_players")
      .select("*")
      .eq("room_id", room.id)
      .order("seat", { ascending: true });

    return {
      room,
      players: (players || []).map((player) => ({
        id: player.id,
        display_name: player.display_name,
        avatar: player.avatar,
        is_host: Boolean(player.is_host),
        seat: player.seat,
        is_alive: player.is_alive !== false,
      })),
    };
  });

export const leaveRoom = createServerFn({ method: "POST" })
  .validator(z.object({ roomId: z.string(), playerId: z.string() }))
  .handler(async ({ data }) => {
    await supabase.from("room_players").delete().eq("id", data.playerId);

    const { data: rest } = await supabase.from("room_players").select("*").eq("room_id", data.roomId);
    const { data: room } = await supabase.from("rooms").select("*").eq("id", data.roomId).single();

    if (!room) return { ok: true };

    if (!rest || rest.length === 0) {
      await supabase.from("rooms").delete().eq("id", data.roomId);
      return { ok: true, roomClosed: true };
    }

    const patch = { players_count: rest.length };
    const hostPlayer = rest.find((p) => p.is_host);
    if (hostPlayer && hostPlayer.id === data.playerId) {
      const next = rest.sort((a, b) => (a.seat || 0) - (b.seat || 0))[0];
      await supabase.from("room_players").update({ is_host: true }).eq("id", next.id);
      patch.host_user_id = next.user_id || "";
      patch.host_guest_id = next.guest_id || "";
      patch.host_name = next.display_name;
    }

    await supabase.from("rooms").update(patch).eq("id", data.roomId);
    return { ok: true };
  });

export const startGame = createServerFn({ method: "POST" })
  .validator(z.object({ roomId: z.string(), playerId: z.string() }))
  .handler(async ({ data }) => {
    const { data: player } = await supabase.from("room_players").select("*").eq("id", data.playerId).single();
    if (!player || !player.is_host) return { ok: false, error: "بدء اللعبة متاح للمضيف فقط" };

    const { data: room } = await supabase.from("rooms").select("*").eq("id", data.roomId).single();
    if (!room) return { ok: false, error: "الغرفة غير موجودة" };
    if (room.status !== "waiting") return { ok: false, error: "اللعبة بدأت بالفعل" };

    const { data: players } = await supabase.from("room_players").select("*").eq("room_id", room.id);
    if (!players || players.length < MIN_PLAYERS) {
      return { ok: false, error: `تحتاج ${MIN_PLAYERS} لاعبين على الأقل لبدء اللعبة` };
    }

    const deck = buildDeck(players.length, FALLBACK_ROLES, {
      mafiaCount: room.mafia_count,
      sniperEnabled: room.sniper_enabled !== false,
    });
    const seated = shuffle(players);

    await supabase.from("player_roles").delete().eq("room_id", room.id);

    const roleInserts = seated.map((target, index) => ({
      room_id: room.id,
      player_id: target.id,
      user_id: target.user_id || "",
      guest_id: target.guest_id || "",
      role_key: deck[index].key,
      role_name: deck[index].name_ar,
      team: deck[index].team,
      description: deck[index].description || "",
      is_revealed: false,
    }));

    await supabase.from("player_roles").insert(roleInserts);

    const stamp = new Date().toISOString();
    await supabase
      .from("room_players")
      .update({ last_seen: stamp, is_alive: true, pause_count: 0 })
      .eq("room_id", room.id);

    const mafiaSeconds = Number(room.duration_mafia) > 0 ? Number(room.duration_mafia) : 30;
    await supabase.from("rooms").update({
      status: "playing",
      phase: "mafia",
      round: 1,
      phase_started_at: stamp,
      phase_ends_at: new Date(Date.now() + mafiaSeconds * 1000).toISOString(),
      paused: false,
      pause_until: "",
      pause_remaining_ms: 0,
      paused_player_id: "",
      paused_player_name: "",
      last_result: "",
      winner: "none",
      players_count: players.length,
      started_at: stamp,
    }).eq("id", room.id);

    return { ok: true };
  });

export const getMyRole = createServerFn({ method: "POST" })
  .validator(z.object({ playerId: z.string(), guestId: z.string().max(80).optional() }))
  .handler(async ({ data }) => {
    const { data: records } = await supabase.from("player_roles").select("*").eq("player_id", data.playerId);
    if (!records || records.length === 0) return null;

    const record = records[0];
    const ownsIt = data.guestId && record.guest_id && record.guest_id === data.guestId;
    if (!ownsIt) return null;

    return {
      role_key: record.role_key,
      role_name: record.role_name,
      team: record.team,
      description: record.description,
    };
  });

export const findUserByEmail = createServerFn({ method: "POST" })
  .validator(z.object({ email: z.string().min(3).max(120) }))
  .handler(async ({ data }) => {
    const target = String(data.email).trim().toLowerCase();
    const { data: users } = await supabase.from("users").select("*").eq("email", target);
    if (!users || users.length === 0) return { ok: false, error: "لا يوجد لاعب بهذا البريد" };

    return {
      ok: true,
      user: {
        id: users[0].id,
        name: users[0].display_name || users[0].email.split("@")[0],
        avatar: users[0].avatar || "",
      },
    };
  });

export const sendFriendRequest = createServerFn({ method: "POST" })
  .validator(z.object({ email: z.string().min(3).max(120) }))
  .handler(async ({ data }) => {
    const target = String(data.email).trim().toLowerCase();
    const { data: users } = await supabase.from("users").select("*").eq("email", target);
    if (!users || users.length === 0) return { ok: false, error: "لا يوجد لاعب بهذا البريد" };
    const other = users[0];

    const { data: existing } = await supabase
      .from("friendships")
      .select("*")
      .or(`and(requester_id.eq.${other.id},addressee_id.eq.${other.id}),and(requester_id.eq.${other.id},addressee_id.eq.${other.id})`);

    if (existing && existing.length > 0) {
      if (existing[0].status === "accepted") return { ok: false, error: "هذا اللاعب موجود في أصدقائك" };
      if (existing[0].status === "pending") return { ok: false, error: "هناك طلب معلّق بينكما بالفعل" };
    }

    await supabase.from("friendships").insert({
      requester_id: other.id,
      requester_name: "لاعب",
      addressee_id: other.id,
      addressee_name: other.display_name || other.email,
      addressee_email: other.email,
      status: "pending",
    });

    return { ok: true, message: `تم إرسال طلب صداقة إلى ${other.display_name || other.email}` };
  });

export const getFriendsPresence = createServerFn({ method: "POST" }).handler(async () => {
  return { ok: true, presence: {} };
});
