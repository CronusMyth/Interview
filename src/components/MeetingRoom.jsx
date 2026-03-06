import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Video, VideoOff, PhoneOff, MessageSquare, Users, Settings, Sparkles, UserPlus, Code, Terminal, Send, CheckCircle, FileText, BrainCircuit, HelpCircle } from 'lucide-react';
import { io } from 'socket.io-client';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism-tomorrow.css';
import { evaluateCodeWithAI, generateInterviewQuestions } from '../services/gemini';
import { motion, AnimatePresence } from 'motion/react';

export default function MeetingRoom({ meetingCode, isHost, onLeave }) {
  const videoRef = useRef(null);
  const socketRef = useRef(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [transcription, setTranscription] = useState("");
  const [stream, setStream] = useState(null);
  const [code, setCode] = useState("// Start coding here...");
  const [participants, setParticipants] = useState({});
  const [aiResult, setAiResult] = useState(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  
  // New states for Resume and Questions
  const [resumeText, setResumeText] = useState("");
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);

  useEffect(() => {
    // Socket Setup
    socketRef.current = io();
    const socket = socketRef.current;

    socket.emit("join-room", { meetingCode, role: isHost ? "interviewer" : "candidate" });

    socket.on("init-state", (room) => {
      setCode(room.code);
      setParticipants(room.roles);
      if (room.resume) setResumeText(room.resume);
      if (room.questions) setQuestions(room.questions);
      if (room.currentQuestion) setCurrentQuestion(room.currentQuestion);
    });

    socket.on("code-update", (newCode) => {
      setCode(newCode);
    });

    socket.on("participants-update", (roles) => {
      setParticipants(roles);
    });

    socket.on("resume-updated", (resume) => {
      setResumeText(resume);
    });

    socket.on("questions-updated", (newQuestions) => {
      setQuestions(newQuestions);
    });

    socket.on("current-question-updated", (question) => {
      setCurrentQuestion(question);
    });

    // Camera Setup
    async function setupCamera() {
      try {
        const userStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });
        setStream(userStream);
        if (videoRef.current) {
          videoRef.current.srcObject = userStream;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
          const recognition = new SpeechRecognition();
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.lang = 'en-US';

          recognition.onresult = (event) => {
            for (let i = event.resultIndex; i < event.results.length; ++i) {
              if (event.results[i].isFinal) {
                setTranscription(prev => (prev + " " + event.results[i][0].transcript).slice(-200));
              }
            }
          };

          recognition.start();
          return () => recognition.stop();
        }
      } catch (err) {
        console.error("Error accessing media devices:", err);
      }
    }

    setupCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      socket.disconnect();
    };
  }, []);

  const handleCodeChange = (newCode) => {
    setCode(newCode);
    socketRef.current?.emit("code-change", { meetingCode, code: newCode });
  };

  const handleResumeChange = (e) => {
    const text = e.target.value;
    setResumeText(text);
    socketRef.current?.emit("resume-upload", { meetingCode, resume: text });
  };

  const handleResumeFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      setResumeText(text);
      socketRef.current?.emit("resume-upload", { meetingCode, resume: text });
    };
    reader.readAsText(file);
  };

  const askQuestion = (question) => {
    socketRef.current?.emit("ask-question", { meetingCode, question });
  };

  const generateQuestions = async () => {
    if (!resumeText) return;
    setIsGeneratingQuestions(true);
    try {
      const result = await generateInterviewQuestions(resumeText);
      setQuestions(result.questions);
      socketRef.current?.emit("questions-update", { meetingCode, questions: result.questions });
    } catch (err) {
      console.error("Failed to generate questions", err);
    } finally {
      setIsGeneratingQuestions(false);
    }
  };

  const promoteToCoInterviewer = (socketId) => {
    socketRef.current?.emit("promote-co-interviewer", { meetingCode, targetSocketId: socketId });
  };

  const endInterview = async () => {
    setIsEvaluating(true);
    try {
      const result = await evaluateCodeWithAI(code);
      setAiResult(result);
      socketRef.current?.emit("end-interview", { meetingCode });
    } catch (err) {
      console.error("AI Evaluation failed", err);
    } finally {
      setIsEvaluating(false);
    }
  };

  const toggleMute = () => {
    if (stream) {
      stream.getAudioTracks().forEach(track => (track.enabled = !track.enabled));
      setIsMuted(!isMuted);
    }
  };

  const toggleCamera = () => {
    if (stream) {
      stream.getVideoTracks().forEach(track => (track.enabled = !track.enabled));
      setIsCameraOff(!isCameraOff);
    }
  };

  const myRole = participants[socketRef.current?.id || ""] || (isHost ? "interviewer" : "candidate");

  return (
    <div className="fixed inset-0 bg-[#0A0A0A] text-white flex flex-col font-sans selection:bg-purple-500/30">
      {/* Top Navigation Bar - Recipe 1: Technical Dashboard */}
      <div className="h-14 px-6 flex items-center justify-between bg-black/40 backdrop-blur-xl border-b border-white/5 z-50">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse" />
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/90">Live Session</span>
          </div>
          <div className="h-4 w-px bg-white/10" />
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-medium uppercase tracking-widest text-white/40">Room ID</span>
            <span className="text-[11px] font-mono font-bold text-emerald-400">{meetingCode}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/5">
            <span className="text-[9px] font-black uppercase tracking-widest text-white/40">Role</span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-purple-400">{myRole}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {isHost && (
            <button 
              onClick={endInterview}
              disabled={isEvaluating}
              className="group relative px-5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all overflow-hidden"
            >
              <div className="relative z-10 flex items-center gap-2">
                {isEvaluating ? <Terminal className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
                {isEvaluating ? "Analyzing..." : "Complete Interview"}
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            </button>
          )}
          <div className="flex items-center gap-3 px-4 py-2 bg-black/20 rounded-xl border border-white/5">
            <Users className="w-3.5 h-3.5 text-white/40" />
            <span className="text-[10px] font-bold text-white/60 tabular-nums">
              {Object.keys(participants).length} <span className="text-white/20 font-medium">Participants</span>
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar: Media Feeds (25%) - Recipe 3: Hardware Tool */}
        <div className="w-1/4 border-r border-white/5 bg-[#0D0D0D] flex flex-col p-3 gap-3 overflow-y-auto">
          {/* Main Feed: Candidate */}
          <div className="flex-1 min-h-[300px] bg-black rounded-2xl overflow-hidden relative border border-white/5 group shadow-2xl">
            <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
              <div className="px-2 py-1 bg-black/60 backdrop-blur-md rounded-lg border border-white/10">
                <span className="text-[9px] font-black uppercase tracking-widest text-white/80">Candidate</span>
              </div>
              {myRole === "candidate" && (
                <div className="px-2 py-1 bg-emerald-500/20 backdrop-blur-md rounded-lg border border-emerald-500/20">
                  <span className="text-[9px] font-black uppercase tracking-widest text-emerald-400">You</span>
                </div>
              )}
            </div>
            
            {myRole === "candidate" ? (
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover mirror grayscale-[0.2] contrast-[1.1]" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900/50 gap-4">
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/5">
                  <UserPlus className="w-6 h-6 text-white/10" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/20">Waiting for feed...</span>
              </div>
            )}

            {/* Transcription Overlay */}
            <div className="absolute bottom-4 left-4 right-4 z-20">
              <div className="bg-black/60 backdrop-blur-xl rounded-xl p-3 border border-white/10 shadow-2xl">
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[8px] font-black uppercase tracking-widest text-white/40">Live Transcription</span>
                </div>
                <p className="text-[11px] text-white/90 leading-relaxed font-medium italic">
                  {transcription || "Listening for candidate response..."}
                </p>
              </div>
            </div>
          </div>

          {/* Secondary Feeds Grid */}
          <div className="grid grid-cols-2 gap-3 h-48">
            <div className="bg-black rounded-2xl overflow-hidden relative border border-white/5 shadow-xl">
              <div className="absolute top-2 left-2 z-10 px-1.5 py-0.5 bg-black/60 rounded-md border border-white/10">
                <span className="text-[8px] font-black uppercase tracking-widest text-white/60">Interviewer</span>
              </div>
              {myRole === "interviewer" ? (
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover mirror" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-zinc-900/30">
                  <Users className="w-5 h-5 text-white/5" />
                </div>
              )}
            </div>

            <div className="bg-black rounded-2xl overflow-hidden relative border border-white/5 shadow-xl">
              <div className="absolute top-2 left-2 z-10 px-1.5 py-0.5 bg-black/60 rounded-md border border-white/10">
                <span className="text-[8px] font-black uppercase tracking-widest text-white/60">Co-Host</span>
              </div>
              {myRole === "co-interviewer" ? (
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover mirror" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-zinc-900/30">
                  <Users className="w-5 h-5 text-white/5" />
                </div>
              )}
            </div>
          </div>

          {/* Participant Management */}
          {isHost && (
            <div className="mt-auto bg-black/20 rounded-2xl border border-white/5 p-4">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[9px] font-black uppercase tracking-widest text-white/30">Active Roster</span>
                <Users className="w-3 h-3 text-white/20" />
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar">
                {Object.entries(participants).map(([id, role]) => (
                  <div key={id} className="flex items-center justify-between group">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/40" />
                      <span className="text-[10px] font-mono text-white/60 uppercase">{id.slice(0, 8)}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[9px] font-bold text-white/20 uppercase tracking-tighter italic">{role}</span>
                      {role === "candidate" && (
                        <button 
                          onClick={() => promoteToCoInterviewer(id)}
                          className="opacity-0 group-hover:opacity-100 text-[8px] font-black text-emerald-500 hover:text-emerald-400 uppercase tracking-widest transition-all"
                        >
                          Promote
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Main Workspace: Editor & Assistant (75%) */}
        <div className="w-3/4 flex bg-[#0F0F0F] relative">
          {/* Editor Section */}
          <div className="w-1/2 flex flex-col border-r border-white/5">
            <div className="h-10 px-4 flex items-center justify-between bg-black/20 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Code className="w-3.5 h-3.5 text-emerald-500/60" />
                <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Collaborative Workspace</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]" />
                <span className="text-[9px] font-bold text-white/20 uppercase tracking-widest">Syncing</span>
              </div>
            </div>
            
            <div className="flex-1 flex flex-col overflow-hidden relative">
              {/* Active Question Banner - Recipe 7: Atmospheric */}
              <AnimatePresence>
                {currentQuestion && (
                  <motion.div 
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    className="absolute top-4 left-4 right-4 z-30"
                  >
                    <div className="bg-purple-600/10 backdrop-blur-2xl border border-purple-500/30 rounded-2xl p-5 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                      <div className="flex items-start gap-4">
                        <div className="w-8 h-8 rounded-xl bg-purple-500 flex items-center justify-center flex-shrink-0 shadow-lg">
                          <HelpCircle className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <span className="text-[9px] font-black uppercase tracking-[0.2em] text-purple-400 block mb-1.5">Current Challenge</span>
                          <p className="text-[13px] text-white font-medium leading-relaxed tracking-tight">
                            {currentQuestion}
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex-1 overflow-auto p-6 custom-scrollbar">
                <Editor
                  value={code}
                  onValueChange={handleCodeChange}
                  highlight={code => highlight(code, languages.js, 'javascript')}
                  padding={20}
                  style={{
                    fontFamily: '"JetBrains Mono", "Fira Code", monospace',
                    fontSize: 14,
                    lineHeight: 1.6,
                    minHeight: '100%',
                    backgroundColor: 'transparent',
                  }}
                  className="focus:outline-none selection:bg-emerald-500/20"
                />
              </div>
            </div>
          </div>

          {/* AI Assistant Section */}
          <div className="w-1/2 flex flex-col bg-black/20">
            <div className="h-10 px-4 flex items-center justify-between bg-black/20 border-b border-white/5">
              <div className="flex items-center gap-2">
                <BrainCircuit className="w-3.5 h-3.5 text-purple-500/60" />
                <span className="text-[10px] font-black uppercase tracking-widest text-white/40">AI Interview Copilot</span>
              </div>
              {(myRole === "interviewer" || myRole === "co-interviewer") && (
                <button 
                  onClick={generateQuestions}
                  disabled={isGeneratingQuestions || !resumeText}
                  className="flex items-center gap-2 px-3 py-1 bg-purple-600 hover:bg-purple-500 disabled:bg-zinc-800 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all"
                >
                  {isGeneratingQuestions ? <Terminal className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                  Generate Insights
                </button>
              )}
            </div>

            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Resume Context Area */}
              <div className="p-5 border-b border-white/5 bg-white/[0.02]">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-white/20" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-white/30">Candidate Context</span>
                  </div>
                  {myRole === "candidate" && (
                    <label className="cursor-pointer flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg border border-white/5 transition-all">
                      <UserPlus className="w-3 h-3 text-white/40" />
                      <span className="text-[9px] font-black uppercase tracking-widest text-white/60">Upload Resume</span>
                      <input type="file" accept=".txt,.md" className="hidden" onChange={handleResumeFileUpload} />
                    </label>
                  )}
                </div>
                
                {myRole === "candidate" ? (
                  <textarea 
                    value={resumeText}
                    onChange={handleResumeChange}
                    placeholder="Paste your resume or professional summary here..."
                    className="w-full h-28 bg-black/40 border border-white/10 rounded-xl p-4 text-[11px] text-white/80 focus:outline-none focus:border-purple-500/50 transition-all resize-none font-medium leading-relaxed"
                  />
                ) : (
                  <div className="w-full h-28 bg-black/20 border border-white/5 rounded-xl p-4 text-[11px] text-white/40 overflow-y-auto italic leading-relaxed custom-scrollbar">
                    {resumeText || "Awaiting candidate profile data for AI analysis..."}
                  </div>
                )}
              </div>

              {/* Question Feed */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar">
                {questions.length > 0 ? (
                  questions.map((q, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ x: 20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: idx * 0.1 }}
                      className="bg-white/[0.03] border border-white/5 rounded-2xl p-5 group hover:border-purple-500/30 hover:bg-white/[0.05] transition-all"
                    >
                      <div className="flex gap-4">
                        <div className="w-8 h-8 rounded-xl bg-purple-500/10 flex items-center justify-center flex-shrink-0 group-hover:bg-purple-500/20 transition-all">
                          <HelpCircle className="w-4 h-4 text-purple-400" />
                        </div>
                        <div className="flex-1">
                          <p className="text-[12px] text-white/80 leading-relaxed font-medium mb-4">{q}</p>
                          {(myRole === "interviewer" || myRole === "co-interviewer") && (
                            <button 
                              onClick={() => askQuestion(q)}
                              className="flex items-center gap-2 px-4 py-2 bg-purple-500/10 text-purple-400 hover:bg-purple-500 hover:text-white rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                            >
                              <Send className="w-3 h-3" />
                              Push to Candidate
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-20">
                    <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center mb-6 border border-white/5">
                      <BrainCircuit className="w-8 h-8" />
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] mb-2">Neural Engine Idle</p>
                    <p className="text-[9px] tracking-widest">Awaiting candidate profile for generation</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Control Dock - Recipe 3: Hardware Tool */}
      <div className="h-20 bg-black/80 backdrop-blur-3xl border-t border-white/5 flex items-center justify-center gap-6 relative z-50">
        <div className="flex items-center gap-3 px-6 py-3 bg-white/5 rounded-2xl border border-white/5 shadow-2xl">
          <button 
            onClick={toggleMute}
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300
              ${isMuted ? 'bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)]' : 'bg-white/5 text-white hover:bg-white/10'}`}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <button 
            onClick={toggleCamera}
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300
              ${isCameraOff ? 'bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)]' : 'bg-white/5 text-white hover:bg-white/10'}`}
          >
            {isCameraOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
          </button>

          <div className="w-px h-8 bg-white/10 mx-2" />

          <button 
            onClick={onLeave}
            className="group px-8 h-12 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white flex items-center gap-3 text-[10px] font-black uppercase tracking-widest transition-all duration-300 border border-red-500/20"
          >
            <PhoneOff className="w-4 h-4 group-hover:rotate-[135deg] transition-transform duration-500" />
            Terminate Session
          </button>
        </div>
      </div>
    </div>
  );
}
