import { PHASE_META } from "@/lib/game-phases";
import DayPanel from "./DayPanel";
import GameOver from "./GameOver";
import NightPanel from "./NightPanel";
import Notice from "./Notice";
import VotingPanel from "./VotingPanel";

const NIGHT = ["mafia", "doctor", "detective", "sniper"];

export default function PhasePanel({ view, playerId, busy, onAction, onVote }) {
  const phase = view.room.phase;
  const me = view.players.find((player) => player.id === playerId);

  if (phase === "ended") return <GameOver room={view.room} players={view.players} />;
  if (phase === "resolve") {
    return <Notice title={PHASE_META.resolve.label} text="يحسب النظام ما حدث في الليل…" />;
  }
  if (phase === "day") return <DayPanel view={view} />;
  if (phase === "voting" || phase === "vote_result") {
    return <VotingPanel view={view} me={me} busy={busy} onVote={onVote} />;
  }
  if (NIGHT.includes(phase)) {
    return <NightPanel view={view} me={me} busy={busy} onAction={onAction} />;
  }
  return null;
}