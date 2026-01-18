    import { useState, useRef, useEffect } from "react";

    export default function App() {
        const [recordingTime, setRecordingTime] = useState(0);
        const recordingIntervalRef = useRef(null);
        const [messages, setMessages] = useState([]);
        const [inputValue, setInputValue] = useState("");
        const [isRecording, setIsRecording] = useState(false);
        const fileInputRef = useRef(null);
        const mediaRecorderRef = useRef(null);
        const audioChunksRef = useRef([]);
        const messagesEndRef = useRef(null);

        // Auto-scroll to bottom when new messages arrive
        useEffect(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }, [messages]);

        // Handle file attachment
        const handleAttachFile = () => {
            fileInputRef.current?.click();
        };

        const handleFileChange = (e) => {
            const file = e.target.files[0];
            if (file) {
                setMessages((prev) => [
                    ...prev,
                    { type: "user", text: `Attached file: ${file.name}`, file: file },
                ]);
            }
        };

        // Handle voice recording
        const handleMicClick = async () => {
            if (isRecording) {
              // STOP RECORDING
              mediaRecorderRef.current.stop();
              clearInterval(recordingIntervalRef.current);
              setIsRecording(false);
              setRecordingTime(0);
            } else {
              // START RECORDING
              try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const mediaRecorder = new MediaRecorder(stream);
                mediaRecorderRef.current = mediaRecorder;
                audioChunksRef.current = [];
          
                mediaRecorder.ondataavailable = (event) => {
                  audioChunksRef.current.push(event.data);
                };
          
                mediaRecorder.onstop = () => {
                  const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
                  const audioUrl = URL.createObjectURL(audioBlob);
          
                  setMessages((prev) => [
                    ...prev,
                    {
                      type: "user",
                      audio: audioUrl,
                      text: "Voice message"
                    },
                  ]);
          
                  stream.getTracks().forEach((track) => track.stop());
                };
          
                mediaRecorder.start();
                setIsRecording(true);
          
                // ⏱ Start timer
                recordingIntervalRef.current = setInterval(() => {
                  setRecordingTime((prev) => prev + 1);
                }, 1000);
          
              } catch (err) {
                console.error(err);
                alert("Microphone access denied.");
              }
            }
          };
          
        // Handle sending message
        const handleSend = async () => {
            if (!inputValue.trim() && messages.length === 0) return;

            const userMessage = { type: "user", text: inputValue };
            setMessages((prev) => [...prev, userMessage]);
            setInputValue("");

            // Simulate AI response (replace with actual API call)
            setTimeout(() => {
                const aiResponse = {
                    type: "ai",
                    text: `I understand you asked: "${userMessage.text}". This is a placeholder response. To get real AI responses, integrate with an AI API like OpenAI, Anthropic, or a similar service.`,
                };
                setMessages((prev) => [...prev, aiResponse]);
            }, 1000);
        };

        const handleKeyPress = (e) => {
            if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
            }
        };

        return (
            <div className="app">
                <header className="navbar"></header>

                {messages.length === 0 && (
                    <main className="hero">
                        <h1>Online AI Tutor</h1>
                        <p>Learn concepts step by step. Ask freely. Understand deeply.</p>
                    </main>
                )}

                {messages.length > 0 && (
                    <div className="messages-container">
                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                className={`message ${msg.type} animate-in`}
                                style={{ animationDelay: `${index * 0.05}s` }}
                            >
                                {msg.audio ? (
                                    
                                    <div className="audio-message">
                                        <div className="audio-header">
                                            <span className="play-icon">▶</span>
                                            <span className="audio-label">Voice message</span>
                                            </div>
                                            <audio controls src={msg.audio} />
                                            </div>
                                            ) : (
                                            <p>{msg.text}</p>
                                            )}


                                {msg.file && <span className="file-name">📎 {msg.file.name}</span>}
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>
                )}

                <div className="chat-wrapper">
                    <div className="chat-card">
                        <input
                            type="file"
                            ref={fileInputRef}
                            style={{ display: "none" }}
                            onChange={handleFileChange}
                            accept="*/*"
                        />
                       <input
                       type="text"
                       placeholder="Ask me anything about what you're learning…"
                       value={inputValue}
                       onChange={(e) => setInputValue(e.target.value)}
                       onKeyPress={handleKeyPress}
                       />
                       {isRecording && (
                        <div className="recording-indicator">
                            <span className="dot" />
                            Recording… {recordingTime}s
                            </div>
                        )}


                        <div className="chat-actions">
                            <button className="icon-btn" title="More">+</button>

                            <button
                                className="icon-btn"
                                onClick={handleAttachFile}
                                title="Attach file"
                            >
                                📎
                            </button>

                            <button
                                className={`mic-btn ${isRecording ? "recording" : ""}`}
                                onClick={handleMicClick}
                                title={isRecording ? "Stop recording" : "Record voice"}
                            >
                                🎤
                            </button>

                            <div className="send-wrapper">
                                <button
                                    className="send-btn"
                                    onClick={handleSend}
                                    disabled={!inputValue.trim()}
                                    title="Send"
                                >
                                    ➤
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
    