import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Send, Users, Mic, MicOff, Play, Pause } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../../../ui/card";
import { Button } from "../../../ui/button";
import { Input } from "../../../ui/input";
import { Avatar, AvatarFallback } from "../../../ui/avatar";

const supportGroups = [
  { id: 1, name: "Anxiety Support", members: 234 },
  { id: 2, name: "Mindfulness Practice", members: 189 },
  { id: 3, name: "Work-Life Balance", members: 156 },
  { id: 4, name: "Depression Support", members: 298 },
  { id: 5, name: "Sleep & Wellness", members: 122 },
  { id: 6, name: "Stress Management", members: 201 }
];

interface Message {
  id: number;
  user: string;
  avatar: string;
  message?: string;
  voiceUrl?: string;
  duration?: number;
  time: string;
  isOwn: boolean;
  type: 'text' | 'voice';
}

const mockMessages: Message[] = [
  {
    id: 1,
    user: "Sarah M.",
    avatar: "SM",
    message: "Good morning everyone! How is everyone feeling today?",
    time: "9:30 AM",
    isOwn: false,
    type: 'text'
  },
  {
    id: 2,
    user: "Mike D.",
    avatar: "MD",
    message: "Morning Sarah! Feeling a bit anxious about my presentation today, but trying to stay positive.",
    time: "9:35 AM",
    isOwn: false,
    type: 'text'
  },
  {
    id: 3,
    user: "You",
    avatar: "YO",
    message: "You've got this Mike! Remember the breathing exercises we practiced.",
    time: "9:40 AM",
    isOwn: true,
    type: 'text'
  },
  {
    id: 4,
    user: "Elena K.",
    avatar: "EK",
    voiceUrl: "#",
    duration: 8,
    time: "10:15 AM",
    isOwn: false,
    type: 'voice'
  }
];

export default function GroupChat() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const [messages, setMessages] = useState(mockMessages);
  const [newMessage, setNewMessage] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [playingMessageId, setPlayingMessageId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const group = supportGroups.find(g => g.id === parseInt(groupId || "1"));

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      const message: Message = {
        id: messages.length + 1,
        user: "You",
        avatar: "YO",
        message: newMessage,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isOwn: true,
        type: 'text'
      };
      setMessages([...messages, message]);
      setNewMessage("");
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const audioChunks: BlobPart[] = [];

      recorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
        const audioUrl = URL.createObjectURL(audioBlob);
        
        const voiceMessage: Message = {
          id: messages.length + 1,
          user: "You",
          avatar: "YO",
          voiceUrl: audioUrl,
          duration: 5, // Placeholder duration
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isOwn: true,
          type: 'voice'
        };
        
        setMessages(prev => [...prev, voiceMessage]);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
      setMediaRecorder(null);
    }
  };

  const toggleVoiceRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const playVoiceMessage = (messageId: number, voiceUrl: string) => {
    if (playingMessageId === messageId) {
      audioRef.current?.pause();
      setPlayingMessageId(null);
    } else {
      if (audioRef.current) {
        audioRef.current.src = voiceUrl;
        audioRef.current.play();
        setPlayingMessageId(messageId);
        
        audioRef.current.onended = () => {
          setPlayingMessageId(null);
        };
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  if (!group) {
    return <div>Group not found</div>;
  }

  return (
    <div className="h-full flex flex-col">
      {/* Chat Header */}
      <Card className="health-shadow-soft mb-4">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => navigate("/chat")}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex-1">
              <CardTitle className="text-xl">{group.name}</CardTitle>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>{group.members} members</span>
                <span>•</span>
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Active</span>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Messages Area */}
      <Card className="flex-1 flex flex-col health-shadow-soft">
        <CardContent className="flex-1 p-4 overflow-y-auto max-h-96">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.isOwn ? 'flex-row-reverse' : ''}`}
              >
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs">{message.avatar}</AvatarFallback>
                </Avatar>
                <div className={`flex-1 max-w-xs ${message.isOwn ? 'text-right' : ''}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium">{message.user}</span>
                    <span className="text-xs text-muted-foreground">{message.time}</span>
                  </div>
                  {message.type === 'text' ? (
                    <div
                      className={`p-3 rounded-lg text-sm ${
                        message.isOwn
                          ? 'bg-primary text-primary-foreground ml-auto'
                          : 'bg-muted'
                      }`}
                    >
                      {message.message}
                    </div>
                  ) : (
                    <div
                      className={`p-3 rounded-lg text-sm flex items-center gap-2 ${
                        message.isOwn
                          ? 'bg-primary text-primary-foreground ml-auto'
                          : 'bg-muted'
                      }`}
                    >
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8"
                        onClick={() => message.voiceUrl && playVoiceMessage(message.id, message.voiceUrl)}
                      >
                        {playingMessageId === message.id ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </Button>
                      <span className="text-xs">Voice message ({message.duration}s)</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </CardContent>

        {/* Message Input */}
        <div className="p-4 border-t">
          <div className="flex gap-2">
            <Input
              placeholder="Type your message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1"
              disabled={isRecording}
            />
            <Button 
              onClick={toggleVoiceRecording} 
              size="icon"
              variant={isRecording ? "destructive" : "outline"}
              className={isRecording ? "animate-pulse" : ""}
            >
              {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>
            <Button onClick={handleSendMessage} size="icon" disabled={isRecording}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
          {isRecording && (
            <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              Recording voice message...
            </div>
          )}
        </div>
      </Card>
      
      {/* Hidden audio element for playback */}
      <audio ref={audioRef} style={{ display: 'none' }} />
    </div>
  );
}