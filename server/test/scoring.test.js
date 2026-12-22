import test from "node:test";
import assert from "node:assert/strict";
import { calculateAttemptScore, evaluateAnswer } from "../src/utils/scoring.js";

const quiz = { negativeMarking: true, negativeMarks: 0.5 };
const mcq = { id: 1, questionType: "SINGLE_CHOICE", marks: 2, options: [{id:1,isCorrect:false},{id:2,isCorrect:true}] };

test("single-choice correct answer receives full marks", () => {
  assert.equal(evaluateAnswer(mcq,{option:{isCorrect:true}}),true);
});
test("multiple-choice requires the exact set of correct options", () => {
  const q={id:2,questionType:"MULTIPLE_CHOICE",marks:3,options:[{id:1,isCorrect:true},{id:2,isCorrect:true},{id:3,isCorrect:false}]};
  assert.equal(evaluateAnswer(q,{selectedOptionIds:[2,1]}),true);
  assert.equal(evaluateAnswer(q,{selectedOptionIds:[1]}),false);
});
test("fill blank and code answers compare normalized text", () => {
  assert.equal(evaluateAnswer({questionType:"FILL_BLANK",correctAnswer:"Cascading Style Sheets",options:[]},{textAnswer:"  cascading   style sheets "}),true);
  assert.equal(evaluateAnswer({questionType:"CODE_BASED",correctAnswer:"console.log(1)",options:[]},{textAnswer:"console.log(1)"}),true);
});
test("matching answer compares structured key/value pairs", () => {
  const q={questionType:"MATCHING",matchPairs:{HTML:"Markup",CSS:"Styles"},options:[]};
  assert.equal(evaluateAnswer(q,{textAnswer:'{"CSS":"Styles","HTML":"Markup"}'}),true);
  assert.equal(evaluateAnswer(q,{textAnswer:'{"CSS":"Markup","HTML":"Styles"}'}),false);
});
test("negative marking deducts marks for wrong answers and skips are zero", () => {
  const questions=[mcq,{id:2,questionType:"FILL_BLANK",marks:1,correctAnswer:"node",options:[]}];
  const answers=[{id:10,questionId:1,option:{isCorrect:false}}];
  const result=calculateAttemptScore(questions,answers,quiz);
  assert.equal(result.score,-0.5);
  assert.equal(result.correctAnswers,0);
  assert.equal(result.incorrectAnswers,1);
  assert.equal(result.unanswered,1);
});
test("negative marking can be disabled", () => {
  const result=calculateAttemptScore([mcq],[{id:1,questionId:1,option:{isCorrect:false}}],{negativeMarking:false});
  assert.equal(result.score,0);
});
