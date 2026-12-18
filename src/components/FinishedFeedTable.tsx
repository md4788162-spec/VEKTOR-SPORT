import { useMemo, useState } from 'react';
import { ChevronRight, Star } from 'lucide-react';
import {
  formatKickoffTime,
  parseScoreBase,
  type FinishedGameRaw,
} from '../types/liveFeed';
import { LeagueHeader, parseLeagueMeta } from './LeagueHeader';
import type { LeagueBadgeKind } from '../lib/countryFlags';
import { TeamLogo } from './TeamLogo';

interface FinishedFeedTableProps {
  games: FinishedGameRaw[];
  selectedGameId: number | null;
  favoriteMatchIds?: Set<number>;
  onToggleFavorite?: (matchId: number) => void;
  onSelectGame: (game: FinishedGameRaw) => void;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onResetFilters: () => void;
  hasAnyRawGames: boolean;
}

interface FinishedLeagueGroup {
  key: string;
  title: string;
  country: string;
  flagUrl: string | null;
  badgeKind: LeagueBadgeKind;
  games: FinishedGameRaw[];
}

export function FinishedFeedTable({
  games,
  selectedGameId,
  favoriteMatchIds,
  onToggleFavorite,
  onSelectGame,
  isLoading,
  error,
  onRetry,
  onResetFilters,
  hasAnyRawGames,
}: FinishedFeedTableProps) {
  const [collapsedLeagues, setCollapsedLeagues] = useState<Record<string, boolean>>({});

  const leagueGroups = useMemo<FinishedLeagueGroup[]>(() => {
    const map = new Map<string, FinishedLeagueGroup>();
    for (const game of games) {
      const meta = parseLeagueMeta({
        rawLeague: game.champName,
        sportId: game.sportId,
      });
      let group = map.get(meta.key);
      if (!group) {
        group = {
          key: meta.key,
          title: meta.title,
          country: meta.country,
          flagUrl: meta.flagUrl,
          badgeKind: meta.badgeKind,
          games: [],
        };
        map.set(meta.key, group);
      }
      group.games.push(game);
    }
    return Array.from(map.values());
  }, [games]);

  const toggleLeague = (key: string) => {
    setCollapsedLeagues((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  if (error) {
    return (
      <div className="bg-white dark:bg-[#0B172E] border border-red-200 dark:border-red-900/60 rounded-2xl p-8 text-center">
        <p className="text-sm font-semibold text-red-700 dark:text-red-400">
          Erreur lors du chargement des matchs terminés
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-lg mx-auto">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 dark:bg-blue-500 text-white hover:bg-blue-500 dark:hover:bg-blue-400 transition-colors"
        >
          Réessayer
        </button>
      </div>
    );
  }

  if (isLoading && games.length === 0) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, groupIdx) => (
          <div
            key={groupIdx}
            className="bg-white dark:bg-[#0B172E] border border-blue-100 dark:border-blue-500/20 rounded-2xl overflow-hidden divide-y divide-blue-100 dark:divide-white/10 animate-pulse"
          >
            <div className="px-4 py-3 bg-[#EFF5FF] dark:bg-[#0F203D] flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-200/70 dark:bg-blue-500/20" />
              <div className="space-y-1.5">
                <div className="w-36 h-3.5 bg-blue-200/70 dark:bg-blue-500/20 rounded" />
                <div className="w-24 h-2.5 bg-blue-100/80 dark:bg-blue-500/15 rounded" />
              </div>
            </div>
            {Array.from({ length: 2 }).map((_, rowIdx) => (
              <div key={rowIdx} className="px-4 py-3.5 flex items-center gap-4">
                <div className="w-12 h-4 bg-blue-200/70 dark:bg-blue-500/20 rounded" />
                <div className="flex-1 space-y-2">
                  <div className="w-44 h-3.5 bg-blue-200/70 dark:bg-blue-500/20 rounded" />
                  <div className="w-40 h-3.5 bg-blue-100/80 dark:bg-blue-500/15 rounded" />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (games.length === 0) {
    return (
      <div className="bg-white dark:bg-[#0B172E] border border-blue-100 dark:border-blue-500/20 rounded-2xl p-10 text-center">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {hasAnyRawGames
            ? 'Aucun match terminé ne correspond aux filtres'
            : 'Aucun résultat enregistré pour cette sélection'}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          {hasAnyRawMatchesText(hasAnyRawGames)}
        </p>
        <button
          type="button"
          onClick={hasAnyRawGames ? onResetFilters : onRetry}
          className="mt-4 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 dark:bg-blue-500 text-white hover:bg-blue-500 dark:hover:bg-blue-400 transition-colors"
        >
          {hasAnyRawGames ? 'Réinitialiser les filtres' : 'Actualiser'}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {leagueGroups.map((group) => {
        const isCollapsed = Boolean(collapsedLeagues[group.key]);

        return (
          <section
            key={group.key}
            className="bg-white dark:bg-[#0B172E] border border-blue-100 dark:border-blue-500/20 rounded-2xl overflow-hidden shadow-xs"
          >
            <LeagueHeader
              title={group.title}
              country={group.country}
              matchCount={group.games.length}
              flagUrl={group.flagUrl}
              badgeKind={group.badgeKind}
              collapsed={isCollapsed}
              onToggle={() => toggleLeague(group.key)}
            />

            {!isCollapsed && (
              <div className="divide-y divide-blue-100 dark:divide-white/10 border-t border-blue-100 dark:border-blue-500/15">
                {group.games.map((game) => {
                  const kickoff = formatKickoffTime(game.dateStart);
                  const { s1, s2 } = parseScoreBase(game.scoreBase);
                  const isSelected = selectedGameId === game.id;
                  const subPreview = Array.isArray(game.subGame) ? game.subGame.slice(0, 2) : [];
                  const n1 = Number(s1);
                  const n2 = Number(s2);
                  const isFav = Boolean(favoriteMatchIds?.has(game.id));

                  return (
                    <div
                      key={game.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => onSelectGame(game)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectGame(game);
                        }
                      }}
                      className={`w-full text-left px-3.5 sm:px-4 py-3 flex items-center gap-3 cursor-pointer transition-colors duration-150 ${
                        isSelected
                          ? 'bg-blue-50/80 dark:bg-blue-950/50'
                          : 'hover:bg-[#EFF5FF]/80 dark:hover:bg-[#0F203D]'
                      }`}
                    >
                      <div className="w-12 sm:w-14 shrink-0 text-center">
                        <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          FT
                        </div>
                        <div className="font-mono text-[10px] tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
                          {kickoff.timeLabel}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <TeamLogo name={game.opp1} images={game.opp1Images} size="sm" />
                            <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                              {game.opp1}
                            </span>
                          </div>
                          <span
                            className={`font-mono text-sm font-bold tabular-nums shrink-0 pl-2 ${
                              Number.isFinite(n1) && Number.isFinite(n2) && n1 > n2
                                ? 'text-slate-950 dark:text-white'
                                : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {s1}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <TeamLogo name={game.opp2} images={game.opp2Images} size="sm" />
                            <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                              {game.opp2}
                            </span>
                          </div>
                          <span
                            className={`font-mono text-sm font-bold tabular-nums shrink-0 pl-2 ${
                              Number.isFinite(n1) && Number.isFinite(n2) && n2 > n1
                                ? 'text-slate-950 dark:text-white'
                                : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {s2 || '0'}
                          </span>
                        </div>

                        {(game.scoreAdd || subPreview.length > 0) && (
                          <div className="pt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {game.scoreAdd && <span>{game.scoreAdd}</span>}
                            {subPreview.map((sg) => (
                              <span key={sg.title}>
                                · {sg.title}: {sg.score.split(' ')[0]}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="shrink-0 pl-1 flex items-center gap-1.5">
                        {onToggleFavorite && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavorite(game.id);
                            }}
                            aria-label={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                            aria-pressed={isFav}
                            title={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                            className={`w-8 h-8 inline-flex items-center justify-center rounded-lg border transition-colors ${
                              isFav
                                ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-300 dark:border-amber-400/50 text-amber-500'
                                : 'bg-white dark:bg-[#0B172E] border-blue-100 dark:border-blue-500/20 text-slate-400 hover:text-amber-500 hover:border-amber-300 dark:hover:border-amber-400/40'
                            }`}
                          >
                            <Star
                              className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-400 text-amber-500' : ''}`}
                              aria-hidden="true"
                            />
                          </button>
                        )}
                        <ChevronRight
                          className="w-4 h-4 text-slate-500 dark:text-slate-400"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

function hasAnyRawMatchesText(hasAny: boolean) {
  return hasAny
    ? 'Modifiez votre recherche ou sélectionnez une autre compétition.'
    : 'Essayez la journée précédente (Hier) ou une autre discipline sportive.';
}
