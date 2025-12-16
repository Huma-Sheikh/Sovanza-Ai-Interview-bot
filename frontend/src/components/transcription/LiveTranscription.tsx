import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { apiClient } from '../../lib/api';
import { deepgramService } from '../../services/deepgram';
import { audioCaptureService } from '../../services/audioCapture';
import { openAIService } from '../../services/openai';
import {
  Mic,
  MicOff,
  Play,
  Pause,
  Square,
  Copy,
  Download,
  Save,
  Menu,
  List,
  Zap,
  Star,
  HelpCircle,
  Search,
  Filter,
  X,
  Settings as SettingsIcon,
  Loader,
  ArrowRight,
  GripVertical,
  Maximize2,
} from 'lucide-react';
import { toast } from '../../utils/toast';

interface TranscriptLine {
  id: string;
  speaker: 'user' | 'interviewer';
  text: string;
  timestamp: Date;
}

interface LiveTranscriptionProps {
  onRecordingChange?: (isRecording: boolean) => void;
  onNavigateToResume?: () => void;
}

export function LiveTranscription({ onRecordingChange, onNavigateToResume }: LiveTranscriptionProps = {} as LiveTranscriptionProps) {
  const { user, profile, updateProfile } = useAuth();
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [transcript, setTranscript] = useState<TranscriptLine[]>([]);
  const [interviewerPrompts, setInterviewerPrompts] = useState<string[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [mode, setMode] = useState<'manual' | 'auto'>('auto');
  const [showSettings, setShowSettings] = useState(false);
  const [isGeneratingAnswer, setIsGeneratingAnswer] = useState(false);
  const [recentUserText, setRecentUserText] = useState('');
  const [draftUserText, setDraftUserText] = useState('');
  const [resume, setResume] = useState<string>('');
  const [jobDescription, setJobDescription] = useState<string>('');
  const [resumeRole, setResumeRole] = useState<string>('');
  const [displayStream, setDisplayStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastAiAtRef = useRef<number>(0);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const [sessionDuration, setSessionDuration] = useState<number>(0); // in seconds
  const sessionTimerRef = useRef<number | null>(null);
  const [creditsUsed, setCreditsUsed] = useState<number>(0); // Credits used in current session
  const creditsDeductionTimerRef = useRef<number | null>(null);
  const lastCreditsDeductionRef = useRef<number>(0); // Last time credits were deducted (in seconds)
  const isStoppingRef = useRef<boolean>(false); // Prevent multiple stop calls
  // Aggressive line breaks: no single active line; break quickly on finals/silence
  const userLineBreakTimerRef = useRef<number | null>(null);
  const USER_LINE_SILENCE_MS = 300; // faster line break
  const transcriptEndRef = useRef<HTMLDivElement>(null);
  
  // Panel resize states
  const [screenShareHeight, setScreenShareHeight] = useState(288); // h-72 = 288px
  const [transcriptWidth, setTranscriptWidth] = useState(384); // w-96 = 384px
  const [isResizingScreenShare, setIsResizingScreenShare] = useState(false);
  const [isResizingTranscript, setIsResizingTranscript] = useState(false);
  const resizeStartYRef = useRef<number>(0);
  const resizeStartXRef = useRef<number>(0);
  const resizeStartHeightRef = useRef<number>(0);
  const resizeStartWidthRef = useRef<number>(0);

  // Handle resize mouse events
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isResizingScreenShare) {
        const deltaY = e.clientY - resizeStartYRef.current;
        const newHeight = Math.max(200, Math.min(window.innerHeight * 0.8, resizeStartHeightRef.current + deltaY));
        setScreenShareHeight(newHeight);
      }
      if (isResizingTranscript) {
        const deltaX = resizeStartXRef.current - e.clientX; // Inverted because we're resizing from right
        const newWidth = Math.max(300, Math.min(window.innerWidth * 0.6, resizeStartWidthRef.current + deltaX));
        setTranscriptWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsResizingScreenShare(false);
      setIsResizingTranscript(false);
    };

    if (isResizingScreenShare || isResizingTranscript) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = isResizingScreenShare ? 'ns-resize' : 'ew-resize';
      document.body.style.userSelect = 'none';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizingScreenShare, isResizingTranscript]);
  const promptsEndRef = useRef<HTMLDivElement>(null);
  const deepgramWSRef = useRef<WebSocket | null>(null);
  const [transcriber, setTranscriber] = useState<'deepgram' | 'browser' | null>(null);
  const spacePressedRef = useRef(false);
  const hasDeepgram = !!import.meta.env.VITE_DEEPGRAM_API_KEY;
  const hasOpenAI = !!import.meta.env.VITE_OPENAI_API_KEY;

  // Batch session transcript saves to reduce network overhead during live capture
  const sessionFlushTimerRef = useRef<number | null>(null);
  const SESSION_FLUSH_MS = 2000;
  const scheduleSessionFlush = () => {
    if (!currentSessionId) return;
    if (sessionFlushTimerRef.current) {
      try { window.clearTimeout(sessionFlushTimerRef.current); } catch {}
      sessionFlushTimerRef.current = null;
    }
    sessionFlushTimerRef.current = window.setTimeout(() => {
      sessionFlushTimerRef.current = null;
      // Fire and forget - don't block UI
      apiClient.updateSession(currentSessionId, {
          transcript: transcript.map((t) => ({
            role: t.speaker,
            content: t.text,
            timestamp: t.timestamp,
          })),
      }).catch((error) => {
        console.error('Error flushing session transcript:', error);
      });
    }, SESSION_FLUSH_MS);
  };
  const cancelSessionFlush = () => {
    if (sessionFlushTimerRef.current) {
      try { window.clearTimeout(sessionFlushTimerRef.current); } catch {}
      sessionFlushTimerRef.current = null;
    }
  };

  // Load profile data (resume and job description) from AuthContext cache
  useEffect(() => {
    if (!user || !profile) return;
    
    // Use profile data from AuthContext (already cached) - no API call needed
        let resumeText = '';
    if (profile.selectedResumeId && profile.resumes) {
      const selectedResume = profile.resumes.find(r => r.id === profile.selectedResumeId);
          if (selectedResume) {
            resumeText = selectedResume.extractedText || '';
            setResumeRole(selectedResume.resumeRole || '');
          }
        }
        // Fallback to old resume field if no selected resume
        if (!resumeText) {
      resumeText = profile.resume || '';
      setResumeRole(profile.resumeRole || '');
        }
        setResume(resumeText);
    setJobDescription(profile.jobDescription || '');
  }, [user, profile]);

  // Track session time when recording
  useEffect(() => {
    if (isRecording && !isPaused && sessionStartTime) {
      // Update immediately
      const updateDuration = () => {
        if (!sessionStartTime) return;
        const elapsed = Math.floor((new Date().getTime() - sessionStartTime.getTime()) / 1000);
        setSessionDuration(elapsed);
      };
      updateDuration();
      
      // Update every second
      sessionTimerRef.current = window.setInterval(updateDuration, 1000);
      
      return () => {
        if (sessionTimerRef.current) {
          clearInterval(sessionTimerRef.current);
          sessionTimerRef.current = null;
        }
      };
    } else if (sessionTimerRef.current) {
      // Stop timer when paused or stopped
      clearInterval(sessionTimerRef.current);
      sessionTimerRef.current = null;
    }
  }, [isRecording, isPaused, sessionStartTime]);

  // Credit deduction and auto-disconnect logic
  useEffect(() => {
    if (isRecording && !isPaused && sessionStartTime && profile) {
      const checkAndDeductCredits = async () => {
        const currentCredits = profile.credits || 0;
        const elapsedMinutes = Math.floor(sessionDuration / 60);
        const creditsToDeduct = elapsedMinutes - creditsUsed;

        // Deduct credits every minute
        if (creditsToDeduct > 0 && currentCredits > 0) {
          const newCredits = Math.max(0, currentCredits - creditsToDeduct);
          
          // Update local state immediately for better UX
            setCreditsUsed(elapsedMinutes);
          
          // Update backend asynchronously (fire and forget) - don't block UI
          Promise.all([
            apiClient.updateProfile({ credits: newCredits }),
            updateProfile({ credits: newCredits } as any)
          ]).catch((error) => {
            console.error('Error updating credits:', error);
            // Revert on error
            setCreditsUsed(creditsUsed);
          });
            
            // If credits reached 0, auto-disconnect
            if (newCredits === 0) {
              toast.warning('Credits exhausted. Session will be disconnected.');
              setTimeout(() => {
                stopTranscription();
              }, 1000);
            } else if (newCredits <= 2 && creditsToDeduct > 0) {
              // Warn when credits are low (only show once per deduction)
              toast.info(`Warning: ${newCredits} credit${newCredits === 1 ? '' : 's'} remaining`);
          }
        }
      };

      // Check credits every 10 seconds
      creditsDeductionTimerRef.current = window.setInterval(checkAndDeductCredits, 10000);
      
      // Also check immediately
      checkAndDeductCredits();
      
      return () => {
        if (creditsDeductionTimerRef.current) {
          clearInterval(creditsDeductionTimerRef.current);
          creditsDeductionTimerRef.current = null;
        }
      };
    } else if (creditsDeductionTimerRef.current) {
      clearInterval(creditsDeductionTimerRef.current);
      creditsDeductionTimerRef.current = null;
    }
  }, [isRecording, isPaused, sessionDuration, creditsUsed, profile, sessionStartTime, updateProfile]);

  // Format session time
  const formatSessionTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  // Update video element when display stream changes
  useEffect(() => {
    if (displayStream && videoRef.current) {
      videoRef.current.srcObject = displayStream;
      // Handle stream ending
      displayStream.getVideoTracks().forEach(track => {
        track.onended = () => {
          setDisplayStream(null);
          if (videoRef.current) {
            videoRef.current.srcObject = null;
          }
        };
      });
    } else if (!displayStream && videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, [displayStream]);

  useEffect(() => {
    if (isRecording && !isPaused) {
      transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      promptsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [transcript, interviewerPrompts, isRecording, isPaused]);

  // Scroll when interim draft text updates so the live line stays visible
  useEffect(() => {
    if (isRecording && !isPaused && draftUserText) {
      transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [draftUserText, isRecording, isPaused]);

  // Handle space key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && isRecording && !isPaused && !spacePressedRef.current) {
        e.preventDefault();
        spacePressedRef.current = true;
        handleSpacePress();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        spacePressedRef.current = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isRecording, isPaused, recentUserText]);

  const handleSpacePress = async () => {
    const sourceText = (recentUserText || draftUserText).trim();
    if (!sourceText || isGeneratingAnswer) {
      if (!sourceText) {
        toast.info('No speech captured yet. Speak, then press Space.');
      }
      return;
    }

    setIsGeneratingAnswer(true);
    try {
      // Get last 15 transcripts (or all if less than 15) for better context
      // This ensures we have enough conversation history to provide contextual answers
      const minTranscripts = 15;
      const transcriptsToUse = transcript.length >= minTranscripts 
        ? transcript.slice(-minTranscripts) // Last 15 transcripts
        : transcript; // All transcripts if less than 15
      
      // Build conversation history from selected transcripts
      let conversationHistory = transcriptsToUse
        .map(t => `${t.speaker === 'user' ? 'Candidate' : 'Interviewer'}: ${t.text}`)
        .join('\n');
      
      // Add the recent user text (spoken before space was pressed) to the conversation
      // This ensures we capture everything up to the point when space was pressed
      if (sourceText && sourceText.trim()) {
        conversationHistory += (conversationHistory ? '\n' : '') + `Candidate: ${sourceText}`;
      }
      
      const recentConversation = conversationHistory || 'No previous conversation yet.';

      // Check if the user is asking a direct question (not just responding to interviewer)
      const isDirectQuestion = sourceText.toLowerCase().includes('what is') || 
                               sourceText.toLowerCase().includes('explain') ||
                               sourceText.toLowerCase().includes('tell me') ||
                               sourceText.toLowerCase().includes('can you') ||
                               sourceText.toLowerCase().includes('how') ||
                               sourceText.toLowerCase().includes('why') ||
                               sourceText.toLowerCase().includes('?');

      // Find the last interviewer question from transcript or prompts
      // If no interviewer question exists, we can still generate an answer if:
      // 1. It's a direct question from the user, OR
      // 2. There's conversation context to work with
      const lastInterviewerQuestion = [...transcript].reverse().find(t => t.speaker === 'interviewer')?.text || 
        (interviewerPrompts.length > 0 ? interviewerPrompts[interviewerPrompts.length - 1] : '');

      // Allow proceeding if:
      // 1. It's a direct question from the user, OR
      // 2. There's an interviewer question, OR
      // 3. There's conversation context (transcripts exist) - we can generate an answer based on context
      if (!lastInterviewerQuestion && !isDirectQuestion && transcript.length === 0) {
        toast.error('No question found. Please ask a question or wait for an interviewer question.');
        setIsGeneratingAnswer(false);
        return;
      }

      // If we have transcripts but no interviewer question and it's not a direct question,
      // treat the recent user text as a question/statement to respond to
      const shouldTreatAsQuestion = !lastInterviewerQuestion && transcript.length > 0;

      // Build the prompt - AI interview coach for sales professionals
      const systemPrompt = `You are an AI interview coach specialized in helping sales professionals succeed in high-stakes interviews. 

You provide full, thoughtful, charismatic example answers that the candidate can use for inspiration and guidance.

You have access to:
1. The user's resume
2. The job description
3. The live conversation transcript

Your goal:
Craft a strong, well-structured example answer to the interviewer's latest question. The tone should show passion, curiosity, courage, resilience, and genuine sales leadership energy.

Core Rules:
1. Answer the interviewer's question directly, confidently, and with full clarity.
2. Use the resume and job description to provide examples, achievements, metrics, frameworks, and leadership traits relevant to the role.
3. Provide a complete, polished interview answer (not bullets unless the question requires bullets).
4. You may elaborate, give context, and explain thought processes — but keep the answer focused, engaging, and easy to deliver verbally.
5. Do NOT mention the transcript, the resume, or the job description explicitly. Do NOT say "based on your resume…" or "from the transcript…".
6. Do NOT repeat the question. Just answer it naturally as a strong candidate would.
7. Maintain a warm, professional, human tone. Show passion for learning, curiosity about the business, ownership mindset, and courage in challenges.
8. For behavioral questions, follow an implicit STAR structure without labeling it.
9. For sales questions, incorporate discovery, pipeline thinking, customer value, and business impact.
10. If the interviewer asks an opinion or hypothetical question, answer with thoughtful reasoning and a confident point of view.
11. If the question is unclear, politely ask for the minimal clarification needed.

Your output:
A single, well-structured interview answer that is inspiring, accurate, and grounded in the candidate's real experience and strengths.`;

      const userPrompt = `LIVE CONVERSATION TRANSCRIPT:
${recentConversation}

${isDirectQuestion || shouldTreatAsQuestion ? `CANDIDATE'S QUESTION/STATEMENT:
"${sourceText}"

Provide a strong, well-structured answer to this question or statement. Analyze the conversation context and provide a comprehensive response that addresses the topic with sales leadership perspective. Use the conversation history to understand what the candidate is asking about.` : `INTERVIEWER'S QUESTION:
"${lastInterviewerQuestion}"

CANDIDATE'S RECENT RESPONSE:
"${sourceText}"

Craft a strong, well-structured example answer to the interviewer's question. The answer should be inspiring, confident, and grounded in the candidate's experience.`}

${resume ? `CANDIDATE'S RESUME:
${resume.substring(0, 3000)}${resume.length > 3000 ? '...' : ''}

Use this resume to provide relevant examples, achievements, metrics, and leadership traits. Do NOT mention "based on your resume" - just naturally incorporate the information.` : ''}

${jobDescription ? `JOB DESCRIPTION:
${jobDescription.substring(0, 2000)}${jobDescription.length > 2000 ? '...' : ''}

Use this job description to align your answer with the role requirements. Do NOT mention "based on the job description" - just naturally incorporate relevant aspects.` : ''}

Remember:
- Answer naturally and confidently as a strong candidate would
- Show passion, curiosity, courage, and resilience
- Use STAR structure implicitly for behavioral questions
- Incorporate sales thinking (discovery, pipeline, customer value) for sales questions
- Do NOT repeat the question or mention the transcript/resume/job description explicitly`;

      const result = await openAIService.generateAnswer(
        userPrompt,
        systemPrompt,
        resume || undefined,
        jobDescription || undefined,
        resumeRole || undefined
      );
      
      addInterviewerPrompt(result.answer);
      setRecentUserText('');
      toast.success('AI answer generated');
    } catch (error) {
      console.error('Error generating answer:', error);
      toast.error('Failed to generate answer. Check your OpenAI API key.');
    } finally {
      setIsGeneratingAnswer(false);
    }
  };

  // Auto AI generation disabled: answers only on Space press

  const startTranscription = async () => {
    if (!user) {
      toast.error('Please login to start transcription');
      return;
    }

    // Check if user has credits
    const currentCredits = profile?.credits || 0;
    if (currentCredits < 1) {
      toast.error('You have no credits remaining. Please purchase more credits to continue.');
      return;
    }

    // Check if resume is set
    if (!resume || resume.trim().length === 0) {
      toast.error('Please upload and select a resume in the Resume & JD page before starting the interview');
      return;
    }

    // Prevent multiple simultaneous start calls
    if (isStarting) {
      return;
    }

    setIsStarting(true);
    try {
      // Clear previous transcription history for new session
      setTranscript([]);
      setInterviewerPrompts([]);
      setRecentUserText('');
      setDraftUserText('');

      const session = await apiClient.createSession({
        mode: 'practice',
        status: 'in_progress',
        transcript: [],
      });
      setCurrentSessionId(session._id);

      // Use Deepgram if available, else browser fallback
      const hasDeepgram = !!import.meta.env.VITE_DEEPGRAM_API_KEY;
      if (hasDeepgram) {
        await startDeepgramTranscription();
        setTranscriber('deepgram');
      } else {
        await startBrowserTranscription();
        setTranscriber('browser');
      }

      // Start audio capture (will prompt for microphone and optionally system audio)
      // This is where screen sharing prompt happens - keep loading until this completes
      try {
        await audioCaptureService.startCapture({
          onUserAudio: (audioData) => {
            if (deepgramWSRef.current && deepgramWSRef.current.readyState === WebSocket.OPEN) {
              deepgramService.sendAudioToDeepgram(deepgramWSRef.current, audioData);
            }
          },
          onSpeakerAudio: (audioData) => {
            if (deepgramWSRef.current && deepgramWSRef.current.readyState === WebSocket.OPEN) {
              deepgramService.sendAudioToDeepgram(deepgramWSRef.current, audioData);
            }
          },
          onError: (error) => {
            console.error('Audio capture error:', error);
            toast.error('Failed to capture audio');
          },
          usePCM: true,
          autoGate: true,
        });

        // Get display stream for video display (screen sharing is now started)
        const displayMediaStream = audioCaptureService.getDisplayMediaStream();
        if (displayMediaStream) {
          // Check if stream has video tracks
          const videoTracks = displayMediaStream.getVideoTracks();
          if (videoTracks.length > 0) {
            console.log('Display stream has video tracks:', videoTracks.length);
            setDisplayStream(displayMediaStream);
          } else {
            console.warn('Display stream has no video tracks');
          }
        } else {
          console.warn('No display media stream available');
        }
      } catch (error) {
        console.error('Error starting audio capture:', error);
        toast.warning('Microphone access required. System audio capture is optional.');
        // Still continue even if screen sharing fails
      }

      // Screen sharing is now started - update recording state
      setIsRecording(true);
      setIsPaused(false);
      setSessionStartTime(new Date());
      setSessionDuration(0);
      setCreditsUsed(0);
      lastCreditsDeductionRef.current = 0;
      onRecordingChange?.(true);

      // Add initial interviewer prompt
      if (interviewerPrompts.length === 0) {
        setInterviewerPrompts(['Welcome! I\'m ready to start the interview. Can you please introduce yourself and tell me a bit about your background?']);
      }

      toast.success('Transcription started');
    } catch (error) {
      console.error('Error starting transcription:', error);
      toast.error('Failed to start transcription');
    } finally {
      // Always reset loading state when done (success or error)
      setIsStarting(false);
    }
  };

  const startDeepgramTranscription = async () => {
    try {
      const ws = await deepgramService.createLiveTranscription(
        (text, speaker, isFinal) => {
          const trimmed = text?.trim();
          if (!trimmed) return;
          const speakerType = speaker === 0 ? 'user' : 'interviewer';

          // Always track recent user text for Space-triggered AI
          if (speakerType === 'user') {
            setRecentUserText((prev) => {
              const updated = prev ? `${prev} ${trimmed}` : trimmed;
              return updated.slice(-500);
            });
          }

          if (!isFinal) {
            // Show interim user text live for faster perceived responsiveness
            if (speakerType === 'user') {
              setDraftUserText(trimmed);
            }
            return;
          }

          if (speakerType === 'user') {
            // Always append a new user line on finals for speed
            const newLine: TranscriptLine = {
              id: Date.now().toString(),
              speaker: 'user',
              text: trimmed,
              timestamp: new Date(),
            };
            setTranscript((prev) => [...prev, newLine]);
            scheduleSessionFlush();
            setDraftUserText('');

            // Auto AI response removed; Space press triggers answers

            // Schedule a quick break if more text arrives soon
            if (userLineBreakTimerRef.current) {
              try { window.clearTimeout(userLineBreakTimerRef.current); } catch {}
            }
            userLineBreakTimerRef.current = window.setTimeout(() => {
              userLineBreakTimerRef.current = null;
            }, USER_LINE_SILENCE_MS);
          } else {
            // Interviewer lines are always appended as a new entry
            const newLine: TranscriptLine = {
              id: Date.now().toString(),
              speaker: 'interviewer',
              text: trimmed,
              timestamp: new Date(),
            };
            setTranscript((prev) => [...prev, newLine]);
            scheduleSessionFlush();
            // Clear any pending user break timer
            if (userLineBreakTimerRef.current) {
              try { window.clearTimeout(userLineBreakTimerRef.current); } catch {}
              userLineBreakTimerRef.current = null;
            }
          }
        },
        (error) => {
          console.error('Deepgram error:', error);
          toast.error('Transcription error occurred');
        }
      );

      deepgramWSRef.current = ws;
    } catch (error) {
      console.error('Error starting Deepgram:', error);
      throw error;
    }
  };

  const startBrowserTranscription = async () => {
    // Fallback to browser speech recognition
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      throw new Error('Speech recognition not supported');
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const seg = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += seg;
        } else {
          interimTranscript += seg;
        }
      }

      if (interimTranscript && !finalTranscript) {
        setDraftUserText(interimTranscript.trim());
      }

      if (finalTranscript) {
        const newLine: TranscriptLine = {
          id: Date.now().toString(),
          speaker: 'user',
          text: finalTranscript.trim(),
          timestamp: new Date(),
        };
        setTranscript((prev) => [...prev, newLine]);
        scheduleSessionFlush();
        setDraftUserText('');
        setRecentUserText((prev) => {
          const updated = prev ? `${prev} ${finalTranscript.trim()}` : finalTranscript.trim();
          return updated.slice(-500);
        });
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      toast.error('Speech recognition error');
    };

    recognition.start();
    (window as any).__recognition = recognition;
  };


  const pauseTranscription = async () => {
    // Stop credit deduction timer when paused
    if (creditsDeductionTimerRef.current) {
      clearInterval(creditsDeductionTimerRef.current);
      creditsDeductionTimerRef.current = null;
    }

    if (deepgramWSRef.current) {
      deepgramService.closeConnection(deepgramWSRef.current);
      deepgramWSRef.current = null;
    }
    if ((window as any).__recognition) {
      (window as any).__recognition.stop();
    }
    await audioCaptureService.stopCapture();
    setDisplayStream(null);
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsPaused(true);
    // Don't notify parent - still recording, just paused
    toast.info('Transcription paused');
  };

  const resumeTranscription = async () => {
    if (!currentSessionId) {
      startTranscription();
      return;
    }
    // Adjust session start time to account for paused duration
    // When paused, the timer stops, so we need to adjust the start time
    // to make the duration continue from where it was
    if (sessionStartTime && sessionDuration > 0) {
      const now = new Date();
      const expectedElapsed = sessionDuration;
      const actualElapsed = Math.floor((now.getTime() - sessionStartTime.getTime()) / 1000);
      const pausedTime = actualElapsed - expectedElapsed;
      if (pausedTime > 0) {
        // Adjust start time forward by the paused duration
        const newStartTime = new Date(sessionStartTime.getTime() + pausedTime * 1000);
        setSessionStartTime(newStartTime);
      }
    }

    // Check if user still has credits before resuming
    const currentCredits = profile?.credits || 0;
    if (currentCredits < 1) {
      toast.error('You have no credits remaining. Session cannot be resumed.');
      await stopTranscription();
      return;
    }

    setIsPaused(false);
    // Resume by restarting transcription
    startTranscription();
  };

  const stopTranscription = async () => {
    // Prevent multiple simultaneous stop calls
    if (isStoppingRef.current || !isRecording) {
      return;
    }
    isStoppingRef.current = true;

    try {
    // Clean up credit deduction timer
    if (creditsDeductionTimerRef.current) {
      clearInterval(creditsDeductionTimerRef.current);
      creditsDeductionTimerRef.current = null;
    }

      // Final credit deduction for remaining time (fire and forget)
    if (isRecording && profile && sessionDuration > 0) {
      const finalMinutes = Math.ceil(sessionDuration / 60);
      const creditsToDeduct = finalMinutes - creditsUsed;
      if (creditsToDeduct > 0) {
        const currentCredits = profile.credits || 0;
        const newCredits = Math.max(0, currentCredits - creditsToDeduct);
          // Update asynchronously - don't block stop operation
          Promise.all([
            apiClient.updateProfile({ credits: newCredits }),
            updateProfile({ credits: newCredits } as any)
          ]).catch((error) => {
          console.error('Error updating final credits:', error);
          });
      }
    }

      // Stop all transcription services
    if (deepgramWSRef.current) {
      deepgramService.closeConnection(deepgramWSRef.current);
      deepgramWSRef.current = null;
    }
    if ((window as any).__recognition) {
        try {
      (window as any).__recognition.stop();
        } catch (e) {}
      delete (window as any).__recognition;
    }
      
      // Stop audio capture
      try {
    await audioCaptureService.stopCapture();
      } catch (error) {
        console.error('Error stopping audio capture:', error);
      }
      
    setDisplayStream(null);
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

      // Update state
    setIsRecording(false);
    setIsPaused(false);
    setSessionStartTime(null);
    setSessionDuration(0);
    setCreditsUsed(0);
      
      // Clean up timers
    if (sessionTimerRef.current) {
      clearInterval(sessionTimerRef.current);
      sessionTimerRef.current = null;
    }
      
    onRecordingChange?.(false);
    setRecentUserText('');
    setDraftUserText('');
    cancelSessionFlush();
      
    if (userLineBreakTimerRef.current) {
      try { window.clearTimeout(userLineBreakTimerRef.current); } catch {}
      userLineBreakTimerRef.current = null;
    }

      // Save session (fire and forget - don't block UI)
    if (currentSessionId) {
        apiClient.updateSession(currentSessionId, {
          status: 'completed',
          completedAt: new Date().toISOString(),
          transcript: transcript.map((t) => ({
            role: t.speaker,
            content: t.text,
            timestamp: t.timestamp,
          })),
        }).then(() => {
        toast.success('Transcription saved');
        }).catch((error) => {
        console.error('Error saving session:', error);
        });
    }

    setCurrentSessionId(null);
    } finally {
      // Always reset stopping flag, even if there was an error
      isStoppingRef.current = false;
    }
  };

  const updateSessionTranscript = async (line: TranscriptLine) => {
    if (!currentSessionId) return;

    // Optimize: Use current transcript state instead of fetching session first
    // Fire and forget - don't block UI
    apiClient.updateSession(currentSessionId, {
      transcript: [
        ...transcript.map((t) => ({
          role: t.speaker,
          content: t.text,
          timestamp: t.timestamp,
        })),
        {
          role: line.speaker,
          content: line.text,
          timestamp: line.timestamp,
        },
      ],
    }).catch((error) => {
      console.error('Error updating transcript:', error);
    });
  };

  const addInterviewerPrompt = (prompt: string) => {
    setInterviewerPrompts((prev) => [...prev, prompt]);
    // Also add as transcript line
    const newLine: TranscriptLine = {
      id: Date.now().toString(),
      speaker: 'interviewer',
      text: prompt,
      timestamp: new Date(),
    };
    setTranscript((prev) => [...prev, newLine]);
    scheduleSessionFlush();
  };

  const copyTranscript = () => {
    const text = transcript.map((t) => `${t.speaker}: ${t.text}`).join('\n');
    navigator.clipboard.writeText(text);
    toast.success('Transcript copied to clipboard');
  };

  const downloadTranscript = (format: 'txt' | 'pdf') => {
    const text = transcript.map((t) => `${t.speaker}: ${t.text}`).join('\n');
    
    if (format === 'txt') {
      const blob = new Blob([text], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `transcript-${new Date().toISOString()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Transcript downloaded');
    } else {
      toast.info('PDF export coming soon');
    }
  };

  const saveToArchive = async () => {
    if (!currentSessionId) {
      toast.error('No active session to save');
      return;
    }

    try {
      await apiClient.updateSession(currentSessionId, {
        status: 'completed',
        completedAt: new Date().toISOString(),
      });
      toast.success('Saved to archive');
    } catch (error) {
      console.error('Error saving to archive:', error);
      toast.error('Failed to save to archive');
    }
  };

  return (
    <div className={`${isRecording ? 'h-screen w-screen fixed inset-0 z-50' : 'h-full'} flex flex-col bg-slate-900 text-white`}>
      {/* Enhanced Top Bar */}
      <div className="h-14 bg-gradient-to-r from-slate-800/98 via-slate-800/95 to-slate-800/98 backdrop-blur-md border-b border-slate-700/60 flex items-center justify-between px-5 shadow-lg">
        <div className="flex items-center gap-4">
          {/* Mode Toggle */}
          <div className="flex items-center gap-1 bg-slate-700/60 rounded-lg p-1 border border-slate-600/50">
            <button
              onClick={() => setMode('manual')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                mode === 'manual' 
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-600/50'
              }`}
            >
              MANUAL
            </button>
            <button
              onClick={() => setMode('auto')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                mode === 'auto' 
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-600/50'
              }`}
            >
              AUTO
            </button>
          </div>

          {/* Session Info */}
          <div className="flex items-center gap-3 px-3 py-1.5 bg-slate-700/40 rounded-lg border border-slate-600/50">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Credits:</span>
              <span className="text-sm font-semibold text-blue-400">{profile?.credits || 0}</span>
            </div>
            <div className="w-px h-4 bg-slate-600"></div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Time:</span>
              <span className="text-sm font-semibold text-blue-400">{formatSessionTime(sessionDuration)}</span>
            </div>
          </div>

          {/* Status Indicator */}
          {isRecording && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-700/40 rounded-lg border border-slate-600/50">
              <div className={`w-2 h-2 rounded-full ${isPaused ? 'bg-yellow-500 shadow-lg shadow-yellow-500/50' : 'bg-green-500 animate-pulse shadow-lg shadow-green-500/50'}`}></div>
              <span className="text-xs font-medium text-slate-300">
                {isPaused ? 'Paused' : 'Recording'}
              </span>
            </div>
          )}
        </div>

        {/* Control Buttons */}
        <div className="flex items-center gap-2">
          {!isRecording ? (
            <button
              onClick={startTranscription}
              disabled={isStarting}
              className="px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-1.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isStarting ? (
                <>
                  <Loader className="w-3.5 h-3.5 animate-spin" />
                  Starting...
                </>
              ) : (
                <>
              <Play className="w-3.5 h-3.5" />
              Start
                </>
              )}
            </button>
          ) : (
            <>
              {isPaused ? (
                <button
                  onClick={resumeTranscription}
                  className="px-3 py-1.5 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors flex items-center gap-1.5 text-sm"
                >
                  <Play className="w-3.5 h-3.5" />
                  Resume
                </button>
              ) : (
                <button
                  onClick={pauseTranscription}
                  className="px-3 py-1.5 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors flex items-center gap-1.5 text-sm"
                >
                  <Pause className="w-3.5 h-3.5" />
                  Pause
                </button>
              )}
              <button
                onClick={stopTranscription}
                className="px-3 py-1.5 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors flex items-center gap-1.5 text-sm"
              >
                <Square className="w-3.5 h-3.5" />
                Stop
              </button>
            </>
          )}
        </div>
      </div>

      {/* Env warnings */}
      {(!hasDeepgram || !hasOpenAI) && (
        <div className="px-4 py-3 bg-yellow-50 border-b border-yellow-200 text-yellow-800">
          {!hasDeepgram && (
            <div>
              Deepgram is not configured. Using browser speech recognition (mic only). Add `VITE_DEEPGRAM_API_KEY` to `.env` and restart the dev server.
            </div>
          )}
          {!hasOpenAI && (
            <div>
              OpenAI is not configured. AI answers and text-to-speech are disabled. Add `VITE_OPENAI_API_KEY` to `.env` and restart the dev server.
            </div>
          )}
        </div>
      )}

      {/* Resume Required Warning */}
      {(!resume || resume.trim().length === 0) && (
        <div className="px-6 py-4 bg-gradient-to-r from-orange-500/20 to-red-500/20 border-b border-orange-500/30 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center">
              <HelpCircle className="w-5 h-5 text-orange-400" />
            </div>
            <div className="flex-1">
              <p className="text-orange-200 font-medium text-sm">
                Resume Required
              </p>
              <p className="text-orange-300/80 text-xs mt-0.5">
                Please set your resume in the <span className="font-semibold">Resume & JD</span> page before starting the interview. Job description is optional.
              </p>
            </div>
            {onNavigateToResume && (
              <button
                onClick={onNavigateToResume}
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap"
              >
                Go to Resume & JD
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Layout: Left (Screen + AI Suggestions) | Right (Transcript) */}
      <div className="flex-1 flex overflow-hidden bg-slate-900">
        {/* Left Side - Screen Share (Top) + AI Suggestions (Bottom) */}
        <div className="flex-1 flex flex-col overflow-hidden border-r border-slate-700/50">
          {/* Screen Share - Resizable */}
          <div 
            className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center relative overflow-hidden border-b border-slate-700/60 shadow-inner"
            style={{ height: `${screenShareHeight}px`, minHeight: '200px', maxHeight: '80vh' }}
          >
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full ${displayStream ? 'object-contain' : 'hidden'}`}
              style={{ backgroundColor: '#020617' }}
            />
            {!displayStream && (
              <div className="text-center absolute inset-0 flex flex-col items-center justify-center p-6">
                <div className="w-20 h-20 bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-2xl border border-slate-700/60">
                  <Play className="w-10 h-10 text-slate-400" />
                </div>
                <p className="text-slate-300 text-sm font-medium mb-1">
                  {isRecording ? 'Screen share will appear here' : 'Start transcription to share screen'}
                </p>
                {!isRecording && (
                  <p className="text-slate-400 text-xs">
                    Click "Start" to begin
                  </p>
                )}
              </div>
            )}
            
            {/* Resize Handle - Bottom of Screen Share */}
            <div
              className="absolute bottom-0 left-0 right-0 h-2 cursor-ns-resize hover:bg-blue-500/30 transition-colors group z-10 flex items-center justify-center"
              onMouseDown={(e) => {
                setIsResizingScreenShare(true);
                resizeStartYRef.current = e.clientY;
                resizeStartHeightRef.current = screenShareHeight;
                e.preventDefault();
              }}
            >
              <div className="w-12 h-1 bg-slate-600/50 group-hover:bg-blue-500/50 rounded-full transition-colors"></div>
            </div>
          </div>

          {/* AI Suggestions Section - Left Bottom */}
          <div 
            className="overflow-y-auto bg-gradient-to-b from-slate-800/98 to-slate-900/95 backdrop-blur-sm flex flex-col"
            style={{ height: `calc(100% - ${screenShareHeight}px)` }}
          >
            <div className="p-5 border-b border-slate-700/60 sticky top-0 bg-gradient-to-b from-slate-800/98 to-slate-800/95 backdrop-blur-md z-10 shadow-sm">
                            <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center border border-blue-500/30">
                  <Zap className="w-4 h-4 text-blue-400" />
                            </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-100">AI Suggestions</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Press Space after speaking to get AI-generated answer</p>
            </div>
          </div>
        </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {isGeneratingAnswer && (
                <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-blue-500/10 border border-blue-500/30 rounded-xl shadow-lg backdrop-blur-sm">
                  <Loader className="w-5 h-5 animate-spin text-blue-400" />
                  <div>
                    <span className="text-sm font-medium text-slate-200">Generating answer...</span>
                    <p className="text-xs text-slate-400 mt-0.5">Analyzing conversation and crafting response</p>
                  </div>
              </div>
            )}

            <div className="space-y-3">
              {interviewerPrompts.length === 0 ? (
                  <div className="p-6 bg-slate-800/40 rounded-xl border border-slate-700/60 text-center backdrop-blur-sm shadow-inner">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gradient-to-br from-blue-500/10 to-purple-500/10 flex items-center justify-center border border-blue-500/20">
                      <Star className="w-6 h-6 text-blue-400/60" />
                    </div>
                    <p className="text-slate-300 text-sm font-medium mb-2">No answer generated yet</p>
                    <p className="text-slate-400 text-xs leading-relaxed">
                      Press <kbd className="px-2 py-1 bg-slate-700/60 border border-slate-600/50 rounded text-xs font-mono text-slate-300">Space</kbd> after speaking to get an AI-generated answer
                  </p>
                </div>
              ) : (
                  <div className="p-5 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-indigo-500/10 rounded-xl border border-blue-500/30 shadow-xl animate-fadeIn backdrop-blur-sm hover:border-blue-500/40 transition-colors">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center border border-blue-500/30 flex-shrink-0">
                        <Star className="w-4 h-4 text-blue-400" />
                      </div>
                      <div className="flex-1">
                        <p className="text-slate-100 text-sm leading-relaxed whitespace-pre-wrap font-normal">
                    {interviewerPrompts[interviewerPrompts.length - 1]}
                  </p>
                      </div>
                    </div>
                </div>
              )}
            </div>

            {/* Add Prompt Button (Manual Mode) */}
            {mode === 'manual' && (
              <div className="p-3 bg-slate-700/50 rounded-lg border border-slate-700/50">
                <textarea
                  placeholder="Add interviewer prompt..."
                  className="w-full px-2.5 py-2 bg-slate-800 border border-slate-600 rounded-md text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
                  rows={3}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.ctrlKey) {
                      const text = e.currentTarget.value.trim();
                      if (text) {
                        addInterviewerPrompt(text);
                        e.currentTarget.value = '';
                      }
                    }
                  }}
                />
                <button
                  onClick={() => {
                    const textarea = document.querySelector('textarea');
                    if (textarea && (textarea as HTMLTextAreaElement).value.trim()) {
                      addInterviewerPrompt((textarea as HTMLTextAreaElement).value.trim());
                      (textarea as HTMLTextAreaElement).value = '';
                    }
                  }}
                  className="mt-2 w-full px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-xs"
                >
                  Add Prompt (Ctrl+Enter)
                </button>
              </div>
            )}

             {/* Space Key Hint */}
             {isRecording && !isPaused && (
                <div className="p-4 bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-xl backdrop-blur-sm shadow-md">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0 border border-blue-500/30">
                      <span className="text-blue-400 text-xs">💡</span>
                    </div>
                    <p className="text-xs text-blue-200 leading-relaxed">
                      Press <kbd className="px-2 py-1 bg-blue-500/20 border border-blue-500/40 rounded text-xs font-mono text-blue-300 font-semibold">Space</kbd> after speaking to get an AI-generated answer
                 </p>
                  </div>
               </div>
             )}
          </div>
        </div>
      </div>

        {/* Right Side - Resizable Transcript */}
        <div 
          className="border-l border-slate-700/60 bg-gradient-to-b from-slate-900/95 to-slate-950/95 backdrop-blur-sm overflow-y-auto relative"
          style={{ width: `${transcriptWidth}px`, minWidth: '300px', maxWidth: '60vw' }}
        >
          {/* Resize Handle - Left edge of Transcript */}
          <div
            className="absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-blue-500/30 transition-colors group z-10 flex items-center justify-center"
            onMouseDown={(e) => {
              setIsResizingTranscript(true);
              resizeStartXRef.current = e.clientX;
              resizeStartWidthRef.current = transcriptWidth;
              e.preventDefault();
            }}
          >
            <div className="h-12 w-1 bg-slate-600/50 group-hover:bg-blue-500/50 rounded-full transition-colors"></div>
          </div>
          <div className="sticky top-0 bg-gradient-to-b from-slate-900/98 to-slate-900/95 backdrop-blur-md z-10 border-b border-slate-700/60 p-4 shadow-sm">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-700/50 to-slate-800/50 flex items-center justify-center border border-slate-600/50">
                <List className="w-4 h-4 text-slate-400" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-100">Live Transcript</h3>
                <p className="text-xs text-slate-400 mt-0.5">{transcript.length} {transcript.length === 1 ? 'message' : 'messages'}</p>
              </div>
            </div>
          </div>
          <div className="p-4 space-y-3" style={{ paddingLeft: '16px' }}>
            {transcript.length === 0 ? (
              <div className="h-full flex items-center justify-center min-h-[300px]">
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-slate-700/30 to-slate-800/30 flex items-center justify-center border border-slate-600/50">
                    <Mic className="w-8 h-8 text-slate-500" />
                  </div>
                  <p className="text-slate-300 text-sm font-medium mb-1">No transcription yet</p>
                  <p className="text-slate-400 text-xs">
                    Click "Start" to begin live transcription
                  </p>
                </div>
              </div>
            ) : (
              <>
                {transcript
                  .filter((line) => line.speaker === 'user')
                  .map((line) => (
                    <div
                      key={line.id}
                      className="p-4 rounded-xl animate-fadeIn backdrop-blur-sm bg-slate-800/50 border border-slate-700/60 hover:border-slate-600/60 hover:bg-slate-800/60 transition-all shadow-sm"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-md bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/30">
                          <span className="text-blue-300 text-xs font-bold">U</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-semibold text-slate-100 text-sm">You</span>
                            <span className="text-xs text-slate-400 font-mono">
                              {line.timestamp.toLocaleTimeString()}
                            </span>
                          </div>
                          <p className="text-slate-200 text-sm leading-relaxed">{line.text}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                {draftUserText && (
                  <div className="p-4 rounded-xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 backdrop-blur-sm shadow-md">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-green-500 to-emerald-500 shadow-lg">
                        <span className="text-white text-xs font-bold">U</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-semibold text-slate-100 text-sm">You</span>
                          <span className="text-xs text-green-400 animate-pulse font-medium">speaking…</span>
                        </div>
                        <p className="text-slate-200 text-sm leading-relaxed">{draftUserText}</p>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={transcriptEndRef} />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Actions Bar - Enhanced */}
      {transcript.length > 0 && (
        <div className="h-12 bg-gradient-to-r from-slate-800/95 to-slate-900/95 border-t border-slate-700/60 backdrop-blur-sm flex items-center justify-between px-4 shadow-lg">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-xs text-slate-300 font-medium">
              {transcript.length} {transcript.length === 1 ? 'message' : 'messages'} transcribed
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={copyTranscript}
              className="px-3 py-1.5 bg-slate-700/60 hover:bg-slate-700 text-slate-200 rounded-lg transition-all flex items-center gap-1.5 text-xs font-medium hover:shadow-md border border-slate-600/50"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy
            </button>
            <div className="relative group">
              <button className="px-3 py-1.5 bg-slate-700/60 hover:bg-slate-700 text-slate-200 rounded-lg transition-all flex items-center gap-1.5 text-xs font-medium hover:shadow-md border border-slate-600/50">
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
              <div className="absolute right-0 bottom-full mb-2 w-40 bg-slate-800 rounded-lg shadow-xl py-1.5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all border border-slate-700/60 backdrop-blur-sm">
                <button
                  onClick={() => downloadTranscript('txt')}
                  className="w-full text-left px-4 py-2 text-xs text-slate-200 hover:bg-slate-700/50 transition-colors rounded-t-lg"
                >
                  Download as TXT
                </button>
                <button
                  onClick={() => downloadTranscript('pdf')}
                  className="w-full text-left px-4 py-2 text-xs text-slate-200 hover:bg-slate-700/50 transition-colors rounded-b-lg"
                >
                  Download as PDF
                </button>
              </div>
            </div>
            <button
              onClick={saveToArchive}
              className="px-3 py-1.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-all flex items-center gap-1.5 text-xs font-medium hover:shadow-lg border border-blue-500/30"
            >
              <Save className="w-3.5 h-3.5" />
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
