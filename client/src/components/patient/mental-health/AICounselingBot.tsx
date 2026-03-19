// import { useState, useRef, useEffect, useCallback } from "react"
// import { Card, CardContent, CardHeader, CardTitle } from "../../../ui/card"
// import { Button } from "../../../ui/button"
// import { Input } from "../../../ui/input"
// import { Badge } from "../../../ui/badge"
// import { Avatar, AvatarFallback, AvatarImage } from "../../../ui/avatar"
// import { ScrollArea } from "../../../ui/scroll-area"
// import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../../../ui/tooltip"
// import { MessageCircle, Send, Bot, User, Lightbulb, Heart, AlertTriangle, Moon, Sun, Mic, Bookmark, BarChart2 } from "lucide-react"
// import { toast } from "../../../ui/use-toast"
// import { useTheme } from "next-themes"

// interface Message {
//   id: string
//   content: string
//   sender: "user" | "ai"
//   timestamp: Date
//   suggestions?: string[]
//   sentiment?: string
//   isSaved?: boolean
// }

// interface MoodLog {
//   timestamp: Date
//   sentiment: string
//   content: string
// }

// const initialMessages: Message[] = [
//   {
//     id: "1",
//     content:
//       "Hello! I'm Emma, your AI mental health companion powered by xAI. I'm here to listen and provide evidence-based support. How are you feeling today?",
//     sender: "ai",
//     timestamp: new Date(),
//     suggestions: ["I'm feeling anxious", "I had a good day", "I'm struggling with stress", "I need someone to talk to"],
//   },
// ]

// const ITEMS_PER_PAGE = 20
// const SUPPORTED_LANGUAGES = ["en-US", "es-ES", "fr-FR", "hi-IN"]

// export default function AIChatbot() {
//   const { theme, setTheme } = useTheme()
//   const [messages, setMessages] = useState<Message[]>(() => {
//     if (typeof window !== "undefined") {
//       const saved = localStorage.getItem("chatHistory")
//       if (saved) {
//         try {
//           return JSON.parse(saved).map((msg: any) => ({
//             ...msg,
//             timestamp: new Date(msg.timestamp),
//           }))
//         } catch (error) {
//           console.error("Error parsing chat history:", error)
//           return initialMessages
//         }
//       }
//     }
//     return initialMessages
//   })
//   const [moodLog, setMoodLog] = useState<MoodLog[]>(() => {
//     if (typeof window !== "undefined") {
//       const saved = localStorage.getItem("moodLog")
//       if (saved) {
//         try {
//           return JSON.parse(saved).map((log: any) => ({
//             ...log,
//             timestamp: new Date(log.timestamp),
//           }))
//         } catch (error) {
//           console.error("Error parsing mood log:", error)
//           return []
//         }
//       }
//     }
//     return []
//   })
//   const [inputValue, setInputValue] = useState("")
//   const [isTyping, setIsTyping] = useState(false)
//   const [isListening, setIsListening] = useState(false)
//   const [error, setError] = useState<string | null>(null)
//   const [page, setPage] = useState(1)
//   const [showMoodDashboard, setShowMoodDashboard] = useState(false)
//   const [language, setLanguage] = useState("en-US")
//   const scrollAreaRef = useRef<HTMLDivElement>(null)
//   const recognitionRef = useRef<any>(null)
//   const inputRef = useRef<HTMLInputElement>(null)

//   // Auto-scroll to bottom when messages change
//   useEffect(() => {
//     if (scrollAreaRef.current) {
//       scrollAreaRef.current.scrollTo({
//         top: scrollAreaRef.current.scrollHeight,
//         behavior: "smooth"
//       })
//     }
//   }, [messages, isTyping])

//   // Save to localStorage when messages or moodLog changes
//   useEffect(() => {
//     localStorage.setItem("chatHistory", JSON.stringify(messages))
//     localStorage.setItem("moodLog", JSON.stringify(moodLog))
//   }, [messages, moodLog])

