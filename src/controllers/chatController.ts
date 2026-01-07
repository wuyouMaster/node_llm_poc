// 必须最先导入配置
import '../config/env';
import { Request, Response } from 'express';
import OpenAI from 'openai';
import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions';
import { config } from '../config/env';

// 初始化 OpenAI 客户端
const openai = new OpenAI({
  apiKey: config.openaiApiKey,
  baseURL: config.openaiBaseUrl, // 可选，支持自定义 API 端点
});

interface ChatRequest {
  model?: string;
  messages: ChatCompletionMessageParam[];
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
  stream?: boolean;
  presence_penalty?: number;
  frequency_penalty?: number;
}

/**
 * 非流式对话接口
 */
export async function chatCompletions(req: Request, res: Response) {
  const {
    model = 'gpt-3.5-turbo',
    messages,
    temperature = 0.7,
    max_tokens,
    top_p = 1,
    presence_penalty = 0,
    frequency_penalty = 0,
  }: ChatRequest = req.body;

  // 验证请求参数
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({
      error: {
        message: 'messages 参数是必需的，且必须是非空数组',
        type: 'invalid_request_error',
      },
    });
  }

  try {
    const completion = await openai.chat.completions.create({
      model,
      messages,
      temperature,
      max_tokens,
      top_p,
      presence_penalty,
      frequency_penalty,
      stream: false,
    });

    res.json(completion);
  } catch (error: any) {
    console.error('OpenAI API 错误:', error);
    res.status(error.status || 500).json({
      error: {
        message: error.message || '调用 OpenAI API 失败',
        type: error.type || 'api_error',
      },
    });
  }
}

/**
 * 流式对话接口 (SSE)
 */
export async function chatCompletionsStream(req: Request, res: Response) {
  const {
    model = 'gpt-3.5-turbo',
    messages,
    temperature = 0.7,
    max_tokens,
    top_p = 1,
    presence_penalty = 0,
    frequency_penalty = 0,
  }: ChatRequest = req.body;

  // 验证请求参数
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({
      error: {
        message: 'messages 参数是必需的，且必须是非空数组',
        type: 'invalid_request_error',
      },
    });
  }

  // 设置 SSE 响应头
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // 禁用 Nginx 缓冲

  try {
    const stream = await openai.chat.completions.create({
      model,
      messages,
      temperature,
      max_tokens,
      top_p,
      presence_penalty,
      frequency_penalty,
      stream: true,
    });

    // 处理流式响应
    for await (const chunk of stream) {
      const data = JSON.stringify(chunk);
      res.write(`data: ${data}\n\n`);
      
      // 检查是否是最后一个chunk
      if (chunk.choices[0]?.finish_reason) {
        break;
      }
    }

    // 发送结束标记
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error: any) {
    console.error('OpenAI Stream API 错误:', error);
    
    // 如果还没有发送响应头，发送错误响应
    if (!res.headersSent) {
      res.status(error.status || 500).json({
        error: {
          message: error.message || '调用 OpenAI API 失败',
          type: error.type || 'api_error',
        },
      });
    } else {
      // 如果已经开始流式传输，发送错误事件
      const errorData = JSON.stringify({
        error: {
          message: error.message || '流式传输过程中发生错误',
          type: error.type || 'api_error',
        },
      });
      res.write(`data: ${errorData}\n\n`);
      res.end();
    }
  }
}

