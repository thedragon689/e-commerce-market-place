import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Message {
  id: string;
  orderId?: string;
  productId?: string;
  senderId: string;
  senderName: string;
  senderEmail: string;
  recipientId: string;
  recipientName: string;
  subject: string;
  content: string;
  type: 'general' | 'order_inquiry' | 'product_question' | 'complaint' | 'return_request';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'sent' | 'read' | 'replied' | 'resolved';
  createdAt: string;
  readAt?: string;
  repliedAt?: string;
  resolvedAt?: string;
  attachments?: string[];
}

export interface ContactForm {
  orderId?: string;
  productId?: string;
  subject: string;
  message: string;
  type: Message['type'];
  priority: Message['priority'];
}

interface MessagingStore {
  messages: Message[];
  conversations: { [key: string]: Message[] };
  
  // Actions
  sendMessage: (form: ContactForm, senderInfo: { id: string; name: string; email: string }) => Promise<Message>;
  replyToMessage: (messageId: string, reply: string, senderInfo: { id: string; name: string; email: string }) => Promise<Message>;
  markAsRead: (messageId: string) => void;
  markAsResolved: (messageId: string) => void;
  
  // Getters
  getMessagesByOrderId: (orderId: string) => Message[];
  getMessagesByProductId: (productId: string) => Message[];
  getUnreadMessages: () => Message[];
  getMessagesByStatus: (status: Message['status']) => Message[];
  
  // Conversation management
  getConversation: (orderId: string, productId?: string) => Message[];
}

export const useMessagingStore = create<MessagingStore>()(
  persist(
    (set, get) => ({
      messages: [],
      conversations: {},

      sendMessage: async (form, senderInfo) => {
        const newMessage: Message = {
          id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          orderId: form.orderId,
          productId: form.productId,
          senderId: senderInfo.id,
          senderName: senderInfo.name,
          senderEmail: senderInfo.email,
          recipientId: 'admin', // Default to admin
          recipientName: 'Supporto Nexsite',
          subject: form.subject,
          content: form.message,
          type: form.type,
          priority: form.priority,
          status: 'sent',
          createdAt: new Date().toISOString()
        };

        set((state) => ({
          messages: [newMessage, ...state.messages]
        }));

        // Simulate API call
        try {
          const response = await fetch('/api/messages', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(newMessage)
          });

          if (!response.ok) {
            throw new Error('Errore nell\'invio del messaggio');
          }

          return newMessage;
        } catch (error) {
          console.error('Errore nell\'invio del messaggio:', error);
          return newMessage; // Return local message even if API fails
        }
      },

      replyToMessage: async (messageId, reply, senderInfo) => {
        const originalMessage = get().messages.find(msg => msg.id === messageId);
        if (!originalMessage) throw new Error('Messaggio non trovato');

        const replyMessage: Message = {
          id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          orderId: originalMessage.orderId,
          productId: originalMessage.productId,
          senderId: senderInfo.id,
          senderName: senderInfo.name,
          senderEmail: senderInfo.email,
          recipientId: originalMessage.senderId,
          recipientName: originalMessage.senderName,
          subject: `Re: ${originalMessage.subject}`,
          content: reply,
          type: originalMessage.type,
          priority: originalMessage.priority,
          status: 'sent',
          createdAt: new Date().toISOString()
        };

        set((state) => ({
          messages: [replyMessage, ...state.messages],
          messages: state.messages.map(msg =>
            msg.id === messageId ? { ...msg, status: 'replied', repliedAt: new Date().toISOString() } : msg
          )
        }));

        return replyMessage;
      },

      markAsRead: (messageId) => {
        set((state) => ({
          messages: state.messages.map(msg =>
            msg.id === messageId ? { ...msg, status: 'read', readAt: new Date().toISOString() } : msg
          )
        }));
      },

      markAsResolved: (messageId) => {
        set((state) => ({
          messages: state.messages.map(msg =>
            msg.id === messageId ? { ...msg, status: 'resolved', resolvedAt: new Date().toISOString() } : msg
          )
        }));
      },

      getMessagesByOrderId: (orderId) => {
        return get().messages.filter(msg => msg.orderId === orderId);
      },

      getMessagesByProductId: (productId) => {
        return get().messages.filter(msg => msg.productId === productId);
      },

      getUnreadMessages: () => {
        return get().messages.filter(msg => msg.status === 'sent');
      },

      getMessagesByStatus: (status) => {
        return get().messages.filter(msg => msg.status === status);
      },

      getConversation: (orderId, productId) => {
        return get().messages.filter(msg => 
          msg.orderId === orderId && 
          (productId ? msg.productId === productId : true)
        ).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      }
    }),
    {
      name: 'messaging-storage',
      partialize: (state) => ({ messages: state.messages }),
    }
  )
);