//   // Initialize speech recognition
//   useEffect(() => {
//     if (typeof window !== "undefined") {
//       const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
//       if (SpeechRecognition) {
//         recognitionRef.current = new SpeechRecognition()
//         recognitionRef.current.continuous = false
//         recognitionRef.current.interimResults = true
//         recognitionRef.current.lang = language

//         recognitionRef.current.onresult = (event: any) => {
//           const transcript = Array.from(event.results)
//             .map((result: any) => result[0].transcript)
//             .join("")
//           setInputValue(transcript)
//           if (event.results[0].isFinal) {
//             handleSendMessage(transcript)
//             setIsListening(false)
//           }
//         }

//         recognitionRef.current.onerror = (event: any) => {
//           setError(`Speech recognition error: ${event.error}. Try another language?`)
//           setIsListening(false)
//         }
//       }
//     }

//     return () => {
//       recognitionRef.current?.stop()
//     }
//   }, [language])

//   const analyzeSentiment = useCallback((input: string) => {
//     const lowerInput = input.toLowerCase()
//     const keywords = {
//       anxious: ["anxious", "anxiety", "nervous", "worried", "panic", "scared"],
//       stressed: ["stress", "stressed", "overwhelmed", "pressure", "tense"],
//       positive: ["good", "happy", "great", "awesome", "excited", "joyful"],
//       sad: ["sad", "down", "depressed", "lonely", "upset", "hopeless"],
//       angry: ["angry", "frustrated", "mad", "irritated", "annoyed"],
//     }
//     for (const [sentiment, words] of Object.entries(keywords)) {
//       if (words.some((word) => lowerInput.includes(word))) {
//         return sentiment
//       }
//     }
//     return "neutral"
//   }, [])

//   const generateMockAIResponse = (userInput: string, sentiment: string) => {
//     switch (sentiment) {
//       case "anxious":
//         return {
//           content:
//             "I hear you're feeling anxious, and that's completely okay. Let's take it one step at a time. Would you like a guided breathing exercise, a meditation prompt, or to talk about what's on your mind?",
//           suggestions: [
//             "Guide me through a breathing exercise",
//             "Start a meditation session",
//             "Tell me about anxiety triggers",
//             "I want to talk about it",
//           ],
//         }
//       case "stressed":
//         return {
//           content:
//             "Stress can feel heavy, but you're not alone. Can you share what's been overwhelming you? I can suggest some stress-relief techniques or guide you through a mindfulness exercise.",
//           suggestions: [
//             "Work is overwhelming",
//             "It's personal relationships",
//             "Guide me through mindfulness",
//             "Suggest stress-relief techniques",
//           ],
//         }
//       case "positive":
//         return {
//           content:
//             "I'm so happy to hear you're feeling great! What's bringing you joy today? Let's celebrate this moment or explore ways to keep the positivity flowing!",
//           suggestions: [
//             "I achieved a goal",
//             "I spent time with loved ones",
//             "Share a gratitude exercise",
//             "How can I keep this vibe?",
//           ],
//         }
//       case "sad":
//         return {
//           content:
//             "I'm really sorry you're feeling down. Your feelings are valid, and I'm here to listen. Would you like to share more, try a mood-lifting activity, or explore a meditation?",
//           suggestions: [
//             "I feel lonely",
//             "Everything feels heavy",
//             "Suggest a mood-lifting activity",
//             "Start a meditation session",
//           ],
//         }
//       case "angry":
//         return {
//           content:
//             "It's okay to feel angry, and I'm here to help you process it. Would you like to vent, try a calming technique, or explore what's behind this feeling?",
//           suggestions: [
//             "I need to vent",
//             "Suggest calming techniques",
//             "What causes anger?",
//             "Guide me through a breathing exercise",
//           ],
//         }
//       default:
//         return {
//           content:
//             "Thank you for sharing! I'm here to support you. Can you tell me more about what's on your mind? We can explore together or try a calming exercise.",
//           suggestions: [
//             "I need advice",
//             "I want to vent",
//             "Suggest mental health tips",
//             "Start a meditation session",
//           ],
//         }
//     }
//   }

