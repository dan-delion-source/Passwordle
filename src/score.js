export function score(word, guess) {
  const left = word.split("");
  const result = left.map((letter, i) => {
    if (letter === guess[i]) {
      left[i] = null;
      return "exact";
    }
    return "miss";
  });
  return result.map((state, i) => {
    const index = left.indexOf(guess[i]);
    if (state === "miss" && index >= 0) {
      left[index] = null;
      return "near";
    }
    return state;
  });
}
