import type { Sentence } from "../components/sentences";
import { Sentences } from "../components/sentences";
import { copy } from "../copy";

const [days, words, yours] = copy.yours;

const SENTENCES: readonly Sentence[] = [
  { beat: 1.5, ground: "peach", text: days },
  { beat: 5, ground: "mint", text: words },
  { beat: 8.5, ground: "orchid", text: yours },
];

export const Yours = () => (
  <Sentences sentences={SENTENCES} size={290} top={380} />
);
