"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Mail,
  Send,
  User,
  MessageSquare,
  PlusCircle,
  Paperclip,
  Smile,
  X,
  Search,
  MoreVertical,
  Check,
  CheckCheck,
  ChevronLeft,
} from "lucide-react";
import { fetchAgencyList, formatTimestamp } from "@/utils/api";
import UserAvatar from "@/components/message/UserAvatar";

const MessageDashboard = () => {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [conversations, setConversations] = useState({});
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [newMessageText, setNewMessageText] = useState("");
  const [token, setToken] = useState("");
  const [loggedUser, setLoggedUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileView, setIsMobileView] = useState(false);
  const [showChatList, setShowChatList] = useState(true);
  const ws = useRef(null);
  const reconnectAttempts = useRef(0);
  const messagesEndRef = useRef(null);

  // Check mobile view on resize
  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Auto-close chat list on mobile when selecting a user
  useEffect(() => {
    if (isMobileView && selectedUserId) {
      setShowChatList(false);
    }
  }, [selectedUserId, isMobileView]);

  const fetchInitialMessages = useCallback(async (userId, token, currentUserId) => {
    try {
      const res = await fetch(`http://localhost:8000/api/message/get?receiver_id=${userId}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (res.ok && data.status === 200) {
        const fetchedMsgs = data.data.map((msg) => ({
          id: msg.id,
          senderId: msg.sender_id,
          sender: String(msg.sender_id) === String(currentUserId) ? "You" : "Other",
          body: msg.message,
          timestamp: msg.created_at,
          read: msg.is_read || false,
          status: "sent",
        }));
        setConversations((prev) => ({
          ...prev,
          [String(userId)]: fetchedMsgs,
        }));
      }
    } catch (err) {
      console.error("Fetch messages error", err);
    }
  }, []);

  const markMessagesAsRead = async (userId) => {
    if (!userId || !token) return;
  
    try {
      await fetch(`http://localhost:8000/api/message/mark-read/${userId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
  
      setConversations((prev) => {
        const updated = (prev[userId] || []).map((m) =>
          !m.read && String(m.senderId) === String(userId)
            ? { ...m, read: true }
            : m
        );
        return {
          ...prev,
          [userId]: updated,
        };
      });
    } catch (err) {
      console.error("Error marking messages as read:", err);
    }
  };

  // Parse JWT token to get user ID
  const parseJwt = (token) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(jsonPayload);
    } catch (e) {
      return null;
    }
  };

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    console.log("Stored Token:", storedToken);
    
    if (!storedToken) {
      router.push("/login");
      return;
    }

    // Get user ID from token instead of localStorage
    const decodedToken = parseJwt(storedToken);
    const userId = decodedToken?.sub;
    
    if (!userId) {
      console.error("No user ID found in token");
      router.push("/login");
      return;
    }

    console.log("User ID from token:", userId);
    
    setToken(storedToken);
    setLoggedUser(userId);

    const loadUsers = async () => {
      try {
        const userData = await fetchAgencyList(storedToken);
        setUsers(userData);

        const initial = {};
        userData.forEach((user) => {
          initial[String(user.id)] = [];
        });
        setConversations(initial);
      } catch (err) {
        console.error("Failed to load users", err);
      }
    };

    loadUsers();
  }, [router]);

  const connectWebSocket = useCallback(() => {
    if (!token || !loggedUser) {
      console.log("WebSocket: Missing token or user ID", { token, loggedUser });
      return;
    }
  
    // Close existing connection
    if (ws.current) {
      ws.current.close();
    }

    const wsUrl = `ws://localhost:8000/api/ws?user_id=${loggedUser}&token=${token}`;
    console.log("Connecting to WebSocket:", wsUrl);
  
    ws.current = new WebSocket(wsUrl);
  
    ws.current.onopen = () => {
      console.log("WebSocket connected successfully");
      reconnectAttempts.current = 0;
    };
  
    ws.current.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        console.log("WebSocket message received:", msg);
        
        const isMine = String(msg.sender_id) === String(loggedUser);
        const otherUserId = isMine ? String(msg.receiver_id) : String(msg.sender_id); 
        
        const messageObj = {
          id: msg.id || `ws-msg-${Date.now()}`,
          senderId: msg.sender_id,
          sender: isMine ? "You" : "Other",
          body: msg.message,
          timestamp: msg.created_at,
          read: msg.is_read || false,
          status: msg.status || "sent",
        };
    
        setConversations((prev) => {
          const chat = [...(prev[otherUserId] || [])];
          
          // Check if this is an update to a temporary message
          if (msg.temp_id_from_client) {
            const tempId = `temp-${msg.temp_id_from_client}`;
            const updated = chat.map((m) =>
              m.id === tempId ? { ...messageObj, status: "sent" } : m
            );
            const exists = chat.find((m) => m.id === tempId);
            return {
              ...prev,
              [otherUserId]: exists ? updated : [...chat, messageObj],
            };
          }
          
          // Regular new message
          return {
            ...prev,
            [otherUserId]: [...chat, messageObj],
          };
        });

        // Mark as read if it's the current chat
        if (otherUserId === selectedUserId && !isMine) {
          markMessagesAsRead(otherUserId);
        }
      } catch (error) {
        console.error("Error processing WebSocket message:", error);
      }
    };
  
    ws.current.onclose = (e) => {
      console.log("WebSocket closed:", e.code, e.reason);
      if (reconnectAttempts.current < 3) {
        setTimeout(() => {
          reconnectAttempts.current += 1;
          console.log(`Reconnecting... Attempt ${reconnectAttempts.current}`);
          connectWebSocket();
        }, 3000 * reconnectAttempts.current);
      } else {
        console.log("Max reconnection attempts reached");
      }
    };
  
    ws.current.onerror = (e) => {
      console.error("WebSocket error:", e);
    };
  }, [token, loggedUser, selectedUserId]);

  useEffect(() => {
    if (token && loggedUser) {
      connectWebSocket();
    }

    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, [token, loggedUser, connectWebSocket]);

  useEffect(() => {
    if (selectedUserId && token && loggedUser) {
      fetchInitialMessages(selectedUserId, token, loggedUser).then(() => {
        markMessagesAsRead(selectedUserId); 
      });
    }
  }, [selectedUserId, fetchInitialMessages, token, loggedUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversations, selectedUserId]);

  const handleSendMessage = async () => {
    if (!newMessageText.trim() || !selectedUserId || !token) {
      console.error("Missing required data for sending message");
      return;
    }
    
    const message = newMessageText.trim();
    const tempId = Date.now().toString();
    setNewMessageText("");

    const newMsg = {
      id: `temp-${tempId}`,
      senderId: loggedUser,
      sender: "You",
      body: message,
      timestamp: new Date().toISOString(),
      read: true,
      status: "pending",
      temp_id_from_client: tempId,
    };

    setConversations((prev) => ({
      ...prev,
      [selectedUserId]: [...(prev[selectedUserId] || []), newMsg],
    }));

    const payload = {
      receiver_id: parseInt(selectedUserId),
      message,
      temp_id_from_client: tempId,
    };

    try {
      console.log("Sending message:", payload);
      const response = await fetch("http://localhost:8000/api/message/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("Message sent successfully:", result);

      // WebSocket will handle the actual update when the message is broadcast back
      
    } catch (err) {
      console.error("Send failed:", err);
      setConversations((prev) => ({
        ...prev,
        [selectedUserId]: (prev[selectedUserId] || []).map((msg) =>
          msg.id === `temp-${tempId}` ? { ...msg, status: "failed" } : msg
        ),
      }));
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const filteredUsers = users.filter((user) =>
    user.user_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedUser = users.find((u) => String(u.id) === String(selectedUserId));
  const currentChat = conversations[selectedUserId] || [];

  const handleBackToChatList = () => {
    setShowChatList(true);
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar - Chat List */}
      <aside className={`${isMobileView ? (showChatList ? 'flex' : 'hidden') : 'flex'} w-full md:w-96 bg-white border-r border-gray-200 flex-col`}>
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-800">Chats</h2>
            <div className="flex items-center space-x-2">
              <button className="p-2 rounded-full hover:bg-gray-100">
                <MoreVertical className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
          
          <div className="mt-4 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search or start new chat"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-full bg-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white text-gray-700"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredUsers.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-gray-500">No chats found</p>
            </div>
          ) : (
            filteredUsers.map((user) => {
              const uid = String(user.id);
              const last = conversations[uid]?.at(-1);
              const unread = conversations[uid]?.filter(m => !m.read && String(m.senderId) !== String(loggedUser)).length || 0;
              
              return (
                <button
                  key={uid}
                  onClick={() => {
                    setSelectedUserId(uid);
                    if (isMobileView) setShowChatList(false);
                  }}
                  className={`flex items-center w-full text-left px-4 py-3 hover:bg-gray-50 ${
                    selectedUserId === uid ? "bg-gray-100" : ""
                  }`}
                >
                  <UserAvatar user={user} selected={selectedUserId === uid} />
                  <div className="ml-3 flex-grow overflow-hidden">
                    <div className="flex justify-between items-center">
                      <h3 className="font-semibold text-gray-800 truncate">{user.user_name}</h3>
                      {last && (
                        <span className="text-xs text-gray-500 whitespace-nowrap ml-2">
                          {formatTimestamp(last.timestamp, true)}
                        </span>
                      )}
                    </div>
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-gray-600 truncate">
                        {last?.sender === "You" ? "You: " : ""}
                        {last?.body || "No messages yet"}
                      </p>
                      {unread > 0 && (
                        <span className="ml-2 bg-green-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                          {unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="p-4 border-t border-gray-200">
          <Link
            href="/messages/compose"
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md flex items-center justify-center gap-2"
          >
            <PlusCircle className="w-5 h-5" />
            <span>New Chat</span>
          </Link>
        </div>
      </aside>

      {/* Main Chat Area */}
      <div className={`${isMobileView ? (showChatList ? 'hidden' : 'flex') : 'flex'} flex-1 flex-col bg-gray-50`}>
        {selectedUserId ? (
          <>
            <header className="bg-white p-3 border-b border-gray-200 flex items-center">
              {isMobileView && (
                <button 
                  onClick={handleBackToChatList}
                  className="p-2 rounded-full hover:bg-gray-100 mr-2"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-600" />
                </button>
              )}
              <div className="flex items-center flex-1">
                <UserAvatar user={selectedUser} size="md" />
                <div className="ml-3">
                  <h2 className="font-semibold text-gray-800">{selectedUser?.user_name}</h2>
                  <p className="text-xs text-gray-500">
                    {ws.current?.readyState === WebSocket.OPEN ? "Online" : "Connecting..."}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <button className="p-2 rounded-full hover:bg-gray-100">
                  <Search className="w-5 h-5 text-gray-600" />
                </button>
                <button className="p-2 rounded-full hover:bg-gray-100">
                  <MoreVertical className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </header>

            <div 
              className="flex-1 overflow-y-auto p-6 bg-[#e5ddd5] bg-opacity-30 bg-[url('https://web.whatsapp.com/img/bg-chat-tile-light_a4be512e7195b6b733d9110b408f075d.png')]"
              style={{ backgroundSize: '412.5px 749.25px' }}
            >
              <div className="space-y-2">
                {currentChat.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center py-10">
                    <MessageSquare className="w-12 h-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-700">No messages yet</h3>
                    <p className="text-gray-500 mt-1">Start the conversation with {selectedUser?.user_name}</p>
                  </div>
                ) : (
                  currentChat.map(msg => (
                    <div 
                      key={msg.id} 
                      className={`flex ${msg.sender === "You" ? "justify-end" : "justify-start"}`}
                    >
                      <div 
                        className={`max-w-[70%] p-3 rounded-lg text-sm relative ${
                          msg.sender === "You" 
                            ? "bg-green-100 rounded-tr-none" 
                            : "bg-white rounded-tl-none"
                        } ${
                          msg.status === "failed" ? "border border-red-300" : ""
                        }`}
                      >
                        <div className="text-gray-800">{msg.body}</div>
                        <div className="flex justify-end items-center mt-1 space-x-1">
                          <span className="text-xs text-gray-500">
                            {formatTimestamp(msg.timestamp)}
                          </span>
                          {msg.sender === "You" && (
                            <span>
                              {msg.status === "pending" ? (
                                <span className="text-gray-400 text-xs">...</span>
                              ) : msg.status === "failed" ? (
                                <span className="text-red-500 text-xs">✕</span>
                              ) : msg.read ? (
                                <CheckCheck className="w-3 h-3 text-blue-500" />
                              ) : (
                                <Check className="w-3 h-3 text-gray-500" />
                              )}
                            </span>
                          )}
                        </div>
                        {msg.status === "failed" && (
                          <button 
                            className="absolute -bottom-5 right-0 text-xs text-red-500 hover:text-red-700"
                            onClick={() => {
                              setNewMessageText(msg.body);
                              handleSendMessage();
                            }}
                          >
                            Retry
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            <div className="p-3 bg-white border-t border-gray-200">
              <div className="flex items-center gap-2">
                <button className="p-2 rounded-full hover:bg-gray-100">
                  <Paperclip className="w-5 h-5 text-gray-600" />
                </button>
                <div className="flex-1 relative">
                  <textarea
                    rows={1}
                    className="w-full p-3 pr-12 rounded-full border border-gray-300 bg-white resize-none focus:outline-none focus:ring-1 focus:ring-green-500 text-gray-700"
                    value={newMessageText}
                    onChange={(e) => setNewMessageText(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type a message..."
                    style={{ minHeight: '44px', maxHeight: '120px' }}
                  />
                  <button className="absolute right-3 top-3 p-1 rounded-full hover:bg-gray-100">
                    <Smile className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
                <button
                  onClick={handleSendMessage}
                  className={`p-3 rounded-full ${
                    newMessageText.trim() 
                      ? "bg-green-500 hover:bg-green-600 text-white" 
                      : "bg-gray-200 text-gray-400"
                  }`}
                  disabled={!newMessageText.trim()}
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center bg-gray-50">
            <div className="max-w-md text-center p-6">
              <MessageSquare className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <h2 className="text-2xl font-medium text-gray-700 mb-2">WhatsApp Web</h2>
              <p className="text-gray-500 mb-6">
                Select a chat to start messaging or create a new one
              </p>
              <Link
                href="/messages/compose"
                className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-md inline-flex items-center gap-2"
              >
                <PlusCircle className="w-5 h-5" />
                <span>New Chat</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageDashboard;