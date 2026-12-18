import { useEffect } from 'react';
import { Star, X } from 'lucide-react';
import {
  formatKickoffTime,
  parseScoreBase,
  type FinishedGameRaw,
} from '../types/liveFeed';
import { TeamLogo } from './TeamLogo';

interface FinishedDetailPanelProps {
  game: FinishedGameRaw | null;
  isFavorite?: boolean;
  onToggleFavorite?: (matchId: number) => void;
  onClose: () => void;
}

export function FinishedDetailPanel({
  game,
  isFavorite,
  onToggleFavorite,
  onClose,
}: FinishedDetailPanelProps) {

  useEffect(() => {
    if (!game) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [game, onClose]);

  if (!game) return null;

  const { s1, s2 } = parseScoreBase(game.scoreBase);
  const kickoff = formatKickoffTime(game.dateStart);
  const subGames = Array.isArray(game.subGame) ? game.subGame : [];
  const infoItems: Array<{ label: string; value: string }> = [];

  if (game.matchInfos) {
    if (game.matchInfos['1']) infoItems.push({ label: 'Tour', value: game.matchInfos['1'] });
    if (game.matchInfos['7']) infoItems.push({ label: 'Ville', value: game.matchInfos['7'] });
    if (game.matchInfos['11']) infoItems.push({ label: 'Pays', value: game.matchInfos['11'] });
    if (game.matchInfos['9']) infoItems.push({ label: 'Température', value: game.matchInfos['9'] });
    if (game.matchInfos['21']) infoItems.push({ label: 'Météo', value: game.matchInfos['21'] });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Résultat du match ${game.opp1} contre ${game.opp2}`}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#0B172E] h-full border-l border-blue-100 dark:border-blue-500/15 flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-blue-100 dark:border-blue-500/15 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{game.champName}</p>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5 truncate">
              {game.opp1} vs {game.opp2}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {onToggleFavorite && (
              <button
                type="button"
                onClick={() => onToggleFavorite(game.id)}
                aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                aria-pressed={Boolean(isFavorite)}
                title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                className={`p-2 rounded-lg border transition-colors ${
                  isFavorite
                    ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-300 dark:border-amber-400/50 text-amber-500'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-500/15'
                }`}
              >
                <Star
                  className={`w-4 h-4 ${isFavorite ? 'fill-amber-400 text-amber-500' : ''}`}
                  aria-hidden="true"
                />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer le panneau"
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-blue-700 dark:hover:text-sky-300 hover:bg-blue-50 dark:hover:bg-blue-500/15 rounded-lg transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          <div className="border border-blue-100 dark:border-blue-500/15 rounded-2xl p-4 bg-[#F4F8FF] dark:bg-[#071124]">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-3">
              <span className="font-mono tabular-nums">ID #{game.id}</span>
              <span className="font-mono tabular-nums font-semibold text-blue-600 dark:text-sky-400">
                Terminé · {kickoff.dateLabel} {kickoff.timeLabel}
              </span>
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
              <div className="flex flex-col items-center gap-1.5 text-center">
                <TeamLogo name={game.opp1} images={game.opp1Images} size="lg" />
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-tight">
                  {game.opp1}
                </div>
              </div>
              <div className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100 px-3.5 py-1.5 bg-white dark:bg-[#0F203D] border border-blue-200 dark:border-blue-500/25 rounded-xl">
                {s2 ? `${s1} – ${s2}` : s1}
              </div>
              <div className="flex flex-col items-center gap-1.5 text-center">
                <TeamLogo name={game.opp2} images={game.opp2Images} size="lg" />
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-tight">
                  {game.opp2}
                </div>
              </div>
            </div>

            {(game.scoreAdd || game.dopInfo) && (
              <div className="mt-3 pt-3 border-t border-blue-100 dark:border-blue-500/15 text-center text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                Périodes : {game.scoreAdd || '—'}
                {game.dopInfo ? ` · ${game.dopInfo}` : ''}
              </div>
            )}
          </div>

          {infoItems.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wide mb-2.5">
                Informations de rencontre
              </h3>
              <div className="border border-blue-100 dark:border-blue-500/15 rounded-2xl divide-y divide-blue-100 dark:divide-white/10 bg-white dark:bg-[#071124]">
                {infoItems.map((item) => (
                  <div
                    key={item.label}
                    className="px-3.5 py-2 flex items-center justify-between text-xs"
                  >
                    <span className="text-slate-500 dark:text-slate-400">{item.label}</span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">{item.value}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section>
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wide mb-2.5">
              Statistiques détaillées ({subGames.length})
            </h3>
            {subGames.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 border border-blue-100 dark:border-blue-500/15 rounded-2xl p-4">
                Aucune statistique secondaire disponible pour ce match terminé.
              </p>
            ) : (
              <div className="border border-blue-100 dark:border-blue-500/15 rounded-2xl divide-y divide-blue-100 dark:divide-white/10 bg-white dark:bg-[#071124]">
                {subGames.map((sg) => (
                  <div
                    key={sg.title}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-4 text-xs"
                  >
                    <span className="text-slate-600 dark:text-slate-300 font-medium">{sg.title}</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 shrink-0">
                      {sg.score}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
