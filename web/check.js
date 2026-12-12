const questions = [
  ["adultWoman", "Is the applicant a woman aged 18 or older?", "yes",
    "The applicant must be a woman aged 18 or older."],
  ["hasGas", "Does anyone in the household already have an LPG connection with any oil company?", "no",
    "The household must have no existing LPG connection."],
  ["declaration", "Does the household qualify as poor under the official deprivation declaration?", "yes",
    "The household must meet the poverty criteria in the prescribed deprivation declaration."]
];

export function check(answers = {}) {
  const source = "https://www.pmuy.gov.in/ujjwala2.html";
  for (const [key, question, expected, rule] of questions) {
    const value = Object.hasOwn(answers, key) ? Reflect.get(answers, key) : undefined;
    if (value === undefined) return {source, status: "ask", key, message: question};
    if (value !== expected) {
      const mismatch = value === "yes" || value === "no";
      return {source, status: mismatch ? "possible_mismatch" : "unknown",
        message: rule + (mismatch ? " Your answer suggests a possible mismatch." : " This still needs checking.")};
    }
  }
  return {source, status: "possible_match",
    message: "Your answers appear to meet the three listed conditions. Only the official process can confirm eligibility."};
}
