import { Server, Socket } from 'socket.io';
import Message from '../models/Message';
import Match from '../models/Match';
import User from '../models/User';
import PushNotificationService from '../services/pushNotificationService';
import AutoReplyService from '../services/autoReplyService';
import {
  ServerToClientEvents,
  ClientToServerEvents,
  InterServerEvents,
  SocketData
} from '../types/socket';

type TypedServer = Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;
type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;

/**
 * Register chat event handlers
 */
export function registerChatHandlers(io: TypedServer, socket: TypedSocket): void {
  /**
   * Join a match room
   */
  socket.on('join_match', async (matchId: string) => {
    try {
      const userId = socket.data.userId;

      // Verify user is part of this match
      const isInMatch = await Match.isUserInMatch(matchId, userId);
      if (!isInMatch) {
        socket.emit('error', { message: 'Not authorized to join this match' });
        return;
      }

      // Join the match room
      socket.join(`match:${matchId}`);
      console.log(`User ${userId} joined match room: ${matchId}`);

      socket.emit('joined_match', { matchId });
    } catch (error) {
      console.error('Error joining match:', error);
      socket.emit('error', { message: 'Failed to join match' });
    }
  });

  /**
   * Leave a match room
   */
  socket.on('leave_match', (matchId: string) => {
    socket.leave(`match:${matchId}`);
    console.log(`User ${socket.data.userId} left match room: ${matchId}`);
  });

  /**
   * Send a message
   */
  socket.on('send_message', async (data: { matchId: string; content: string }) => {
    try {
      const { matchId, content } = data;
      const senderId = socket.data.userId;

      // Validate input
      if (!matchId || !content || content.trim().length === 0) {
        socket.emit('error', { message: 'Invalid message data' });
        return;
      }

      if (content.length > 1000) {
        socket.emit('error', { message: 'Message too long (max 1000 characters)' });
        return;
      }

      // Verify user is part of this match
      const isInMatch = await Match.isUserInMatch(matchId, senderId);
      if (!isInMatch) {
        socket.emit('error', { message: 'Not authorized to send message' });
        return;
      }

      // Get match details for notification
      const match = await Match.findById(matchId);
      if (!match) {
        socket.emit('error', { message: 'Match not found' });
        return;
      }

      // Save message to database
      const message = await Message.create({
        matchId,
        senderId,
        content: content.trim()
      });

      // Get sender name for the message
      const messageWithSender = {
        ...message,
        sender_name: socket.data.userName || 'User'
      };

      // Emit to all users in the match room (including sender)
      io.to(`match:${matchId}`).emit('new_message', messageWithSender);

      // Get the other user's ID to send a notification
      const otherUserId = match.user1_id === senderId ? match.user2_id : match.user1_id;

      // Send notification to the other user if they're online but not in the match room
      io.to(`user:${otherUserId}`).emit('message_notification', {
        matchId,
        message: messageWithSender
      });

      // Send push notification to the other user
      try {
        const senderUser = await User.findById(senderId);
        if (senderUser) {
          await PushNotificationService.sendMessageNotification(
            otherUserId,
            senderUser.first_name,
            content.trim(),
            matchId
          );
        }
      } catch (notificationError) {
        console.error('Error sending message push notification:', notificationError);
        // Don't fail the message if notification fails
      }

      // Check for auto-reply if recipient is a bot
      try {
        // Quick check if recipient is a bot
        const botCheck = await AutoReplyService.checkIfBotUser(otherUserId);

        if (botCheck.isBot && botCheck.botUser) {
          // Start typing indicator IMMEDIATELY before API call
          console.log(`[Bot] Starting typing indicator for match ${matchId}`);
          io.to(`match:${matchId}`).emit('user_typing', {
            matchId,
            userId: otherUserId,
            isTyping: true
          });

          // Generate reply (this includes the API call which takes time)
          const replyResult = await AutoReplyService.generateBotReply(
            matchId,
            senderId,
            botCheck.botUser
          );

          if (replyResult) {
            // Wait for additional delay to simulate natural typing
            setTimeout(async () => {
              try {
                // Stop typing indicator
                io.to(`match:${matchId}`).emit('user_typing', {
                  matchId,
                  userId: otherUserId,
                  isTyping: false
                });

                // Save bot message
                const botMessage = await Message.create({
                  matchId,
                  senderId: otherUserId,
                  content: replyResult.reply
                });

                const botMessageWithSender = {
                  ...botMessage,
                  sender_name: botCheck.botUser!.first_name
                };

                // Broadcast to match room
                io.to(`match:${matchId}`).emit('new_message', botMessageWithSender);

                // Notify original sender
                io.to(`user:${senderId}`).emit('message_notification', {
                  matchId,
                  message: botMessageWithSender
                });

                // Send push notification
                await PushNotificationService.sendMessageNotification(
                  senderId,
                  botCheck.botUser!.first_name,
                  replyResult.reply,
                  matchId
                );

                console.log(`Bot auto-replied in match ${matchId}`);
              } catch (botError) {
                console.error('Error sending bot auto-reply:', botError);
                io.to(`match:${matchId}`).emit('user_typing', {
                  matchId,
                  userId: otherUserId,
                  isTyping: false
                });
              }
            }, replyResult.delay);
          } else {
            // Stop typing if reply generation failed
            io.to(`match:${matchId}`).emit('user_typing', {
              matchId,
              userId: otherUserId,
              isTyping: false
            });
          }
        }
      } catch (autoReplyError) {
        console.error('Error processing auto-reply:', autoReplyError);
        // Stop typing indicator on error
        io.to(`match:${matchId}`).emit('user_typing', {
          matchId,
          userId: otherUserId,
          isTyping: false
        });
      }

      console.log(`Message sent in match ${matchId} by user ${senderId}`);
    } catch (error) {
      console.error('Error sending message:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  /**
   * Typing indicator
   */
  socket.on('typing', async (data: { matchId: string; isTyping: boolean }) => {
    try {
      const { matchId, isTyping } = data;
      const userId = socket.data.userId;

      // Verify user is part of this match
      const isInMatch = await Match.isUserInMatch(matchId, userId);
      if (!isInMatch) {
        return;
      }

      // Broadcast to others in the match room (not including sender)
      socket.to(`match:${matchId}`).emit('user_typing', {
        matchId,
        userId,
        isTyping
      });
    } catch (error) {
      console.error('Error handling typing event:', error);
    }
  });

  /**
   * Mark messages as read
   */
  socket.on('mark_read', async (data: { matchId: string }) => {
    try {
      const { matchId } = data;
      const userId = socket.data.userId;

      // Verify user is part of this match
      const isInMatch = await Match.isUserInMatch(matchId, userId);
      if (!isInMatch) {
        return;
      }

      // Mark messages as read
      await Message.markAsRead(matchId, userId);

      // Get match to find the other user
      const match = await Match.findById(matchId);
      if (!match) {
        return;
      }
      const otherUserId = match.user1_id === userId ? match.user2_id : match.user1_id;
      io.to(`user:${otherUserId}`).emit('messages_read', {
        matchId,
        readBy: userId
      });

      console.log(`Messages marked as read in match ${matchId} by user ${userId}`);
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  });
}
