import piexif from "piexifjs";
import { PHOTO_B64, THUMB_B64 } from "./evidence";

const GPS = { lat: 11.418, lng: 76.711 };

function dms(deg: number): [number, number][] {
  const d = Math.floor(deg);
  const m = Math.floor((deg - d) * 60);
  const s = Math.round(((deg - d) * 60 - m) * 60 * 100);
  return [[d, 1], [m, 1], [s, 100]];
}

let cached: Buffer | undefined;

export function photo() {
  if (cached) return cached;
  const flag = process.env.FLAG_3;
  if (!flag) throw new Error("FLAG_3 missing");
  const exif = piexif.dump({
    "0th": {
      [piexif.ImageIFD.Make]: "Nokia",
      [piexif.ImageIFD.Model]: "3310 (trust me bro)",
      [piexif.ImageIFD.Artist]: "monke",
    },
    Exif: {
      [piexif.ExifIFD.DateTimeOriginal]: "2026:11:14 17:42:10",
      [piexif.ExifIFD.UserComment]: "ASCII\0\0\0" + Buffer.from(flag).toString("hex"),
    },
    GPS: {
      [piexif.GPSIFD.GPSLatitudeRef]: "N",
      [piexif.GPSIFD.GPSLatitude]: dms(GPS.lat),
      [piexif.GPSIFD.GPSLongitudeRef]: "E",
      [piexif.GPSIFD.GPSLongitude]: dms(GPS.lng),
    },
    "1st": {},
    thumbnail: Buffer.from(THUMB_B64, "base64").toString("binary"),
  });
  const jpeg = Buffer.from(PHOTO_B64, "base64").toString("binary");
  cached = Buffer.from(piexif.insert(exif, jpeg), "binary");
  return cached;
}
