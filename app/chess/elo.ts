// Estimated engine ratings, one per version, measured before each release.
//
// Each version plays about 90 games against Stockfish 16 held to a set rating
// (its UCI_Elo option), at a quarter to half a second a move, from level random
// openings without its opening book, and its games against the earlier gems count
// too. `margin` is about half of the 95% range.

type Elo = { elo: number; margin: number };

const ELO: Record<string, Elo> = {
  "1.2.0+Emerald": { elo: 2950, margin: 50 },
  "1.0.0+Ruby": { elo: 2920, margin: 50 },
  "1.0.0+Emerald": { elo: 2850, margin: 60 },
  "0.1.0": { elo: 1250, margin: 70 },
};

export const eloOf = (version: string | null | undefined): Elo | undefined => (version ? ELO[version] : undefined);
