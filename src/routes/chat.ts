import { Router } from 'express';
import { chatCompletions, chatCompletionsStream } from '../controllers/chatController';

export const chatRouter: Router = Router();

// OpenAI 兼容的对话接口
chatRouter.post('/completions', async (req, res, next) => {
  try {
    const { stream } = req.body;
    
    if (stream) {
      // 流式响应
      await chatCompletionsStream(req, res);
    } else {
      // 非流式响应
      await chatCompletions(req, res);
    }
  } catch (error) {
    next(error);
  }
});

