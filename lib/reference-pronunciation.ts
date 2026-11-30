// Public, US-English recordings of loanwords. Exact phrase matches only: a
// sentence containing a loanword must be read in full, not play the short clip.
const recordings = [
  ["ad hoc", "9/9a", "En-us-ad_hoc.ogg", "Dvortygirl", "CC BY-SA 3.0"],
  ["ad hominem", "c/ce", "En-us-ad_hominem.oga", "Paul2520", "CC0 1.0"],
  ["de rigueur", "3/37", "En-us-de_rigueur.ogg", "Mahagaja", "CC BY-SA 4.0"],
  ["déjà vu", "0/01", "En-us-deja_vu.ogg", "0x0077BE", "CC0 1.0"],
  ["double entendre", "a/aa", "En-us-double_entendre.ogg", "EncycloPetey", "CC BY-SA 3.0"],
  ["entrepreneur", "0/03", "En-us-entrepreneur.ogg", "DroEsperanto", "Public domain"],
  ["rendezvous", "e/e1", "En-us-rendezvous.ogg", "Dvortygirl", "CC BY-SA 3.0"],
] as const;

export const referenceRecordings = recordings.map(([word, directory, file, author, license]) => ({
  word, author, license,
  url: `https://upload.wikimedia.org/wikipedia/commons/transcoded/${directory}/${file}/${file}.mp3`,
  source: `https://commons.wikimedia.org/wiki/File:${file}`,
}));

const recordingByWord = new Map<string, typeof referenceRecordings[number]>(referenceRecordings.map(entry => [entry.word, entry]));
const dejaVu = recordingByWord.get("déjà vu");
if (dejaVu) recordingByWord.set("deja vu", dejaVu); // The book's attested alternate spelling.

export function findReferencePronunciation(text: string) {
  return recordingByWord.get(text.normalize("NFC").trim().toLowerCase().replace(/\s+/gu, " "));
}
