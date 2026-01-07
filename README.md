# Node LLM Service

一个使用 Node.js 和 TypeScript 编写的后端服务，用于对接 OpenAI 协议的大模型，支持 SSE (Server-Sent Events) 流式返回。

## 功能特性

- ✅ 完全兼容 OpenAI Chat Completions API
- ✅ 支持 SSE 流式响应
- ✅ 支持非流式响应
- ✅ TypeScript 类型安全
- ✅ 错误处理和日志记录
- ✅ 支持自定义 API 端点（代理或其他兼容服务）

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 文件并重命名为 `.env`，然后填入你的配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```env
OPENAI_API_KEY=your_openai_api_key_here
PORT=3000
```

如果使用自定义 API 端点（如国内代理或其他兼容 OpenAI 协议的服务）：

```env
OPENAI_BASE_URL=https://your-custom-endpoint.com/v1
```

### 3. 运行服务

开发模式（热重载）：

```bash
npm run dev
```

编译并运行生产版本：

```bash
npm run build
npm start
```

## API 使用

### 健康检查

```bash
GET http://localhost:3000/health
```

### 非流式对话

```bash
POST http://localhost:3000/api/chat/completions
Content-Type: application/json

{
  "model": "gpt-3.5-turbo",
  "messages": [
    {
      "role": "user",
      "content": "你好，介绍一下你自己"
    }
  ],
  "temperature": 0.7,
  "stream": false
}
```

### 流式对话（SSE）

```bash
POST http://localhost:3000/api/chat/completions
Content-Type: application/json

{
  "model": "gpt-3.5-turbo",
  "messages": [
    {
      "role": "user",
      "content": "请写一首关于春天的诗"
    }
  ],
  "temperature": 0.7,
  "stream": true
}
```

## 客户端示例

### JavaScript/TypeScript 客户端

```typescript
// 非流式请求
async function chat(message: string) {
  const response = await fetch('http://localhost:3000/api/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: message }],
      stream: false,
    }),
  });

  const data = await response.json();
  console.log(data.choices[0].message.content);
}

// 流式请求
async function chatStream(message: string) {
  const response = await fetch('http://localhost:3000/api/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: message }],
      stream: true,
    }),
  });

  const reader = response.body?.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader!.read();
    if (done) break;

    const chunk = decoder.decode(value);
    const lines = chunk.split('\n');

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6);
        if (data === '[DONE]') {
          console.log('\n流式传输完成');
          return;
        }

        try {
          const parsed = JSON.parse(data);
          const content = parsed.choices[0]?.delta?.content;
          if (content) {
            process.stdout.write(content);
          }
        } catch (e) {
          // 忽略解析错误
        }
      }
    }
  }
}

// 使用示例
chatStream('介绍一下人工智能的发展历史');
```

### cURL 示例

非流式：

```bash
curl -X POST http://localhost:3000/api/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-3.5-turbo",
    "messages": [{"role": "user", "content": "你好"}],
    "stream": false
  }'
```

流式：

```bash
curl -X POST http://localhost:3000/api/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-3.5-turbo",
    "messages": [{"role": "user", "content": "你好"}],
    "stream": true
  }'
```

## API 参数说明

| 参数 | 类型 | 必需 | 默认值 | 说明 |
|------|------|------|--------|------|
| model | string | 否 | gpt-3.5-turbo | 使用的模型名称 |
| messages | array | 是 | - | 对话消息数组 |
| temperature | number | 否 | 0.7 | 控制随机性，范围 0-2 |
| max_tokens | number | 否 | - | 生成的最大 token 数 |
| top_p | number | 否 | 1 | 核采样参数 |
| stream | boolean | 否 | false | 是否使用流式响应 |
| presence_penalty | number | 否 | 0 | 存在惩罚，范围 -2.0 到 2.0 |
| frequency_penalty | number | 否 | 0 | 频率惩罚，范围 -2.0 到 2.0 |

## 项目结构

```
node_llm/
├── src/
│   ├── index.ts              # 服务器入口文件
│   ├── routes/
│   │   └── chat.ts           # 对话路由
│   └── controllers/
│       └── chatController.ts # 对话控制器（核心逻辑）
├── dist/                     # 编译输出目录
├── .env                      # 环境变量（不提交到 git）
├── .env.example              # 环境变量示例
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## 技术栈

- **Node.js** - JavaScript 运行时
- **TypeScript** - 类型安全
- **Express** - Web 框架
- **OpenAI SDK** - OpenAI API 客户端
- **SSE (Server-Sent Events)** - 流式数据传输

## 开发命令

```bash
# 安装依赖
npm install

# 开发模式（热重载）
npm run dev

# 类型检查
npm run type-check

# 编译 TypeScript
npm run build

# 运行生产版本
npm start
```

## 注意事项

1. 确保设置了有效的 `OPENAI_API_KEY` 环境变量
2. 如果使用代理或自定义端点，配置 `OPENAI_BASE_URL`
3. 流式响应使用 SSE 协议，客户端需要正确处理 SSE 事件流
4. 生产环境建议添加请求限流、身份验证等安全措施

## 许可证

MIT

