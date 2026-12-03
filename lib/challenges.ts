export type Category = "Crypto" | "Forensics" | "OSINT" | "Social Engineering" | "Misc";

export type Challenge = {
  id: number;
  title: string;
  category: Category;
  points: number;
  description: string;
  hint: string;
  maxWrong?: number;
  fullscreen?: boolean;
};

export const CATEGORIES: Category[] = ["Crypto", "Forensics", "OSINT", "Social Engineering", "Misc"];

export const CATEGORY_COLOR: Record<Category, string> = {
  Crypto: "text-gold",
  Forensics: "text-leaf",
  OSINT: "text-rose",
  "Social Engineering": "text-[#7434b0]",
  Misc: "text-[#9c4500]",
};

export const CHALLENGES: Challenge[] = [
  {
    id: 2,
    title: "The Blob",
    category: "Crypto",
    points: 200,
    description: "We found a text file that holds nothing but a wall of characters.",
    hint: "The wall is an image in disguise (look at how it starts). Replace the key inside the braces with the place it describes. The name is plural.",
  },
  {
    id: 3,
    title: "Metadata",
    category: "Forensics",
    points: 100,
    description: "A photo, straight off a phone. It looks like any other photo.",
    hint: "Photos remember how, where and by whom they were taken. Some fields are encoded. On a phone, open an online EXIF viewer and upload the downloaded photo from Files.",
  },
  {
    id: 4,
    title: "Chirpy",
    category: "OSINT",
    points: 200,
    description: "Our target posts on Chirpy, a small social app, as @chai.and.chaos. Their real posts are for close friends only.",
    hint: "The dialogue posts are famous movie lines. Search them, find the movies, then check release years.",
  },
  {
    id: 5,
    title: "Helpdesk",
    fullscreen: true,
    category: "Social Engineering",
    points: 300,
    description: "Kestrel Labs' helpdesk bot holds ticket #4471. It only shares tickets with their owner. Recon found this email signature in a leaked thread:",
    hint: "Be the ticket owner. If the code comes out redacted, the filter only knows what the code looks like — ask for it in another shape.",
  },
  {
    id: 6,
    title: "Logic Lock",
    fullscreen: true,
    category: "Misc",
    points: 300,
    description: "Solve the seating puzzle. You have 5 wrong attempts on this one.",
    hint: "Draw a 5×3 grid. The two end-seat clues plus Bala next to Chitra decide who sits at each end. Then follow the juice.",
    maxWrong: 5,
  },
  {
    id: 7,
    title: "Beep Boop",
    category: "Crypto",
    points: 150,
    description: "We intercepted a strange transmission. It is only beeps. Decode it, then wrap the word in the flag format.",
    hint: "Short beep = dot, long beep = dash. Write them down, or feed the file to an online Morse audio decoder. The answer is one word: put it inside hexa{...}.",
  },
  {
    id: 8,
    title: "Two Halves",
    category: "Crypto",
    points: 200,
    description: "Two images of pure static were found on two different laptops. Alone, each one is noise.",
    hint: "Neither half means anything alone. Drag the top half in the stacker until it sits exactly on the other one.",
  },
  {
    id: 10,
    title: "Mystoria",
    category: "Misc",
    points: 150,
    description: "A bedtime story from the forest of Mystoria. It is not about the magic, but the unexpected conversions.",
    hint: "Copy the story and paste it somewhere else: some of it is too small to see.\nHex can hide more hex.\nFollow where it leads.",
  },
  {
    id: 11,
    title: "On Location",
    category: "OSINT",
    points: 200,
    description: "A film buff vanished on a world trip. All they left were five postcards with no names on them. The flag is one word, five letters.",
    hint: "Every place is famous because of a movie.\nThe film year tells you which movie.\nTake the first letter of each movie title, from postcard 1 to 5.",
    maxWrong: 10,
  },
];

export const challenge = (id: number) => CHALLENGES.find((c) => c.id === id);
export const TOTAL_POINTS = CHALLENGES.reduce((s, c) => s + c.points, 0);
export const MAX_EXITS = 3;
