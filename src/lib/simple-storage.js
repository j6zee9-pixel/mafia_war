/**
 * simple-storage.js
 * طبقة تخزين محلية بسيطة باستخدام localStorage وبديل مؤقت عن قاعدة بيانات Base44.
 * جميع البيانات تُحفظ في متصفح المستخدم (client-side only) للمرحلة التجريبية.
 * في المراحل القادمة سيتم ربطها بقاعدة بيانات حقيقية (Supabase / Cloudflare D1).
 */

const STORAGE_KEYS = {
  rooms: "mafia_rooms",
  roomPlayers: "mafia_room_players",
  playerRoles: "mafia_player_roles",
  gameActions: "mafia_game_actions",
  chatMessages: "mafia_chat_messages",
  mafiaMessages: "mafia_mafia_messages",
  users: "mafia_users",
  friendships: "mafia_friendships",
  roomInvites: "mafia_room_invites",
  guests: "mafia_guests",
};

/**
 * قراءة مجموعة من التخزين المحلي
 */
function read(key) {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * كتابة مجموعة إلى التخزين المحلي
 */
function write(key, data) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    /* ignore storage failures */
  }
}

/**
 * إنشاء معرف فريد بسيط
 */
function generateId() {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * كائنات التخزين (in-memory + localStorage sync)
 */
const storage = {
  rooms: [],
  roomPlayers: [],
  playerRoles: [],
  gameActions: [],
  chatMessages: [],
  mafiaMessages: [],
  users: [],
  friendships: [],
  roomInvites: [],
  guests: [],
};

/**
 * تحميل جميع البيانات من localStorage عند البدء
 */
export function loadStorage() {
  if (typeof window === "undefined") return;
  storage.rooms = read(STORAGE_KEYS.rooms);
  storage.roomPlayers = read(STORAGE_KEYS.roomPlayers);
  storage.playerRoles = read(STORAGE_KEYS.playerRoles);
  storage.gameActions = read(STORAGE_KEYS.gameActions);
  storage.chatMessages = read(STORAGE_KEYS.chatMessages);
  storage.mafiaMessages = read(STORAGE_KEYS.mafiaMessages);
  storage.users = read(STORAGE_KEYS.users);
  storage.friendships = read(STORAGE_KEYS.friendships);
  storage.roomInvites = read(STORAGE_KEYS.roomInvites);
  storage.guests = read(STORAGE_KEYS.guests);
}

/**
 * حفظ جميع البيانات إلى localStorage
 */
export function saveStorage() {
  if (typeof window === "undefined") return;
  write(STORAGE_KEYS.rooms, storage.rooms);
  write(STORAGE_KEYS.roomPlayers, storage.roomPlayers);
  write(STORAGE_KEYS.playerRoles, storage.playerRoles);
  write(STORAGE_KEYS.gameActions, storage.gameActions);
  write(STORAGE_KEYS.chatMessages, storage.chatMessages);
  write(STORAGE_KEYS.mafiaMessages, storage.mafiaMessages);
  write(STORAGE_KEYS.users, storage.users);
  write(STORAGE_KEYS.friendships, storage.friendships);
  write(STORAGE_KEYS.roomInvites, storage.roomInvites);
  write(STORAGE_KEYS.guests, storage.guests);
}

/**
 * واجهة تخزين عامة تشبه Base44 entities
 */
export const simpleStorage = {
  // Rooms
  Room: {
    async filter(query = {}) {
      let result = [...storage.rooms];
      if (query.code) result = result.filter((r) => r.code === query.code);
      if (query.status) result = result.filter((r) => r.status === query.status);
      if (query.room_id) result = result.filter((r) => r.id === query.room_id);
      return result;
    },
    async get(id) {
      return storage.rooms.find((r) => r.id === id) || null;
    },
    async create(data) {
      const room = { id: generateId(), created_date: new Date().toISOString(), ...data };
      storage.rooms.push(room);
      saveStorage();
      return room;
    },
    async update(id, patch) {
      const idx = storage.rooms.findIndex((r) => r.id === id);
      if (idx === -1) return null;
      storage.rooms[idx] = { ...storage.rooms[idx], ...patch };
      saveStorage();
      return storage.rooms[idx];
    },
    async delete(id) {
      const idx = storage.rooms.findIndex((r) => r.id === id);
      if (idx === -1) return false;
      storage.rooms.splice(idx, 1);
      saveStorage();
      return true;
    },
  },

  // RoomPlayer
  RoomPlayer: {
    async filter(query = {}) {
      let result = [...storage.roomPlayers];
      if (query.room_id) result = result.filter((p) => p.room_id === query.room_id);
      if (query.room_code) result = result.filter((p) => p.room_code === query.room_code);
      if (query.id) result = result.filter((p) => p.id === query.id);
      if (query.user_id) result = result.filter((p) => p.user_id === query.user_id);
      if (query.guest_id) result = result.filter((p) => p.guest_id === query.guest_id);
      return result;
    },
    async get(id) {
      return storage.roomPlayers.find((p) => p.id === id) || null;
    },
    async create(data) {
      const player = { id: generateId(), ...data };
      storage.roomPlayers.push(player);
      saveStorage();
      return player;
    },
    async update(id, patch) {
      const idx = storage.roomPlayers.findIndex((p) => p.id === id);
      if (idx === -1) return null;
      storage.roomPlayers[idx] = { ...storage.roomPlayers[idx], ...patch };
      saveStorage();
      return storage.roomPlayers[idx];
    },
    async delete(id) {
      const idx = storage.roomPlayers.findIndex((p) => p.id === id);
      if (idx === -1) return false;
      storage.roomPlayers.splice(idx, 1);
      saveStorage();
      return true;
    },
    async bulkCreate(items) {
      const created = items.map((data) => this.create(data));
      return created;
    },
    async bulkUpdate(items) {
      return Promise.all(items.map((item) => this.update(item.id, item)));
    },
  },

  // PlayerRole
  PlayerRole: {
    async filter(query = {}) {
      let result = [...storage.playerRoles];
      if (query.room_id) result = result.filter((r) => r.room_id === query.room_id);
      if (query.player_id) result = result.filter((r) => r.player_id === query.player_id);
      return result;
    },
    async create(data) {
      const record = { id: generateId(), ...data };
      storage.playerRoles.push(record);
      saveStorage();
      return record;
    },
    async deleteMany(query = {}) {
      if (query.room_id) {
        storage.playerRoles = storage.playerRoles.filter((r) => r.room_id !== query.room_id);
      }
      saveStorage();
    },
  },

  // GameAction
  GameAction: {
    async filter(query = {}) {
      let result = [...storage.gameActions];
      if (query.room_id) result = result.filter((a) => a.room_id === query.room_id);
      if (query.round) result = result.filter((a) => a.round === query.round);
      if (query.action_type) result = result.filter((a) => a.action_type === query.action_type);
      if (query.actor_player_id) result = result.filter((a) => a.actor_player_id === query.actor_player_id);
      return result;
    },
    async create(data) {
      const action = { id: generateId(), created_date: new Date().toISOString(), ...data };
      storage.gameActions.push(action);
      saveStorage();
      return action;
    },
    async delete(id) {
      const idx = storage.gameActions.findIndex((a) => a.id === id);
      if (idx === -1) return false;
      storage.gameActions.splice(idx, 1);
      saveStorage();
      return true;
    },
  },

  // ChatMessage
  ChatMessage: {
    async filter(query = {}, options = {}) {
      let result = [...storage.chatMessages];
      if (query.room_id) result = result.filter((m) => m.room_id === query.room_id);
      if (query.room_code) result = result.filter((m) => m.room_code === query.room_code);
      result.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
      if (options.limit) result = result.slice(0, options.limit);
      return result;
    },
    async create(data) {
      const message = { id: generateId(), created_date: new Date().toISOString(), ...data };
      storage.chatMessages.push(message);
      saveStorage();
      return message;
    },
  },

  // MafiaMessage
  MafiaMessage: {
    async filter(query = {}, options = {}) {
      let result = [...storage.mafiaMessages];
      if (query.room_id) result = result.filter((m) => m.room_id === query.room_id);
      if (query.room_code) result = result.filter((m) => m.room_code === query.room_code);
      result.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
      if (options.limit) result = result.slice(0, options.limit);
      return result;
    },
    async create(data) {
      const message = { id: generateId(), created_date: new Date().toISOString(), ...data };
      storage.mafiaMessages.push(message);
      saveStorage();
      return message;
    },
    async update(id, patch) {
      const idx = storage.mafiaMessages.findIndex((m) => m.id === id);
      if (idx === -1) return null;
      storage.mafiaMessages[idx] = { ...storage.mafiaMessages[idx], ...patch };
      saveStorage();
      return storage.mafiaMessages[idx];
    },
  },

  // User
  User: {
    async filter(query = {}) {
      let result = [...storage.users];
      if (query.email) result = result.filter((u) => u.email === query.email);
      if (query.id) result = result.filter((u) => u.id === query.id);
      return result;
    },
    async get(id) {
      return storage.users.find((u) => u.id === id) || null;
    },
    async create(data) {
      const user = { id: generateId(), ...data };
      storage.users.push(user);
      saveStorage();
      return user;
    },
    async update(id, patch) {
      const idx = storage.users.findIndex((u) => u.id === id);
      if (idx === -1) return null;
      storage.users[idx] = { ...storage.users[idx], ...patch };
      saveStorage();
      return storage.users[idx];
    },
  },

  // Friendship
  Friendship: {
    async filter(query = {}) {
      let result = [...storage.friendships];
      if (query.requester_id) result = result.filter((f) => f.requester_id === query.requester_id);
      if (query.addressee_id) result = result.filter((f) => f.addressee_id === query.addressee_id);
      if (query.status) result = result.filter((f) => f.status === query.status);
      if (query.id) result = result.filter((f) => f.id === query.id);
      return result;
    },
    async create(data) {
      const f = { id: generateId(), ...data };
      storage.friendships.push(f);
      saveStorage();
      return f;
    },
    async update(id, patch) {
      const idx = storage.friendships.findIndex((f) => f.id === id);
      if (idx === -1) return null;
      storage.friendships[idx] = { ...storage.friendships[idx], ...patch };
      saveStorage();
      return storage.friendships[idx];
    },
    async delete(id) {
      const idx = storage.friendships.findIndex((f) => f.id === id);
      if (idx === -1) return false;
      storage.friendships.splice(idx, 1);
      saveStorage();
      return true;
    },
  },

  // RoomInvite
  RoomInvite: {
    async filter(query = {}) {
      let result = [...storage.roomInvites];
      if (query.to_user_id) result = result.filter((i) => i.to_user_id === query.to_user_id);
      if (query.status) result = result.filter((i) => i.status === query.status);
      if (query.room_code) result = result.filter((i) => i.room_code === query.room_code);
      if (query.id) result = result.filter((i) => i.id === query.id);
      return result;
    },
    async create(data) {
      const invite = { id: generateId(), ...data };
      storage.roomInvites.push(invite);
      saveStorage();
      return invite;
    },
    async update(id, patch) {
      const idx = storage.roomInvites.findIndex((i) => i.id === id);
      if (idx === -1) return null;
      storage.roomInvites[idx] = { ...storage.roomInvites[idx], ...patch };
      saveStorage();
      return storage.roomInvites[idx];
    },
  },

  // Guest
  Guest: {
    async filter(query = {}) {
      let result = [...storage.guests];
      if (query.device_id) result = result.filter((g) => g.device_id === query.device_id);
      if (query.id) result = result.filter((g) => g.id === query.id);
      return result;
    },
    async create(data) {
      const guest = { id: generateId(), ...data };
      storage.guests.push(guest);
      saveStorage();
      return guest;
    },
    async update(id, patch) {
      const idx = storage.guests.findIndex((g) => g.id === id);
      if (idx === -1) return null;
      storage.guests[idx] = { ...storage.guests[idx], ...patch };
      saveStorage();
      return storage.guests[idx];
    },
  },
};

/**
 * كائن admin مشابه لـ base44.asServiceRole لتسهيل الانتقال
 */
export const simpleAdmin = {
  entities: simpleStorage,
};

/**
 * مصادقة بسيطة (بدون Base44)
 */
export const simpleAuth = {
  async me() {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem("mafia_current_user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  async setUser(user) {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem("mafia_current_user", JSON.stringify(user));
    } catch {
      // تجاهل أي خطأ من التخزين المحلي
    }
  },
  async logout() {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem("mafia_current_user");
    } catch {
      // تجاهل أي خطأ من التخزين المحلي
    }
  },
  async hasToken() {
    if (typeof window === "undefined") return false;
    try {
      return Boolean(window.localStorage.getItem("mafia_current_user"));
    } catch {
      return false;
    }
  },
  async redirectToLogin() {
    if (typeof window === "undefined") return;
    window.location.href = "/login";
  },
  async updateMe(patch) {
    const user = await this.me();
    if (!user) return null;
    const updated = { ...user, ...patch };
    await this.setUser(updated);
    // تحديث في قائمة المستخدمين
    const users = storage.users;
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...patch };
      saveStorage();
    }
    return updated;
  },
};

export { STORAGE_KEYS };
