// The three trophies of the game: the league's in gold, the domestic cup in silver, and the
// big-eared European one. Cut-outs from the ceremony's film, all with the stem in one place.
export default function Trophy({ kind }) {
  return <img className="trophy" src={`${import.meta.env.BASE_URL}ceremony/${kind}.webp`} width="480" height="640" alt="" />;
}
