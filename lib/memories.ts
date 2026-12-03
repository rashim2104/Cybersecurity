// Post-contest memories for ONE person: shared by the server (data) and the browser (cards, ZIP, LinkedIn text).
// No server-only imports here.

export const EVENT_NAME = "Hexa Quest";
export const EVENT_TAGLINE = "Capture the Flag · cybersecurity challenge";
export const PROGRAMME = "NEXUS 2026";
export const ORGANISER = "Hexaware Technologies";

export type MemoryLevel = { id: number; title: string; category: string; points: number; solved: boolean; time: string | null };

export type Memories = {
  date: string; // e.g. "3 December 2026"
  player: { name: string; captain: boolean };
  team: { name: string; members: string[] }; // captain first
  rank: number | null;
  teamCount: number;
  score: number;
  total: number;
  levels: MemoryLevel[];
  hints: number;
  duration: string | null; // contest length, h:mm:ss
};

export function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"], v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
}

export const cleared = (m: Memories) => m.levels.filter((l) => l.solved);

/** "A", "A and B", "A, B and C" */
export function listNames(names: string[]) {
  return names.length <= 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

export const teammates = (m: Memories) => {
  const others = [...m.team.members];
  const me = others.indexOf(m.player.name);
  if (me >= 0) others.splice(me, 1);
  return others;
};

function experienceParagraph(m: Memories) {
  const done = cleared(m);
  const mates = teammates(m);
  const best = done.reduce<MemoryLevel | null>((a, l) => (!a || l.points > a.points ? l : a), null);
  const place = m.rank
    ? m.rank === 1 ? ` and finished 1st out of ${m.teamCount} teams 🏆` : ` and finished ${ordinal(m.rank)} out of ${m.teamCount} teams`
    : "";
  const result = done.length
    ? `We cleared ${done.length} of ${m.levels.length} levels, scored ${m.score} points${place}.`
    : `We battled all ${m.levels.length} levels alongside ${m.teamCount} teams.`;
  const proud = best ? ` My favourite moment: cracking "${best.title}" (${best.category}, ${best.points} points).` : "";
  return `In ${EVENT_NAME}, a capture-the-flag cybersecurity challenge, I played in team "${m.team.name}"${mates.length ? ` with ${listNames(mates)}` : ""}. Armed only with our phones, the levels had us cracking ciphers, decoding Morse beeps, digging through hidden photo metadata, tracing a target across a social app and talking a helpdesk bot into giving up a secret. ${result}${proud} It showed me how much curiosity, patience and teamwork matter in security: the smallest detail can hide the flag.`;
}

/** The standard NEXUS 2026 post, written in the first person for this player. */
export function linkedInPost(m: Memories) {
  return `✨ Not onboarded yet, but already experiencing the journey!

They say a great career begins with a great opportunity. Sometimes, it begins with an unforgettable experience.

Participating in ${EVENT_NAME} as part of ${PROGRAMME} by ${ORGANISER} was one such experience for me.

${experienceParagraph(m)}

What started as an exciting event turned into a wonderful opportunity to challenge myself, think differently, collaborate with others, and build connections with people who could be part of my future professional journey.

As an aspiring professional preparing to transition from campus to corporate, initiatives like these remind me that professional growth is not limited to technical knowledge. It is equally about creativity, confidence, adaptability, teamwork, and the willingness to learn.

Experiencing this environment even before my official onboarding makes me all the more excited about the journey ahead with Hexaware.

A huge thank you to everyone who made this experience possible and for investing in the growth and engagement of future talent.

@Vinod Chandran
@Satyendu Mohanty
@Krishna Balagurunathan
@Shyamala Lakshmi Babu
@Duraisamay
@Chellameena A
@Sudha G
@Annsen V
@Gokulakrishnan
@Kirit Balasubramaniam

@Hexaware Technologies
@Mavericks 360 from Hexaware

Here's to new connections, fresh perspectives, exciting challenges, and endless possibilities! 🚀

Before the first day. Beyond the classroom. Towards a brighter future.

#NEXUS2026 #Hexaware #HexawareTechnologies #Mavericks360 #FutureHexawarian #CampusToCorporate #PreOnboardingExperience #Cybersecurity #CaptureTheFlag #CTF #Teamwork #LearningJourney #NewBeginnings`;
}
