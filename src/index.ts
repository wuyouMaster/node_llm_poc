// 必须最先导入配置，确保环境变量被加载
import './config/env';
import express, { Request, Response } from 'express';
import cors from 'cors';
import { chatRouter } from './routes/chat';
import { config } from './config/env';

const app = express();
const PORT = config.port;

// 中间件
app.use(cors());
app.use(express.json());

// 健康检查
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 路由
app.use('/api/chat', chatRouter);

// 错误处理
app.use((err: Error, req: Request, res: Response, next: any) => {
  console.error('Error:', err);
  res.status(500).json({
    error: {
      message: err.message || '服务器内部错误',
      type: 'internal_error'
    }
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
  console.log(`📝 API 端点: http://localhost:${PORT}/api/chat/completions`);
});