//   const callGrokAPI = useCallback(async (userInput: string, retries = 3): Promise<{ content: string; suggestions: string[] }> => {
//     for (let i = 0; i < retries; i++) {
//       try {
//         const sentiment = analyzeSentiment(userInput)
//         const response = generateMockAIResponse(userInput, sentiment)
//         setMoodLog((prev) => [
//           ...prev,
//           { timestamp: new Date(), sentiment, content: userInput },
//         ].slice(-50))
//         return response
//       } catch (err) {
//         if (i === retries - 1) {
//           setError("Failed to connect to AI service after retries. Please check your connection.")
//           return { content: "I'm sorry, I'm having trouble responding right now. Please try again.", suggestions: [] }
//         }
//         await new Promise((resolve) => setTimeout(resolve, 1000))
//       }
//     }
//     return { content: "Error", suggestions: [] }
//   }, [analyzeSentiment])

//   const handleSendMessage = async (content: string) => {
//     if (!content.trim()) return

//     const userMessage: Message = {
//       id: Date.now().toString(),
//       content,
//       sender: "user",
//       timestamp: new Date(),
//       sentiment: analyzeSentiment(content),
//       isSaved: false,
//     }

//     setMessages((prev) => [...prev, userMessage])
//     setInputValue("")
//     setIsTyping(true)
//     setError(null)

//     const aiResponse = await callGrokAPI(content)
//     const aiMessage: Message = {
//       id: (Date.now() + 1).toString(),
//       content: aiResponse.content,
//       sender: "ai",
//       timestamp: new Date(),
//       suggestions: aiResponse.suggestions,
//       isSaved: false,
//     }

//     setMessages((prev) => [...prev, aiMessage])
//     setIsTyping(false)
//   }

//   const handleSuggestionClick = (suggestion: string) => {
//     handleSendMessage(suggestion)
//   }

//   const handleClearChat = () => {
//     setMessages(initialMessages)
//     setMoodLog([])
//     localStorage.setItem("chatHistory", JSON.stringify(initialMessages))
//     localStorage.setItem("moodLog", JSON.stringify([]))
//     toast({
//       title: "Chat Cleared",
//       description: "Conversation history and mood log have been reset.",
//     })
//   }

//   const handleSaveMessage = (messageId: string) => {
//     setMessages((prev) =>
//       prev.map((msg) =>
//         msg.id === messageId ? { ...msg, isSaved: !msg.isSaved } : msg
//       )
//     )
//     toast({
//       title: "Message Saved",
//       description: "Message has been saved for later.",
//     })
//   }

//   const startListening = () => {
//     if (recognitionRef.current) {
//       setIsListening(true)
//       setError(null)
//       recognitionRef.current.lang = language
//       recognitionRef.current.start()
//     } else {
//       setError("Speech recognition not supported in this browser.")
//     }
//   }

//   const stopListening = () => {
//     setIsListening(false)
//     recognitionRef.current?.stop()
//     if (inputRef.current) {
//       inputRef.current.focus()
//     }
//   }

//   const loadMoreMessages = () => {
//     setPage((prev) => prev + 1)
//   }

//   const displayedMessages = messages.slice(-ITEMS_PER_PAGE * page)

