import dotenv from 'dotenv';

// 在任何其他代码之前加载环境变量
dotenv.config();

console.log('🔧 环境变量已加载:');
console.log('  OPENAI_API_KEY:', process.env.OPENAI_API_KEY ? '已设置 ✓' : '未设置 ✗');
console.log('  OPENAI_BASE_URL:', process.env.OPENAI_BASE_URL || '未设置（使用默认）');
console.log('  PORT:', process.env.PORT || '3000（默认）');
console.log('');

export const config = {
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  openaiBaseUrl: process.env.OPENAI_BASE_URL,
  port: process.env.PORT || 3000,
};

