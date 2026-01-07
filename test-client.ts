/**
 * 测试客户端示例
 * 运行: npx tsx test-client.ts
 */

const API_URL = 'http://localhost:3000/api/chat/completions';

// 测试非流式请求
async function testNonStream() {
  console.log('📤 测试非流式请求...\n');

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'qwen3-coder-plus',
      messages: [
        {
          role: 'user',
          content: '你好，请用一句话介绍你自己',
        },
      ],
      stream: false,
    }),
  });

  const data = await response.json();
  console.log('✅ 非流式响应:');
  console.log(data.choices[0].message.content);
  console.log('\n' + '='.repeat(60) + '\n');
}

// 测试流式请求
async function testStream() {
  console.log('📤 测试流式请求...\n');

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'qwen3-coder-plus',
      messages: [
        {
          role: 'user',
          content: '请用三句话介绍一下人工智能',
        },
      ],
      stream: true,
    }),
  });

  console.log('✅ 流式响应:');

  const reader = response.body?.getReader();
  const decoder = new TextDecoder();

  if (!reader) {
    console.error('无法读取响应流');
    return;
  }

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6).trim();

          if (data === '[DONE]') {
            console.log('\n\n✅ 流式传输完成');
            return;
          }

          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              process.stdout.write(content);
            }
          } catch (e) {
            // 忽略解析错误
          }
        }
      }
    }
  } catch (error) {
    console.error('\n❌ 流式传输错误:', error);
  }

  console.log('\n' + '='.repeat(60) + '\n');
}

// 测试多轮对话
async function testMultiTurn() {
  console.log('📤 测试多轮对话（流式）...\n');

  const messages = [
    { role: 'user', content: '你知道北京吗？' },
    { role: 'assistant', content: '是的，我知道北京。北京是中国的首都。' },
    { role: 'user', content: '那里有什么著名景点？请简单列举三个' },
  ];

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'qwen3-coder-plus',
      messages,
      stream: true,
    }),
  });

  console.log('✅ 多轮对话响应:');

  const reader = response.body?.getReader();
  const decoder = new TextDecoder();

  if (!reader) {
    console.error('无法读取响应流');
    return;
  }

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split('\n');

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6).trim();

        if (data === '[DONE]') {
          console.log('\n\n✅ 对话完成');
          return;
        }

        try {
          const parsed = JSON.parse(data);
          const content = parsed.choices?.[0]?.delta?.content;
          if (content) {
            process.stdout.write(content);
          }
        } catch (e) {
          // 忽略解析错误
        }
      }
    }
  }

  console.log('\n' + '='.repeat(60) + '\n');
}

// 主函数
async function main() {
  console.log('\n🚀 开始测试 LLM 服务\n');
  console.log('='.repeat(60) + '\n');

  try {
    // 先检查服务是否运行
    const healthCheck = await fetch('http://localhost:3000/health');
    if (!healthCheck.ok) {
      throw new Error('服务未运行');
    }
    console.log('✅ 服务健康检查通过\n');

    // 运行测试
    await testNonStream();
    await testStream();
    await testMultiTurn();

    console.log('✅ 所有测试完成！\n');
  } catch (error: any) {
    console.error('❌ 测试失败:', error.message);
    console.error('\n请确保:');
    console.error('1. 服务已启动 (npm run dev)');
    console.error('2. .env 文件已正确配置');
    console.error('3. OPENAI_API_KEY 有效\n');
  }
}

main();

