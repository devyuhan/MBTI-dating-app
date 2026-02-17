import { MessageWithSender } from './models';

export interface ServerToClientEvents {
  new_message: (message: MessageWithSender) => void;
  user_typing: (data: { matchId: string; userId: string; isTyping: boolean }) => void;
  messages_read: (data: { matchId: string; readBy: string }) => void;
  joined_match: (data: { matchId: string }) => void;
  message_notification: (data: { matchId: string; message: MessageWithSender }) => void;
  error: (data: { message: string }) => void;
}

export interface ClientToServerEvents {
  join_match: (matchId: string) => void;
  leave_match: (matchId: string) => void;
  send_message: (data: { matchId: string; content: string }) => void;
  typing: (data: { matchId: string; isTyping: boolean }) => void;
  mark_read: (data: { matchId: string }) => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  userId: string;
  userEmail: string;
  userName?: string;
}
