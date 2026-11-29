/**
 * The "what order does it go in?" heading used on every country guide.
 *
 * Kept as a pure function so the wording is covered by a regression test. An
 * earlier version interpolated the country name after a hardcoded "a", which
 * produced "Section order for a Germany Lebenslauf" on 28 of 47 pages.
 */
export interface CountryHeadingInput {
  name: string;
  cvTerminology: string;
}

export const sectionOrderHeading = ({ name, cvTerminology }: CountryHeadingInput): string =>
  `Section order for your ${name} ${cvTerminology}`;
