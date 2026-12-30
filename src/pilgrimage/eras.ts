/**
 * The twelve-era chronological framework for Walk Through the Bible — From Genesis to Revelation (§3 of the
 * approved spec). This is an editorial organizing framework, not a claim of settled historical chronology: titles
 * and summaries only, no fabricated dates. Era 8 is explicitly supplementary historical background, not Scripture.
 */
export interface Era { id: string; order: number; title: string; summary: string }

export const ERAS: Era[] = [
  { id: 'beginning', order: 1, title: 'The Beginning', summary: 'Creation, the Fall, and the world before Abraham.' },
  { id: 'patriarchs', order: 2, title: 'The Patriarchs', summary: "Abraham's call, Isaac, Jacob and Joseph." },
  { id: 'exodus', order: 3, title: 'From Slavery to Freedom', summary: 'Moses, the Exodus, Sinai and the wilderness.' },
  { id: 'promised-land', order: 4, title: 'The Promised Land', summary: 'Joshua, the Judges, and the settlement of Canaan.' },
  { id: 'kingdom-rise', order: 5, title: 'The Rise of a Kingdom', summary: 'Samuel, Saul, David and Solomon.' },
  { id: 'kingdom-divided', order: 6, title: 'A Kingdom Divided', summary: 'Israel and Judah, the prophets, Assyria and Babylon.' },
  { id: 'exile-return', order: 7, title: 'Exile and Return', summary: 'Babylon, Daniel, Esther, and the rebuilding of Jerusalem.' },
  { id: 'world-before-jesus', order: 8, title: 'The World Before Jesus', summary: 'Supplementary historical background between the Testaments — not part of the 66-book Bible text.' },
  { id: 'jesus', order: 9, title: 'In the Footsteps of Jesus', summary: "Jesus's birth, ministry, death and resurrection." },
  { id: 'early-church', order: 10, title: 'The Birth of the Church', summary: 'Pentecost and the early Christian community.' },
  { id: 'paul', order: 11, title: 'The Journeys of Paul', summary: "Paul's missionary journeys and New Testament letters." },
  { id: 'revelation', order: 12, title: 'The Promise of Eternity', summary: 'John on Patmos and the visions of Revelation.' },
];

export const eraById = (id: string): Era | undefined => ERAS.find((e) => e.id === id);
