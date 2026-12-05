import { describe, expect, it } from "vitest";
import { MjpegParser } from "../src/features/stream/mjpegParser";

const jpeg = (fill: number, size = 10) => Uint8Array.from([0xff, 0xd8, ...new Array(size).fill(fill), 0xff, 0xd9]);
const part = (frame: Uint8Array) =>
  Uint8Array.from([
    ...new TextEncoder().encode(`--frame\r\nContent-Type: image/jpeg\r\nContent-Length: ${frame.length}\r\n\r\n`),
    ...frame,
    ...new TextEncoder().encode("\r\n"),
  ]);

describe("MjpegParser", () => {
  it("extrait les images d'un flux multipart", () => {
    const parser = new MjpegParser();
    const frames = parser.push(Uint8Array.from([...part(jpeg(1)), ...part(jpeg(2))]));
    expect(frames).toEqual([jpeg(1), jpeg(2)]);
  });

  it("reconstitue une image découpée en plusieurs morceaux, marqueur coupé compris", () => {
    const parser = new MjpegParser();
    const data = part(jpeg(3, 50));
    const cut = data.indexOf(0xd9); // coupe entre FF et D9
    expect(parser.push(data.slice(0, cut))).toEqual([]);
    expect(parser.push(data.slice(cut))).toEqual([jpeg(3, 50)]);
  });

  it("ignore les octets sans image", () => {
    expect(new MjpegParser().push(new TextEncoder().encode("--frame\r\n\r\n"))).toEqual([]);
  });
});
