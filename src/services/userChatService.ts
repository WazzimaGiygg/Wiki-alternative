import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  Unsubscribe,
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { getDbSafe, getAuthSafe } from './firebase';
import { StorageService } from './storageService';
import { UserChatConversation, UserChatMessage, UserProfile } from '../types';

const STORAGE_KEY_PREFIX = 'wikizero_chat_convs_';
const MESSAGES_KEY_PREFIX = 'wikizero_chat_msgs_';

function getLocalConversations(uid: string): UserChatConversation[] {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY_PREFIX}${uid}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalConversations(uid: string, convs: UserChatConversation[]): void {
  try {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}${uid}`, JSON.stringify(convs));
  } catch {
    // Ignore storage quota limits
  }
}

function getLocalMessages(chatId: string): UserChatMessage[] {
  try {
    const raw = localStorage.getItem(`${MESSAGES_KEY_PREFIX}${chatId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalMessages(chatId: string, msgs: UserChatMessage[]): void {
  try {
    localStorage.setItem(`${MESSAGES_KEY_PREFIX}${chatId}`, JSON.stringify(msgs));
  } catch {
    // Ignore storage quota limits
  }
}

export class UserChatService {
  private static instance: UserChatService;

  public static getInstance(): UserChatService {
    if (!UserChatService.instance) {
      UserChatService.instance = new UserChatService();
    }
    return UserChatService.instance;
  }

  /**
   * Gera um ID determinístico e estável para a conversa entre dois usuários.
   */
  public getConversationId(uidA: string, uidB: string): string {
    const sorted = [uidA.trim(), uidB.trim()].sort();
    return `chat_${sorted[0]}_${sorted[1]}`;
  }

  /**
   * Busca e filtra usuários registrados na Wiki por nome, @username ou cargo para iniciar conversas.
   */
  public async searchUsers(queryText: string, currentUid?: string): Promise<UserProfile[]> {
    const allUsers = await StorageService.getCommunityUsers();
    const q = queryText.toLowerCase().trim();

    return allUsers.filter((u) => {
      if (currentUid && u.uid === currentUid) return false;
      if (u.isBanned) return false;
      if (!q) return true;

      const nameMatch = (u.displayName || '').toLowerCase().includes(q);
      const userMatch = (u.username || '').toLowerCase().includes(q);
      const roleMatch = (u.role || '').toLowerCase().includes(q);
      return nameMatch || userMatch || roleMatch;
    });
  }

  /**
   * Obtém ou inicializa uma conversa entre dois usuários registrados.
   */
  public async getOrCreateConversation(
    currentUser: UserProfile,
    targetUser: UserProfile | { uid: string; displayName: string; username: string; photoURL?: string; role?: string; email?: string }
  ): Promise<UserChatConversation> {
    const chatId = this.getConversationId(currentUser.uid, targetUser.uid);
    const db = getDbSafe();
    const now = new Date().toISOString();

    const participantDetails: UserChatConversation['participantDetails'] = {
      [currentUser.uid]: {
        uid: currentUser.uid,
        username: currentUser.username || currentUser.displayName || 'Editor',
        displayName: currentUser.displayName || currentUser.username || 'Editor',
        photoURL: currentUser.photoURL || undefined,
        role: currentUser.role || 'leitor',
        email: currentUser.email || undefined,
      },
      [targetUser.uid]: {
        uid: targetUser.uid,
        username: targetUser.username || targetUser.displayName || 'Usuário',
        displayName: targetUser.displayName || targetUser.username || 'Usuário',
        photoURL: targetUser.photoURL || undefined,
        role: targetUser.role || 'leitor',
        email: targetUser.email || undefined,
      },
    };

    const newConv: UserChatConversation = {
      id: chatId,
      participants: [currentUser.uid, targetUser.uid],
      participantDetails,
      unreadCounts: {
        [currentUser.uid]: 0,
        [targetUser.uid]: 0,
      },
      createdAt: now,
      updatedAt: now,
    };

    const authUid = getAuthSafe()?.currentUser?.uid || null;
    if (!db || !authUid) {
      const local = getLocalConversations(currentUser.uid);
      const existing = local.find((c) => c.id === chatId);
      if (existing) return existing;
      local.unshift(newConv);
      saveLocalConversations(currentUser.uid, local);
      return newConv;
    }

    try {
      const effectiveChatId = this.getConversationId(authUid, targetUser.uid);
      const chatDocRef = doc(db, 'user_chats', effectiveChatId);
      const snap = await getDoc(chatDocRef);
      if (snap.exists()) {
        return snap.data() as UserChatConversation;
      }
      const firestoreConv: UserChatConversation = {
        ...newConv,
        id: effectiveChatId,
        participants: Array.from(new Set([authUid, targetUser.uid])),
      };
      await setDoc(chatDocRef, firestoreConv);
      return firestoreConv;
    } catch (err) {
      console.warn('[UserChatService] Erro ao obter/criar conversa no Firestore:', err);
      // Fallback local
      return newConv;
    }
  }

  /**
   * Assina em tempo real a lista de conversas do usuário atual no Firestore.
   */
  public subscribeToConversations(
    currentUid: string,
    onUpdate: (conversations: UserChatConversation[]) => void
  ): () => void {
    if (!currentUid) {
      onUpdate([]);
      return () => {};
    }

    // Carrega cache local imediatamente para exibição instantânea sem layout shift
    const initialLocal = getLocalConversations(currentUid);
    onUpdate(initialLocal);

    const db = getDbSafe();
    const auth = getAuthSafe();
    if (!db || !auth) {
      return () => {};
    }

    let snapshotUnsub: Unsubscribe | null = null;
    let authUnsub: Unsubscribe | null = null;
    let disposed = false;

    const attachListenerIfAuthorized = (fbUid: string | null) => {
      if (disposed) return;
      if (snapshotUnsub) {
        snapshotUnsub();
        snapshotUnsub = null;
      }

      // A regra Firestore exige request.auth.uid in resource.data.participants.
      // Se não houver sessão Firebase Auth com este mesmo UID, mantém cache local sem disparar erro de permissão.
      if (!fbUid || fbUid !== currentUid) {
        return;
      }

      try {
        const chatsRef = collection(db, 'user_chats');
        const q = query(chatsRef, where('participants', 'array-contains', fbUid));

        snapshotUnsub = onSnapshot(
          q,
          (snap) => {
            const remoteList: UserChatConversation[] = [];
            snap.forEach((d) => {
              remoteList.push(d.data() as UserChatConversation);
            });

            remoteList.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

            saveLocalConversations(currentUid, remoteList);
            onUpdate(remoteList);
          },
          (error: any) => {
            if (error?.code !== 'permission-denied') {
              console.warn('[UserChatService] Erro no listener de conversas:', error);
            }
            onUpdate(getLocalConversations(currentUid));
          }
        );
      } catch (e) {
        console.warn('[UserChatService] Falha ao iniciar subscribeToConversations:', e);
      }
    };

    attachListenerIfAuthorized(auth.currentUser?.uid || null);
    authUnsub = onAuthStateChanged(auth, (fbUser) => {
      attachListenerIfAuthorized(fbUser?.uid || null);
    });

    return () => {
      disposed = true;
      if (snapshotUnsub) snapshotUnsub();
      if (authUnsub) authUnsub();
    };
  }

  /**
   * Assina mensagens em tempo real de uma conversa específica.
   */
  public subscribeToMessages(
    chatId: string,
    onUpdate: (messages: UserChatMessage[]) => void
  ): () => void {
    if (!chatId) {
      onUpdate([]);
      return () => {};
    }

    // Exibe histórico local do cache imediatamente
    const initialLocal = getLocalMessages(chatId);
    onUpdate(initialLocal);

    const db = getDbSafe();
    const auth = getAuthSafe();
    const fbUid = auth?.currentUser?.uid || null;
    if (!db || !fbUid) {
      return () => {};
    }

    let disposed = false;
    let unsub: Unsubscribe | null = null;

    // Verifica primeiro se o documento pai user_chats/{chatId} existe e se o usuário é participante,
    // evitando permission-denied na subcoleção messages antes da primeira mensagem ser gravada.
    getDoc(doc(db, 'user_chats', chatId))
      .then((chatSnap) => {
        if (disposed || !chatSnap.exists()) return;
        const data = chatSnap.data() as Partial<UserChatConversation>;
        const participants = Array.isArray(data?.participants) ? data.participants : [];
        if (!participants.includes(fbUid)) return;

        const messagesRef = collection(db, 'user_chats', chatId, 'messages');
        const q = query(messagesRef, orderBy('timestamp', 'asc'), limit(150));

        unsub = onSnapshot(
          q,
          (snap) => {
            const msgs: UserChatMessage[] = [];
            snap.forEach((d) => {
              const msgData = d.data() as UserChatMessage;
              msgs.push({
                ...msgData,
                id: d.id,
              });
            });

            saveLocalMessages(chatId, msgs);
            onUpdate(msgs);
          },
          (error: any) => {
            if (error?.code !== 'permission-denied') {
              console.warn('[UserChatService] Erro no listener de mensagens:', error);
            }
            onUpdate(getLocalMessages(chatId));
          }
        );
      })
      .catch(() => {
        // Documento pai inacessível ou inexistente; mantém cache local
      });

    return () => {
      disposed = true;
      if (unsub) unsub();
    };
  }

  /**
   * Envia uma mensagem em tempo real para a conversa entre os usuários.
   */
  public async sendMessage(
    chatId: string,
    sender: UserProfile,
    recipient: { uid: string; displayName: string; username: string; photoURL?: string; role?: string },
    text: string
  ): Promise<UserChatMessage> {
    const cleanText = text.trim();
    if (!cleanText) {
      throw new Error('A mensagem não pode estar vazia.');
    }

    const now = new Date().toISOString();
    const msgId = `msg_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    const messagePayload: UserChatMessage = {
      id: msgId,
      chatId,
      senderUid: sender.uid,
      senderName: sender.displayName || sender.username || 'Editor',
      senderPhoto: sender.photoURL || undefined,
      senderRole: sender.role || 'leitor',
      recipientUid: recipient.uid,
      text: cleanText,
      timestamp: now,
      status: 'sent',
      readBy: [sender.uid],
    };

    // 1. Atualização no cache local
    const localMsgs = getLocalMessages(chatId);
    localMsgs.push(messagePayload);
    saveLocalMessages(chatId, localMsgs);

    const db = getDbSafe();
    const authUid = getAuthSafe()?.currentUser?.uid || null;
    if (!db || !authUid) {
      // Atualiza conversa local quando sem sessão Firebase Auth ativa
      const localConvs = getLocalConversations(sender.uid);
      const conv = localConvs.find((c) => c.id === chatId);
      if (conv) {
        conv.lastMessage = {
          text: cleanText,
          senderUid: sender.uid,
          timestamp: now,
        };
        conv.updatedAt = now;
        saveLocalConversations(sender.uid, localConvs);
      }
      return messagePayload;
    }

    // 2. Gravação no Firestore: garante PRIMEIRO a existência do documento pai user_chats/{chatId}
    // para satisfazer a regra de segurança da subcoleção messages/{messageId}
    try {
      const effectiveSenderUid = authUid;
      const effectiveParticipants = Array.from(new Set([effectiveSenderUid, recipient.uid]));
      const chatDocRef = doc(db, 'user_chats', chatId);

      let existingData: UserChatConversation | null = null;
      try {
        const chatSnap = await getDoc(chatDocRef);
        existingData = chatSnap.exists() ? (chatSnap.data() as UserChatConversation) : null;
      } catch {
        existingData = null;
      }

      const currentRecipientUnread = existingData?.unreadCounts?.[recipient.uid] || 0;
      const mergedParticipants = existingData?.participants
        ? Array.from(new Set([...existingData.participants, ...effectiveParticipants]))
        : effectiveParticipants;

      await setDoc(
        chatDocRef,
        {
          id: chatId,
          participants: mergedParticipants,
          lastMessage: {
            text: cleanText,
            senderUid: effectiveSenderUid,
            timestamp: now,
          },
          participantDetails: {
            ...(existingData?.participantDetails || {}),
            [effectiveSenderUid]: {
              uid: effectiveSenderUid,
              username: sender.username || sender.displayName || 'Editor',
              displayName: sender.displayName || sender.username || 'Editor',
              photoURL: sender.photoURL || null,
              role: sender.role || 'leitor',
            },
            [recipient.uid]: {
              uid: recipient.uid,
              username: recipient.username || recipient.displayName || 'Usuário',
              displayName: recipient.displayName || recipient.username || 'Usuário',
              photoURL: recipient.photoURL || null,
              role: recipient.role || 'leitor',
            },
          },
          unreadCounts: {
            ...(existingData?.unreadCounts || {}),
            [effectiveSenderUid]: 0,
            [recipient.uid]: currentRecipientUnread + 1,
          },
          createdAt: existingData?.createdAt || now,
          updatedAt: now,
        },
        { merge: true }
      );

      // 3. Agora grava a mensagem na subcoleção messages com senderUid == request.auth.uid
      const firestoreMessagePayload: UserChatMessage = {
        ...messagePayload,
        senderUid: effectiveSenderUid,
        readBy: [effectiveSenderUid],
      };
      const msgDocRef = doc(db, 'user_chats', chatId, 'messages', msgId);
      await setDoc(msgDocRef, firestoreMessagePayload);

      return firestoreMessagePayload;
    } catch (error) {
      console.error('[UserChatService] Erro ao enviar mensagem:', error);
      return messagePayload;
    }
  }

  /**
   * Zera a contagem de mensagens não lidas para o usuário atual nesta conversa.
   */
  public async markChatAsRead(chatId: string, currentUid: string): Promise<void> {
    if (!chatId || !currentUid) return;

    // Zera localmente
    const localConvs = getLocalConversations(currentUid);
    const conv = localConvs.find((c) => c.id === chatId);
    if (conv && conv.unreadCounts) {
      conv.unreadCounts[currentUid] = 0;
      saveLocalConversations(currentUid, localConvs);
    }

    const db = getDbSafe();
    const authUid = getAuthSafe()?.currentUser?.uid || null;
    if (!db || !authUid || authUid !== currentUid) return;

    try {
      const chatDocRef = doc(db, 'user_chats', chatId);
      const chatSnap = await getDoc(chatDocRef);
      if (!chatSnap.exists()) return;
      await setDoc(
        chatDocRef,
        {
          unreadCounts: {
            [currentUid]: 0,
          },
        },
        { merge: true }
      );
    } catch {
      // Erro silencioso em leitura/atualização
    }
  }

  /**
   * Adiciona reação com emoji a uma mensagem.
   */
  public async toggleMessageReaction(
    chatId: string,
    messageId: string,
    emoji: string,
    userUid: string
  ): Promise<void> {
    const db = getDbSafe();
    const localMsgs = getLocalMessages(chatId);
    const msg = localMsgs.find((m) => m.id === messageId);
    if (msg) {
      msg.reactions = msg.reactions || {};
      const usersList = msg.reactions[emoji] || [];
      if (usersList.includes(userUid)) {
        msg.reactions[emoji] = usersList.filter((u) => u !== userUid);
      } else {
        msg.reactions[emoji] = [...usersList, userUid];
      }
      saveLocalMessages(chatId, localMsgs);
    }

    const authUid = getAuthSafe()?.currentUser?.uid || null;
    if (!db || !authUid) return;

    try {
      const msgDocRef = doc(db, 'user_chats', chatId, 'messages', messageId);
      const snap = await getDoc(msgDocRef);
      if (snap.exists()) {
        const data = snap.data() as UserChatMessage;
        const currentReactions = data.reactions || {};
        const currentList = currentReactions[emoji] || [];
        let updatedList: string[];
        if (currentList.includes(authUid)) {
          updatedList = currentList.filter((u) => u !== authUid);
        } else {
          updatedList = [...currentList, authUid];
        }

        await updateDoc(msgDocRef, {
          [`reactions.${emoji}`]: updatedList,
        });
      }
    } catch (e) {
      console.warn('[UserChatService] Erro ao reagir com emoji:', e);
    }
  }
}