//   const getMoodSummary = () => {
//     const summary: { [key: string]: number } = {}
//     moodLog.forEach((log) => {
//       summary[log.sentiment] = (summary[log.sentiment] || 0) + 1
//     })
//     return Object.entries(summary).map(([sentiment, count]) => ({
//       sentiment,
//       count,
//       percentage: ((count / moodLog.length) * 100).toFixed(1),
//     }))
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-blue-50 to-teal-100 dark:from-blue-900 dark:to-teal-900 p-4 md:p-6 font-sans">
//       <div className="max-w-6xl mx-auto space-y-6">
//         <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
//           <div className="space-y-2">
//             <h1 className="text-3xl md:text-4xl font-bold text-blue-900 dark:text-blue-200 flex items-center gap-3 tracking-tight">
//               <MessageCircle className="h-8 w-8 md:h-9 md:w-9 text-teal-500 dark:text-teal-300" />
//               AI Mental Health Companion
//             </h1>
//             <p className="text-blue-700 dark:text-blue-300 text-base md:text-lg">
//               Connect with Emma for empathetic, evidence-based support
//             </p>
//           </div>
//           <TooltipProvider>
//             <Tooltip>
//               <TooltipTrigger asChild>
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
//                   aria-label="Toggle theme"
//                 >
//                   {theme === "dark" ? (
//                     <Sun className="h-5 w-5 md:h-6 md:w-6 text-blue-300" />
//                   ) : (
//                     <Moon className="h-5 w-5 md:h-6 md:w-6 text-blue-700" />
//                   )}
//                 </Button>
//               </TooltipTrigger>
//               <TooltipContent>Toggle light/dark mode</TooltipContent>
//             </Tooltip>
//           </TooltipProvider>
//         </div>

//         {error && (
//           <Card className="border-red-400 bg-red-50 dark:bg-red-900/20 shadow-lg rounded-xl">
//             <CardContent className="flex items-center gap-3 p-4">
//               <AlertTriangle className="h-5 w-5 text-red-500" />
//               <p className="text-sm text-red-600 dark:text-red-300">{error}</p>
//             </CardContent>
//           </Card>
//         )}

//         <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
//           {/* Chat Interface */}
//           <div className="lg:col-span-3">
//             <Card className="h-[calc(100vh-180px)] md:h-[750px] flex flex-col bg-white dark:bg-gray-800/90 shadow-2xl rounded-2xl md:rounded-3xl overflow-hidden backdrop-blur-sm">
//               <CardHeader className="border-b border-blue-100 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/50 p-4">
//                 <div className="flex justify-between items-center">
//                   <CardTitle className="flex items-center gap-2 md:gap-3">
//                     <Avatar className="h-8 w-8 md:h-10 md:w-10 ring-2 ring-teal-300 dark:ring-teal-600">
//                       <AvatarImage src="/placeholder.svg?height=40&width=40" />
//                       <AvatarFallback>
//                         <Bot className="h-4 w-4 md:h-5 md:w-5 text-teal-500" />
//                       </AvatarFallback>
//                     </Avatar>
//                     <span className="text-base md:text-lg font-semibold text-blue-900 dark:text-blue-200">
//                       Emma - AI Companion
//                     </span>
//                     <Badge variant="secondary" className="ml-2 bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200">
//                       Online
//                     </Badge>
//                   </CardTitle>
//                   <div className="flex gap-1 md:gap-2">
//                     <TooltipProvider>
//                       <Tooltip>
//                         <TooltipTrigger asChild>
//                           <Button
//                             variant="outline"
//                             size="sm"
//                             onClick={isListening ? stopListening : startListening}
//                             className={`h-8 w-8 p-0 hover:bg-blue-100 dark:hover:bg-blue-800 transition-colors ${
//                               isListening ? "bg-red-100 dark:bg-red-900/30" : ""
//                             }`}
//                             aria-label={isListening ? "Stop listening" : "Start voice input"}
//                           >
//                             <Mic className={`h-4 w-4 ${isListening ? "text-red-600" : "text-teal-600"}`} />
//                           </Button>
//                         </TooltipTrigger>
//                         <TooltipContent>{isListening ? "Stop voice input" : "Start voice input"}</TooltipContent>
//                       </Tooltip>
//                       <Tooltip>
//                         <TooltipTrigger asChild>
//                           <Button
//                             variant="outline"
//                             size="sm"
//                             onClick={handleClearChat}
//                             className="h-8 hover:bg-blue-100 dark:hover:bg-blue-800 transition-colors"
//                             aria-label="Clear chat history"
//                           >
//                             <span className="hidden md:inline">Clear Chat</span>
//                             <span className="md:hidden">Clear</span>
//                           </Button>
//                         </TooltipTrigger>
//                         <TooltipContent>Clear conversation history</TooltipContent>
//                       </Tooltip>
//                     </TooltipProvider>
//                   </div>
//                 </div>
//               </CardHeader>

//               <CardContent className="flex-1 flex flex-col p-0">
//                 <ScrollArea className="flex-1 p-4 md:p-6" ref={scrollAreaRef}>
//                   <div className="space-y-4 md:space-y-6">
//                     {messages.length > ITEMS_PER_PAGE && page * ITEMS_PER_PAGE < messages.length && (
//                       <Button
//                         variant="outline"
//                         className="mx-auto block mb-4 border-teal-300 text-teal-700 dark:border-teal-600 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-800"
//                         onClick={loadMoreMessages}
//                         aria-label="Load more messages"
//                       >
//                         Load More
//                       </Button>
//                     )}
//                     {displayedMessages.map((message) => (
//                       <div
//                         key={message.id}
//                         className={`space-y-2 md:space-y-3 animate-slide-up opacity-0 ${
//                           message.sender === "user" ? "ml-8 md:ml-12" : "mr-8 md:mr-12"
//                         }`}
//                         style={{
//                           animationDelay: `${displayedMessages.indexOf(message) * 0.05}s`,
//                           animationFillMode: "forwards",
//                         }}
//                       >
//                         <div
//                           className={`flex gap-3 md:gap-4 ${
//                             message.sender === "user" ? "justify-end" : "justify-start"
//                           }`}
//                         >
//                           {message.sender === "ai" && (
//                             <Avatar className="h-8 w-8 md:h-9 md:w-9 ring-1 ring-teal-200 dark:ring-teal-700">
//                               <AvatarFallback>
//                                 <Bot className="h-4 w-4 md:h-5 md:w-5 text-teal-500" />
//                               </AvatarFallback>
//                             </Avatar>
//                           )}
//                           <div
//                             className={`relative max-w-[80%] md:max-w-[70%] rounded-xl md:rounded-2xl p-3 md:p-4 shadow-md transition-all duration-200 hover:shadow-lg ${
//                               message.sender === "user"
//                                 ? "bg-teal-600 text-white"
//                                 : "bg-blue-50 dark:bg-blue-900/50 text-blue-900 dark:text-blue-100"
//                             }`}
//                           >
//                             <p className="text-sm leading-relaxed">{message.content}</p>
//                             <p className="text-xs opacity-60 mt-1 md:mt-2">
//                               {message.timestamp.toLocaleTimeString([], {
//                                 hour: "2-digit",
//                                 minute: "2-digit",
//                               })}
//                             </p>
//                             <TooltipProvider>
//                               <Tooltip>
//                                 <TooltipTrigger asChild>
//                                   <Button
//                                     variant="ghost"
//                                     size="icon"
//                                     className={`absolute top-1 right-1 md:top-2 md:right-2 h-6 w-6 ${
//                                       message.isSaved
//                                         ? "text-teal-600 dark:text-teal-400"
//                                         : "text-gray-500 hover:text-teal-600 dark:hover:text-teal-400"
//                                     }`}
//                                     onClick={() => handleSaveMessage(message.id)}
//                                     aria-label={message.isSaved ? "Unsave message" : "Save message"}
//                                   >
//                                     <Bookmark
//                                       className={`h-3 w-3 md:h-4 md:w-4 ${
//                                         message.isSaved ? "fill-current" : ""
//                                       }`}
//                                     />
//                                   </Button>
//                                 </TooltipTrigger>
//                                 <TooltipContent>
//                                   {message.isSaved ? "Unsave message" : "Save message"}
//                                 </TooltipContent>
//                               </Tooltip>
//                             </TooltipProvider>
//                           </div>
//                           {message.sender === "user" && (
//                             <Avatar className="h-8 w-8 md:h-9 md:w-9 ring-1 ring-teal-200 dark:ring-teal-700">
//                               <AvatarFallback>
//                                 <User className="h-4 w-4 md:h-5 md:w-5 text-teal-500" />
//                               </AvatarFallback>
//                             </Avatar>
//                           )}
//                         </div>

//                         {message.suggestions && (
//                           <div
//                             className={`flex flex-wrap gap-1 md:gap-2 ${
//                               message.sender === "user" ? "justify-end" : "justify-start"
//                             }`}
//                           >
//                             {message.suggestions.map((suggestion, index) => (
//                               <Button
//                                 key={index}
//                                 variant="outline"
//                                 size="sm"
//                                 onClick={() => handleSuggestionClick(suggestion)}
//                                 className="text-xs bg-white dark:bg-gray-800/90 border-teal-300 dark:border-teal-600 text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-800 h-8"
//                                 aria-label={`Suggestion: ${suggestion}`}
//                               >
//                                 {suggestion.length > 20
//                                   ? `${suggestion.substring(0, 18)}...`
//                                   : suggestion}
//                               </Button>
//                             ))}
//                           </div>
//                         )}
//                       </div>
//                     ))}

//                     {isTyping && (
//                       <div className="flex gap-3 md:gap-4 animate-fade-in">
//                         <Avatar className="h-8 w-8 md:h-9 md:w-9 ring-1 ring-teal-200 dark:ring-teal-700">
//                           <AvatarFallback>
//                             <Bot className="h-4 w-4 md:h-5 md:w-5 text-teal-500" />
//                           </AvatarFallback>
//                         </Avatar>
//                         <div className="bg-blue-50 dark:bg-blue-900/50 rounded-xl md:rounded-2xl p-3 md:p-4 shadow-md">
//                           <div className="flex gap-1 md:gap-2">
//                             <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-teal-500 rounded-full animate-bounce"></div>
//                             <div
//                               className="w-1.5 h-1.5 md:w-2 md:h-2 bg-teal-500 rounded-full animate-bounce"
//                               style={{ animationDelay: "0.1s" }}
//                             ></div>
//                             <div
//                               className="w-1.5 h-1.5 md:w-2 md:h-2 bg-teal-500 rounded-full animate-bounce"
//                               style={{ animationDelay: "0.2s" }}
//                             ></div>
//                           </div>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 </ScrollArea>

