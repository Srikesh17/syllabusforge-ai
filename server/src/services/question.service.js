import { ApiError } from '../utils/ApiError.js';
import * as questionRepository from '../repositories/question.repository.js';

export async function listQuestions(userId, query) {
  return questionRepository.listQuestions({ userId, ...query });
}

export async function getQuestionById(userId, questionId) {
  const question = await questionRepository.findQuestionById(questionId, userId);
  if (!question) {
    throw new ApiError(404, 'Question not found or access denied.');
  }
  return question;
}
