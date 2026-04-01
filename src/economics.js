export const adjustForInflation = (amount, date, inflationRate) => {
  const transactionDate = new Date(date);
  const today = new Date();
  const years = (today.getTime() - transactionDate.getTime()) / (1000 * 60 * 60 * 24 * 365);
  const inflationMultiplier = Math.pow(1 + inflationRate / 100, years);
  return amount / inflationMultiplier;
};
