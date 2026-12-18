/*
 *  Licensed under the EUPL, Version 1.2 or – as soon they will be approved by
the European Commission - subsequent versions of the EUPL (the "Licence");
You may not use this work except in compliance with the Licence.
You may obtain a copy of the Licence at:

  https://joinup.ec.europa.eu/software/page/eupl

Unless required by applicable law or agreed to in writing, software
distributed under the Licence is distributed on an "AS IS" basis,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the Licence for the specific language governing permissions and
limitations under the Licence. */

import { extractCoordinates } from "../../../../utils";

/** `[lat, lng]`, the order Redux stores positions in. */
export type LatLngPair = [number, number];

const DECIMALS = 6;
const MAX_LATITUDE = 90;
const MAX_LONGITUDE = 180;
const MINUTES_PER_DEGREE = 60;
const SECONDS_PER_DEGREE = 3600;

/** N/S give latitude, E/W (Norwegian Ø/V) longitude; S and W are negative. */
const LATITUDE_LETTERS = "NS";
const NEGATIVE_LETTERS = "SWV";

/**
 * One coordinate is degrees, optional minutes and seconds (decimals allowed)
 * and an optional hemisphere letter before or after, e.g. `62°12'11.5"N`,
 * `N 62° 12.192'`, `6°08'18.2"E`, `10.75`. The text is read token by token,
 * each token with its own small sticky pattern: one long pattern with
 * optional parts backtracks badly on long input.
 */
type TokenKind =
  "number" | "letter" | "seconds" | "minutes" | "degrees" | "separator";

interface Token {
  kind: TokenKind;
  text: string;
}

/** Order matters: `''` is seconds, so it is tried before a single `'`. */
const TOKEN_PATTERNS: ReadonlyArray<[TokenKind, RegExp]> = [
  ["number", /-?\d+(?:[.,]\d+)?/y],
  ["letter", /[NSEWØV]/iuy],
  ["seconds", /''|["″”]/uy],
  ["minutes", /['′’]/uy],
  ["degrees", /°/y],
  ["separator", /[\s,;]+/uy],
];

interface CoordinatePart {
  value: number;
  letter?: string;
}

interface DraftPart {
  degrees?: number;
  minutes: number;
  seconds: number;
  letter?: string;
}

const toNumber = (text: string): number => Number(text.replace(",", "."));

const round = (value: number): number => Number(value.toFixed(DECIMALS));

const readToken = (text: string, index: number): Token | null => {
  for (const [kind, pattern] of TOKEN_PATTERNS) {
    pattern.lastIndex = index;
    const match = pattern.exec(text);
    if (match) return { kind, text: match[0] };
  }
  return null;
};

/** The tokens without separators; `null` when something isn't part of a coordinate. */
const tokenize = (text: string): Token[] | null => {
  const tokens: Token[] = [];
  let index = 0;
  while (index < text.length) {
    const token = readToken(text, index);
    if (!token) return null;
    if (token.kind !== "separator") tokens.push(token);
    index += token.text.length;
  }
  return tokens;
};

const newDraft = (): DraftPart => ({ minutes: 0, seconds: 0 });

const toPart = ({
  degrees = 0,
  minutes,
  seconds,
  letter,
}: DraftPart): CoordinatePart => {
  const magnitude =
    Math.abs(degrees) +
    minutes / MINUTES_PER_DEGREE +
    seconds / SECONDS_PER_DEGREE;
  const isNegative =
    degrees < 0 || (letter !== undefined && NEGATIVE_LETTERS.includes(letter));
  return { value: isNegative ? -magnitude : magnitude, letter };
};

/**
 * Groups the tokens into coordinates. A number followed by `'` is minutes,
 * by `"` seconds, otherwise degrees, which start the next coordinate when
 * the current one has them. A letter joins the current coordinate unless it
 * already has one. `null` for a stray symbol or minutes without degrees.
 */
const readParts = (tokens: Token[]): CoordinatePart[] | null => {
  const drafts: DraftPart[] = [newDraft()];
  const current = () => drafts[drafts.length - 1];

  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index];
    if (token.kind === "letter") {
      if (current().letter !== undefined) drafts.push(newDraft());
      current().letter = token.text.toUpperCase();
      continue;
    }
    if (token.kind !== "number") return null;

    const unit = tokens[index + 1]?.kind;
    const value = toNumber(token.text);
    if (unit === "minutes" || unit === "seconds") {
      if (current().degrees === undefined) return null;
      current()[unit] = value;
      index++;
      continue;
    }
    if (current().degrees !== undefined) drafts.push(newDraft());
    current().degrees = value;
    if (unit === "degrees") index++;
  }

  if (drafts.some((draft) => draft.degrees === undefined)) return null;
  return drafts.map(toPart);
};

const isInRange = ([lat, lng]: LatLngPair): boolean =>
  Math.abs(lat) <= MAX_LATITUDE && Math.abs(lng) <= MAX_LONGITUDE;

/**
 * Coordinates typed or pasted into the search (F-94), as `[lat, lng]`.
 * Accepts decimal degrees (the existing parser), degrees-minutes-seconds as
 * Google Maps copies them (`62°12'11.5"N 6°08'18.2"E`), degrees with decimal
 * minutes, and N/S/E/W (Ø/V) letters before or after each number. With
 * letters, longitude-first input is turned around. `null` for anything else.
 */
export const parseCoordinates = (text: string): LatLngPair | null => {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const decimal = extractCoordinates(trimmed) as LatLngPair | null;
  if (decimal) {
    const latLng = decimal.map(Number) as LatLngPair;
    return isInRange(latLng) ? latLng : null;
  }

  const hasDegreeNotation = /[°'′"″NSEWØV]/iu.test(trimmed);
  if (!hasDegreeNotation) return null;

  // Only coordinates and separators: "Storgata 5 7" is an address, not 5, 7.
  const tokens = tokenize(trimmed);
  const parts = tokens && readParts(tokens);
  if (parts?.length !== 2) return null;

  const [first, second] = parts;
  const isLongitudeFirst =
    (first.letter !== undefined && !LATITUDE_LETTERS.includes(first.letter)) ||
    (second.letter !== undefined && LATITUDE_LETTERS.includes(second.letter));
  const latLng: LatLngPair = isLongitudeFirst
    ? [round(second.value), round(first.value)]
    : [round(first.value), round(second.value)];

  return isInRange(latLng) ? latLng : null;
};