//                 {/* Input Area */}
//                 <div className="border-t border-blue-100 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/50 p-3 md:p-4 flex-shrink-0">
//                   <div className="flex gap-2 md:gap-3 items-center">
//                     <div className="relative flex-1">
//                       <Input
//                         ref={inputRef}
//                         placeholder="Type or speak your message..."
//                         value={inputValue}
//                         onChange={(e) => setInputValue(e.target.value)}
//                         onKeyPress={(e) => {
//                           if (e.key === "Enter" && !e.shiftKey) {
//                             e.preventDefault()
//                             handleSendMessage(inputValue)
//                           }
//                         }}
//                         className="w-full rounded-full bg-white dark:bg-gray-800/90 border-teal-300 dark:border-teal-600 focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-400 transition-all pr-20 md:pr-24 text-blue-900 dark:text-blue-100 placeholder-blue-400 dark:placeholder-blue-300"
//                         aria-label="Type or speak your message"
//                         disabled={isListening}
//                       />
//                       <select
//                         value={language}
//                         onChange={(e) => setLanguage(e.target.value)}
//                         className="absolute right-2 top-1/2 -translate-y-1/2 text-xs bg-transparent border-none text-blue-700 dark:text-blue-300 focus:outline-none appearance-none pr-5 bg-none"
//                         aria-label="Select language for voice input"
//                       >
//                         {SUPPORTED_LANGUAGES.map((lang) => (
//                           <option key={lang} value={lang}>
//                             {lang.split("-")[0].toUpperCase()}
//                           </option>
//                         ))}
//                       </select>
//                     </div>
//                     <TooltipProvider>
//                       <Tooltip>
//                         <TooltipTrigger asChild>
//                           <Button
//                             onClick={() => handleSendMessage(inputValue)}
//                             disabled={!inputValue.trim() || isTyping || isListening}
//                             className="rounded-full h-10 w-10 md:h-11 md:w-11 p-0 bg-teal-600 hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-600 transition-colors disabled:opacity-50"
//                             aria-label="Send message"
//                           >
//                             <Send className="h-4 w-4 md:h-5 md:w-5" />
//                           </Button>
//                         </TooltipTrigger>
//                         <TooltipContent>Send message</TooltipContent>
//                       </Tooltip>
//                     </TooltipProvider>
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>
//           </div>

//           {/* Sidebar */}
//           <div className="lg:col-span-2 space-y-4 md:space-y-6">
//             <Card className="bg-white dark:bg-gray-800/90 shadow-2xl rounded-2xl md:rounded-3xl overflow-hidden backdrop-blur-sm">
//               <CardHeader className="bg-blue-50 dark:bg-blue-900/50 p-3 md:p-4">
//                 <CardTitle className="flex items-center gap-2 md:gap-3 text-base md:text-lg font-semibold text-blue-900 dark:text-blue-200">
//                   <Lightbulb className="h-5 w-5 md:h-6 md:w-6 text-teal-500 dark:text-teal-300" />
//                   Mental Health Resources
//                 </CardTitle>
//               </CardHeader>
//               <CardContent className="space-y-3 md:space-y-4 p-3 md:p-4">
//                 {[
//                   {
//                     title: "Breathing Exercise",
//                     description: "Try the 4-7-8 technique: Inhale for 4 seconds, hold for 7, exhale for 8.",
//                     action: "Try it now",
//                     command: "Guide me through a breathing exercise",
//                     color: "teal",
//                   },
//                   {
//                     title: "Grounding Technique",
//                     description: "Name 5 things you see, 4 you can touch, 3 you can hear.",
//                     action: "Learn more",
//                     command: "Explain grounding techniques",
//                     color: "blue",
//                   },
//                   {
//                     title: "Self-Care Tips",
//                     description: "Practice daily gratitude or journaling to boost your mood.",
//                     action: "Get suggestions",
//                     command: "Suggest self-care activities",
//                     color: "purple",
//                   },
//                 ].map((resource, index) => (
//                   <div
//                     key={index}
//                     className={`p-3 md:p-4 rounded-lg md:rounded-xl bg-${resource.color}-50 dark:bg-${resource.color}-900/20 shadow-sm hover:shadow-md transition-all duration-200`}
//                   >
//                     <p className={`text-sm font-medium text-${resource.color}-900 dark:text-${resource.color}-200`}>
//                       {resource.title}
//                     </p>
//                     <p className={`text-xs text-${resource.color}-700 dark:text-${resource.color}-300 mt-1`}>
//                       {resource.description}
//                     </p>
//                     <Button
//                       variant="link"
//                       className={`text-xs text-${resource.color}-600 dark:text-${resource.color}-400 p-0 mt-1 md:mt-2 h-auto hover:underline`}
//                       onClick={() => handleSendMessage(resource.command)}
//                     >
//                       {resource.action}
//                     </Button>
//                   </div>
//                 ))}
//               </CardContent>
//             </Card>

