"use client";
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
const socket = io("http://localhost:8000");

export default function ChatUI() {
  const [name, setName] = useState("");
  const [currentName, setCurrentName] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [ChatId, setChatId] = useState("");
  const bottomRef = useRef(null);
  const containerRef = useRef(null);
  const [autoScroll,setAutoScroll] = useState(true);
  const [typing, settyping] = useState(false);
useEffect(()=> {
  async function socketConnection() {
    try {
        socket.on("connect", ()=>{
        console.log("connection successful from frontend");
    })
    }
    catch(err) {
        console.log("error on frontend")
    }
    
}
socketConnection()
}, [])
  useEffect(()=>{
socket.on("receive_message",(msg)=>{
setMessages(prev => [...prev,msg]);
});


return ()=>{
socket.off("receive_message");
}

},[]);

  const startChat = () => {
    if (!name.trim()) return;
    setCurrentName(name);
    const room = "Room1";
    setChatId(room);
    socket.emit("join_chat", room);
  };

  const sendMessage = () => {
    if (!message.trim()) return;
    setTimeout(() => {
      settyping(true);
    }, 1000);
    setTimeout(()=> {
      settyping(false);
    }, 2300);
    socket.emit("send_message",{
    chatId: ChatId,
    sender: currentName,
    text: message,
    id: Date.now(),
    time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', hour12:true})
  });
    setMessage("");
  };
useEffect(()=>{
    if(autoScroll){
      bottomRef.current?.scrollIntoView({behavior:"smooth"});
    }
  },[messages,autoScroll]);
  if (!currentName) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100">
        <form onSubmit={(e)=> {
          e.preventDefault();
          startChat();
        }} className="bg-white p-8 rounded-2xl shadow-lg w-80 space-y-4">
          <h1 className="text-2xl text-black font-semibold text-center">Welcome</h1>

          <input
            className="w-full border rounded-xl text-black p-3 outline-none focus:ring-2 focus:ring-black"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <button type="submit"
            className="w-full bg-black text-white p-3 rounded-xl hover:opacity-90"
          >
            Start Chat
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-black">
      <div className="bg-black shadow  p-4 font-semibold text-lg">
        Chat App
        {
        typing?<p className="text-sm font-light text-white">Riya is Typing</p>:<p className="text-sm font-light text-white">Riya is online</p>
      }
      </div>
      

      <div ref={containerRef}
        onScroll={()=>{
          const el = containerRef.current;
          const isBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 50;
          setAutoScroll(isBottom);
        }}
      className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${
              msg.sender === currentName
                ? "justify-end"
                : "justify-start"
            }`}
          >
            <div key={msg.id}
              className={`max-w-xs p-3 rounded-2xl shadow text-sm ${
                msg.sender === currentName
                  ? "bg-zinc-800 text-white rounded-br-sm"
                  : "bg-white text-black rounded-bl-sm"
              }`}
            >
              <p className="text-xs opacity-60 mb-1">{msg.sender}</p>
              {msg.text}
              <p className="text-[10px] opacity-50 mt-1 text-right">{msg.time}</p>
            </div>
          </div>
        ))}
        <div ref={bottomRef}></div>
      </div>

      <div className="p-4 bg-black text-white flex gap-3">
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type message..."
          className="flex-1 border rounded-xl p-3 outline-none focus:ring-2 focus:ring-black"
          onKeyDown={(e)=> e.key === "Enter" && sendMessage()}
        />

        <button
          onClick={sendMessage}
          className="bg-blue-500 text-white px-6 rounded-xl"
        >
          Send
        </button>
      </div>
    </div>
  );
}