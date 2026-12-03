export const HANDLE = "chai.and.chaos";
export const CF_PASSWORD = "PBP1995";

export type Comment = { by: string; text: string };
export type Post = {
  id: string;
  date: string;
  caption: string;
  image?: true;
  pinned?: true;
  comments?: Comment[];
};

export const PROFILE = {
  handle: HANDLE,
  name: "m ☕",
  bio: "chai > coffee · dialogues > descriptions · close friends get the real stuff 🔒",
  followers: 212,
  following: 180,
};

export const POSTS: Post[] = [
  {
    id: "pinned",
    date: "Nov 1",
    pinned: true,
    caption:
      "close friends pwd for the usual gang 🔐 first letters of the movies behind my 3 dialogue posts (newest → oldest), then the release year of the oldest movie. caps, no spaces. don't ask me again 🙄",
    comments: [
      { by: "kaushik.k", text: "bro just tell me 😭" },
      { by: HANDLE, text: "google is free 🙂" },
    ],
  },
  { id: "fine", date: "Nov 14", image: true, caption: "3 days off grid. this is fine ☕🔥", comments: [{ by: "sravs", text: "where are you?? call me" }] },
  {
    id: "pokiri",
    date: "Nov 12",
    image: true,
    caption: "manager asked who fixed prod at 3am. me:",
    comments: [
      { by: "sravs", text: "[brahmanandam_shocked.gif]" },
      { by: "kaushik.k", text: "mahesh fan detected" },
    ],
  },
  { id: "galaxy", date: "Nov 10", image: true, caption: "my debugging journey this week" },
  {
    id: "baasha",
    date: "Nov 8",
    image: true,
    caption: "telling my team the deadline. once.",
    comments: [{ by: "kaushik.k", text: "thalaivar mode 😎" }],
  },
  { id: "pigeon", date: "Nov 5", image: true, caption: "performance review season be like" },
  {
    id: "padayappa",
    date: "Nov 2",
    image: true,
    caption: "skipping the team offsite. again.",
    comments: [{ by: "sravs", text: "neelambari would never let you" }],
  },
  { id: "distracted", date: "Oct 28", image: true, caption: "planning my escape 🚂", comments: [{ by: "kaushik.k", text: "take me with you" }] },
  { id: "stonks", date: "Oct 20", image: true, caption: "chai stonks 📈" },
];

export function closeFriends(): Post[] {
  const flag = process.env.FLAG_4;
  if (!flag) throw new Error("FLAG_4 missing");
  const hidden = Buffer.from([...flag].reverse().join("")).toString("base64");
  return [
    { id: "drake", date: "Nov 13", image: true, caption: `for the gang only. you know the drill 👇\n\n${hidden}` },
    {
      id: "cf-note",
      date: "Nov 13",
      caption: "if anyone from work asks — i'm NOT up in the hills. definitely not near the toy train. definitely not waiting at the top 🤫",
    },
  ];
}