//             <Card className="bg-white dark:bg-gray-800/90 shadow-2xl rounded-2xl md:rounded-3xl overflow-hidden backdrop-blur-sm">
//               <CardHeader className="bg-blue-50 dark:bg-blue-900/50 p-3 md:p-4">
//                 <div className="flex justify-between items-center">
//                   <CardTitle className="flex items-center gap-2 md:gap-3 text-base md:text-lg font-semibold text-blue-900 dark:text-blue-200">
//                     <BarChart2 className="h-5 w-5 md:h-6 md:w-6 text-teal-500 dark:text-teal-300" />
//                     Mood Dashboard
//                   </CardTitle>
//                   <Button
//                     variant="ghost"
//                     size="sm"
//                     onClick={() => setShowMoodDashboard(!showMoodDashboard)}
//                     className="text-blue-700 dark:text-blue-300 h-8"
//                     aria-label={showMoodDashboard ? "Hide mood dashboard" : "Show mood dashboard"}
//                   >
//                     {showMoodDashboard ? "Hide" : "Show"}
//                   </Button>
//                 </div>
//               </CardHeader>
//               {showMoodDashboard && (
//                 <CardContent className="p-3 md:p-4">
//                   <div className="space-y-2 md:space-y-3">
//                     <p className="text-sm text-blue-700 dark:text-blue-300">
//                       Your mood trends over time:
//                     </p>
//                     {moodLog.length === 0 ? (
//                       <p className="text-sm text-blue-600 dark:text-blue-400">
//                         No mood data yet. Start chatting to track your emotions!
//                       </p>
//                     ) : (
//                       getMoodSummary().map((mood, index) => (
//                         <div key={index} className="flex items-center justify-between">
//                           <span className="text-sm capitalize text-blue-900 dark:text-blue-200">
//                             {mood.sentiment}
//                           </span>
//                           <div className="flex items-center gap-2 w-1/2">
//                             <div
//                               className="h-2 bg-teal-500 rounded-full"
//                               style={{ width: `${mood.percentage}%` }}
//                             />
//                             <span className="text-xs text-blue-700 dark:text-blue-300 w-10 text-right">
//                               {mood.percentage}%
//                             </span>
//                           </div>
//                         </div>
//                       ))
//                     )}
//                   </div>
//                 </CardContent>
//               )}
//             </Card>

//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }







//-----------------------------------------------------------------------------//
// import React, { useEffect } from 'react';

// const ChatBot = () => {
//   useEffect(() => {
//     const script = document.createElement('script');
//     script.src = 'https://cdn.jotfor.ms/agent/embedjs/0198642729b07410991bcef6dbc86394ee22/embed.js?skipWelcome=1&maximizable=1';
//     script.async = true;
//     document.body.appendChild(script);

//     return () => {
//       document.body.removeChild(script);
//     };
//   }, []);

//   return null;
// };

// export default ChatBot;







import React, { useEffect } from 'react';

const ChatBot = () => {
  useEffect(() => {
    // Check if script is already loaded to prevent duplicates
    if (document.getElementById('jotform-chatbot-script')) return;

    const script = document.createElement('script');
    script.src = 'https://cdn.jotfor.ms/agent/embedjs/0198642729b07410991bcef6dbc86394ee22/embed.js?skipWelcome=1&maximizable=1';
    script.async = true;
    script.id = 'jotform-chatbot-script'; // Add ID for identification
    document.body.appendChild(script);

    return () => {
      // Cleanup function to remove script when component unmounts
      const existingScript = document.getElementById('jotform-chatbot-script');
      if (existingScript) {
        document.body.removeChild(existingScript);
      }
      
      // Also remove the chat widget if it was created
      const chatWidget = document.querySelector('.jfAgentWidget');
      if (chatWidget) {
        document.body.removeChild(chatWidget);
      }
    };
  }, []);

  return null;
};

export default ChatBot;