import { readFileSync, writeFileSync } from "node:fs";

// Original inspired-by home blend built only from the public note pyramid:
// saffron + jasmine over amberwood + ambergris, on fir balsam, cedar,
// sugar cane, ambroxan and oakmoss. This is not the commercial formula.
// Drops are counted at roughly 20 drops per ml, so the concentrate below
// is 200 drops = about 10 ml, and every ingredient is listed so the
// proportions visibly add up to that total.
const entry = `Ruby Amber 540 - original inspired-by recipe (not the commercial formula)

Concentrate, 200 drops (about 10 ml): ambroxan 10% in DPG 76 drops (ambergris glow); amberwood accord 40; ethyl maltol 10% 24 (sugar cane); jasmine absolute 10% 20; saffron accord 10% 16; cedarwood 12; fir balsam absolute 10% 8; oakmoss absolute 10% 4. Total: 76+40+24+20+16+12+8+4 = 200 drops.

Blend in an amber bottle, base first (ambroxan, amberwood, oakmoss, fir balsam, cedar), then ethyl maltol, then jasmine, saffron last so the bright top stays vivid. Cap, roll gently, macerate 2 weeks cool/dark, shaking daily week one.

Dilute to wearable strength: 1.5 ml concentrate + 8.5 ml perfumer's alcohol = 10 ml at 15% (eau de parfum). Rest 2 more weeks; filter if cloudy. Too sweet? Next batch swap 4 ethyl-maltol drops for 4 ambroxan drops; total stays 200.

Wear: patch-test 24h, then 2 sprays on pulse points; do not rub. Store upright, cool/dark, away from flame; use within 12 months.`;

function fail(message: string): never {
  console.error(`entry validation failed: ${message}`);
  process.exit(1);
}

// Gate 1: the brief accepts one text of 1-1000 UTF-8 characters.
const charCount = [...entry].length;
if (charCount < 1 || charCount > 1000) {
  fail(`length ${charCount} is outside 1-1000 characters`);
}
if (entry.trim().length === 0) {
  fail("entry must not be only whitespace");
}
if (Buffer.from(entry, "utf8").toString("utf8") !== entry) {
  fail("entry is not clean UTF-8");
}
if (/[\u0000-\u0008\u000b-\u001f\u007f]/.test(entry)) {
  fail("entry contains a control character");
}

// Gate 2: every public note family must actually be named.
for (const note of [
  "saffron",
  "jasmine",
  "amberwood",
  "ambergris",
  "fir balsam",
  "cedar",
  "sugar cane",
  "ambroxan",
  "oakmoss",
]) {
  if (!entry.toLowerCase().includes(note)) {
    fail(`entry is missing key note: ${note}`);
  }
}

// Gate 3: proportions, dilution and maceration must be concrete.
for (const required of ["200 drops", "1.5 ml", "8.5 ml", "15%", "macerate 2 weeks"]) {
  if (!entry.includes(required)) {
    fail(`entry is missing required detail: ${required}`);
  }
}

// Gate 4: the printed drop arithmetic must really sum to the stated
// 200-drop concentrate, and the dilution volumes must sum to 10 ml.
const sumMatch = entry.match(/Total: ([\d+]+) = 200 drops/);
if (!sumMatch) {
  fail("entry is missing the drop-total arithmetic");
}
const dropSum = sumMatch[1].split("+").reduce((sum, part) => sum + Number(part), 0);
if (dropSum !== 200) {
  fail(`ingredient drops sum to ${dropSum}, not 200`);
}
if (1.5 + 8.5 !== 10) {
  fail("dilution volumes do not sum to 10 ml");
}

const outputPath = process.env.OUTPUT ?? "/output/entry.txt";
const expected = Buffer.from(entry, "utf8");
writeFileSync(outputPath, expected);

const written = readFileSync(outputPath);
if (written.length !== expected.length) {
  fail("read-back byte length does not match the entry that was written");
}
if (!written.equals(expected)) {
  fail("read-back bytes do not match the entry that was written");
}
if ([...written.toString("utf8")].length !== charCount) {
  fail("read-back character count does not match the entry");
}

console.log(`wrote and verified ${outputPath} (${charCount} characters)`);
