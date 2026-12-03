const hex = (s: string) => [...Buffer.from(s)].map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" ");

export const secret = () => hex(hex("https://youtu.be/3BvTFszSOHU"));
