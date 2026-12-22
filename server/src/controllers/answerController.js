import {
  saveAnswerService,
} from "../services/answerService.js";

//////////////////////////////////////////////////////
// Save Answer
//////////////////////////////////////////////////////

export const saveAnswer = async (req, res) => {
  try {
    const {
      attemptId,
      questionId,
      optionId, optionIds, textAnswer,
    } = req.body;

    // Validate required fields
    if (!attemptId || !questionId || (!optionId && !optionIds && !textAnswer)) {
      return res.status(400).json({
        success: false,
        message:
          "attemptId, questionId and optionId are required",
      });
    }

    // Save Answer
    const answer = await saveAnswerService({
      attemptId,
      questionId,
      optionId, optionIds, textAnswer,
      userId: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Answer saved successfully",
      answer,
    });
  } catch (error) {
    console.error("Save Answer Error:", error);

    const clientError = /not found|cannot|already|does not|expired|another|required|select|valid|must|not belong/i.test(error.message);
    return res.status(clientError ? 400 : 500).json({ success: false, message: error.message });
  }
};