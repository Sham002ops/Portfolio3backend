// services/telegramService.ts
import axios from 'axios';
import { ContactFormData } from '../types';

const TELEGRAM_TOKEN = process.env.TELEGRAM_BOT_TOKEN!;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID!;

export const sendTelegramNotification = async (formData: ContactFormData) => {
  const message = `🚀 *NEW PROJECT LEAD*\n\n` +
    `👤 *${formData.name}*\n` +
    `📧 ${formData.email}\n` +
    `${formData.phone ? `📱 ${formData.phone}\n` : ''}` +
    `${formData.company ? `🏢 *Company:* ${formData.company}\n` : ''}` +
    `${formData.budget ? `💰 *Budget:* ${formData.budget}\n` : ''}` +
    `\n💬 *Message:*\n${formData.message}`;

  try {
    await axios.post(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
      chat_id: CHAT_ID,
      text: message,
      parse_mode: 'Markdown',
    });
    console.log(`✅ Telegram notification sent to ${CHAT_ID}`);
    return { success: true };
  } catch (error) {
    console.error('❌ Telegram error:', error);
    throw error;
  }
};
