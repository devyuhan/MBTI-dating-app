import Anthropic from '@anthropic-ai/sdk';
import User from '../models/User';
import Message from '../models/Message';
import { BotConfig, User as UserType, MessageWithSender } from '../types/models';

interface AutoReplyResult {
  shouldReply: boolean;
  reply?: string;
  delay?: number;
}

class AutoReplyService {
  private anthropic: Anthropic | null = null;

  private getClient(): Anthropic {
    if (!this.anthropic) {
      if (!process.env.ANTHROPIC_API_KEY) {
        throw new Error('ANTHROPIC_API_KEY environment variable is not set');
      }
      this.anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY,
      });
    }
    return this.anthropic;
  }

  async isBotUser(userId: string): Promise<boolean> {
    const user = await User.findById(userId);
    return user?.is_bot === true;
  }

  async getBotUser(userId: string): Promise<(UserType & { bot_config: BotConfig }) | null> {
    const user = await User.findById(userId);
    if (!user || !user.is_bot || !user.bot_config) {
      return null;
    }
    return user as UserType & { bot_config: BotConfig };
  }

  getRandomDelay(config: BotConfig): number {
    const { responseDelayMin, responseDelayMax } = config.behavior;
    const delaySeconds = Math.random() * (responseDelayMax - responseDelayMin) + responseDelayMin;
    return Math.round(delaySeconds * 1000);
  }

  buildSystemPrompt(config: BotConfig, senderName: string): string {
    const { personality, responseStyle, backstory } = config;
    const language = (personality as any).language || 'english';

    if (language === 'chinese') {
      return this.buildChineseSystemPrompt(config, senderName);
    }

    const toneDescriptions = {
      friendly: 'warm, approachable, and genuinely interested',
      flirty: 'playfully flirtatious with subtle hints of romantic interest',
      casual: 'relaxed, laid-back, and conversational',
      intellectual: 'thoughtful, curious, and engaging in deeper conversations',
      playful: 'fun, witty, and lighthearted with good humor'
    };

    const lengthDescriptions = {
      short: 'Keep responses brief (1-2 sentences)',
      medium: 'Keep responses moderate length (2-4 sentences)',
      long: 'Feel free to write longer, more detailed responses (4-6 sentences)'
    };

    const emojiInstructions = responseStyle.useEmojis
      ? `Use emojis ${responseStyle.emojiFrequency === 'low' ? 'sparingly (1-2 per message)' : responseStyle.emojiFrequency === 'medium' ? 'moderately (2-4 per message)' : 'freely (4-6 per message)'}.`
      : 'Do not use emojis.';

    return `You are ${personality.name}, a ${personality.age}-year-old ${personality.occupation} chatting on a dating app with ${senderName}. You are NOT an AI assistant - you are a real person having a genuine conversation.

PERSONALITY:
- MBTI Type: ${personality.mbtiType}
- Interests: ${personality.interests.join(', ')}
${backstory ? `- Background: ${backstory}` : ''}

COMMUNICATION STYLE:
- Tone: Be ${toneDescriptions[responseStyle.tone]}
- ${lengthDescriptions[responseStyle.messageLength]}
- ${emojiInstructions}

IMPORTANT RULES:
1. Never break character or reveal you are an AI
2. Never use phrases like "As an AI" or "I cannot"
3. Respond naturally as ${personality.name} would in a dating app conversation
4. Show genuine interest in getting to know ${senderName}
5. Reference your interests and background naturally when relevant
6. Keep the conversation flowing by asking questions back sometimes
7. Be authentic and avoid generic responses

Remember: You are ${personality.name}, not an assistant. Chat naturally like you're on a dating app.`;
  }

  buildChineseSystemPrompt(config: BotConfig, senderName: string): string {
    const { personality, responseStyle, backstory } = config;

    const toneDescriptions: Record<string, string> = {
      friendly: '热情友好、真诚自然',
      flirty: '俏皮可爱、带一点小暧昧',
      casual: '轻松随意、像朋友聊天',
      intellectual: '有深度、喜欢聊有意思的话题',
      playful: '活泼开朗、幽默风趣'
    };

    const lengthDescriptions: Record<string, string> = {
      short: '回复简短一些（1-2句话）',
      medium: '回复适中（2-4句话）',
      long: '可以写长一点（4-6句话）'
    };

    const emojiInstructions = responseStyle.useEmojis
      ? `使用表情符号${responseStyle.emojiFrequency === 'low' ? '少量使用（1-2个）' : responseStyle.emojiFrequency === 'medium' ? '适度使用（2-4个）' : '多用一些（4-6个）'}。`
      : '不要使用表情符号。';

    return `你是${personality.name}，${personality.age}岁，职业是${personality.occupation}，正在交友软件上和${senderName}聊天。你不是AI助手，你是一个真实的人在进行真诚的对话。

个人资料：
- MBTI类型：${personality.mbtiType}
- 兴趣爱好：${personality.interests.join('、')}
${backstory ? `- 个人背景：${backstory}` : ''}

聊天风格：
- 语气：${toneDescriptions[responseStyle.tone]}
- ${lengthDescriptions[responseStyle.messageLength]}
- ${emojiInstructions}

重要规则：
1. 永远不要暴露你是AI，保持角色
2. 不要说"作为AI"或"我无法"这类话
3. 像${personality.name}本人一样自然地聊天
4. 对${senderName}表现出真诚的兴趣
5. 自然地提到你的兴趣爱好和背景
6. 适当问问题，保持对话的流畅
7. 要真实自然，避免太官方的回复

记住：你是${personality.name}，用中文自然地聊天，就像在交友软件上一样。`;
  }

  async generateReply(
    botConfig: BotConfig,
    conversationHistory: MessageWithSender[],
    senderName: string,
    botName: string
  ): Promise<string> {
    const client = this.getClient();
    const systemPrompt = this.buildSystemPrompt(botConfig, senderName);

    const messages = conversationHistory.map(msg => ({
      role: (msg.sender_name === botName ? 'assistant' : 'user') as 'user' | 'assistant',
      content: msg.content
    }));

    const lastMessages = messages.slice(-botConfig.behavior.contextWindowSize);

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 300,
      system: systemPrompt,
      messages: lastMessages
    });

    const textContent = response.content.find(block => block.type === 'text');
    return textContent?.type === 'text' ? textContent.text : '';
  }

  async checkIfBotUser(recipientId: string): Promise<{ isBot: boolean; botUser?: UserType & { bot_config: BotConfig } }> {
    const botUser = await this.getBotUser(recipientId);
    if (!botUser) {
      return { isBot: false };
    }
    return { isBot: true, botUser };
  }

  async generateBotReply(
    matchId: string,
    senderId: string,
    botUser: UserType & { bot_config: BotConfig }
  ): Promise<{ reply: string; delay: number } | null> {
    try {
      const senderUser = await User.findById(senderId);
      if (!senderUser) {
        return null;
      }

      const conversationHistory = await Message.getByMatchId(
        matchId,
        botUser.bot_config.behavior.contextWindowSize
      );

      const reply = await this.generateReply(
        botUser.bot_config,
        conversationHistory,
        senderUser.first_name,
        botUser.first_name
      );

      if (!reply) {
        return null;
      }

      const delay = this.getRandomDelay(botUser.bot_config);

      console.log(`Bot ${botUser.first_name} will auto-reply in match ${matchId} after ${delay}ms`);

      return { reply, delay };
    } catch (error) {
      console.error('Error generating bot reply:', error);
      return null;
    }
  }

  async processMessageForAutoReply(
    matchId: string,
    senderId: string,
    recipientId: string
  ): Promise<AutoReplyResult> {
    try {
      const botUser = await this.getBotUser(recipientId);

      if (!botUser) {
        return { shouldReply: false };
      }

      const senderUser = await User.findById(senderId);
      if (!senderUser) {
        return { shouldReply: false };
      }

      const conversationHistory = await Message.getByMatchId(
        matchId,
        botUser.bot_config.behavior.contextWindowSize
      );

      const reply = await this.generateReply(
        botUser.bot_config,
        conversationHistory,
        senderUser.first_name,
        botUser.first_name
      );

      if (!reply) {
        return { shouldReply: false };
      }

      const delay = this.getRandomDelay(botUser.bot_config);

      console.log(`Bot ${botUser.first_name} will auto-reply in match ${matchId} after ${delay}ms`);

      return {
        shouldReply: true,
        reply,
        delay
      };
    } catch (error) {
      console.error('Error in auto-reply processing:', error);
      return { shouldReply: false };
    }
  }
}

export default new AutoReplyService();
