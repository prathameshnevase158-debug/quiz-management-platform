const normalize = value => String(value ?? "").trim().replace(/\s+/g, " ").toLocaleLowerCase();

const stableJson = value => JSON.stringify(value && typeof value === "object"
  ? Array.isArray(value) ? value.map(stableJson) : Object.keys(value).sort().reduce((out,key) => (out[key] = JSON.parse(stableJson(value[key])), out), {})
  : value);

export const evaluateAnswer = (question, answer) => {
  if (!answer) return false;
  const correctIds = question.options.filter(option => option.isCorrect).map(option => Number(option.id)).sort((a,b)=>a-b);
  if (question.questionType === "MULTIPLE_CHOICE") {
    const selected = Array.isArray(answer.selectedOptionIds)
      ? answer.selectedOptionIds.map(Number).sort((a,b)=>a-b)
      : answer.optionId ? [Number(answer.optionId)] : [];
    return selected.length === correctIds.length && selected.every((id,index)=>id===correctIds[index]);
  }
  if (["FILL_BLANK","CODE_BASED"].includes(question.questionType)) {
    return normalize(answer.textAnswer) === normalize(question.correctAnswer);
  }
  if (question.questionType === "MATCHING") {
    try { return stableJson(JSON.parse(answer.textAnswer || "{}")) === stableJson(question.matchPairs || {}); }
    catch { return false; }
  }
  return Boolean(answer.option?.isCorrect);
};

export const calculateAttemptScore = (questions, answers, quiz) => {
  const answerByQuestion = new Map(answers.map(answer => [Number(answer.questionId), answer]));
  let score = 0, correctAnswers = 0, incorrectAnswers = 0;
  const updates = [];
  for (const question of questions) {
    const answer = answerByQuestion.get(Number(question.id));
    if (!answer) continue;
    const correct = evaluateAnswer(question, answer);
    const marksObtained = correct ? Number(question.marks) : quiz.negativeMarking ? -Number(quiz.negativeMarks || 0) : 0;
    score += marksObtained;
    if (correct) correctAnswers++; else incorrectAnswers++;
    updates.push({ answerId: answer.id, isCorrect: correct, marksObtained });
  }
  return {
    score,
    correctAnswers,
    incorrectAnswers,
    unanswered: Math.max(0, questions.length - answerByQuestion.size),
    updates
  };
};
