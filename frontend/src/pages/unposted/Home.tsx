import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Mic,
  Pause,
  Play,
  Square,
  RefreshCw,
  Delete,
  Trash,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import {
  onProcessRecording,
  onProcessTranscript,
  type ProcessRecordingType,
} from "@/api/apiServices";
import AudioUpload from "@/components/AudioUpload";
import { DateTimePicker } from "@/components/DateTimePicker";
import { saveJournalEntry } from "@/services/journalServices";
import { toast } from "sonner";
import { resetJournalDB } from "@/services/dbSerices";
import { runSeed } from "@/test/populate";
import { updateUserAchievements } from "@/utils/achievementTracker";
import type { Achievement } from "@/db/dexieDB";
import { getUserAchievements } from "@/services/userServices";
import { AchievementModal } from "@/components/AchievementModal";
import GuidedPromptAccordin from "@/components/GuidedPromptAccordin";

const languages = ["English", "Tamil", "Telugu", "Hindi"];
const topics = [
  "Work & Career",
  "Relationships",
  "Self-Care",
  "Gratitude",
  "Challenges",
  "General",
];



const mapLanguage = (language: string) => {
  switch (language) {
    case "English":
      return "en";
    case "Tamil":
      return "ta";
    case "Telugu":
      return "te";
    case "Hindi":
      return "hi";
    case "Malayalam":
      return "ml";
    default:
      return "en";
  }
};

export default function Home() {
  const navigate = useNavigate();
  const [language, setLanguage] = useState("English");
  const [topic, setTopic] = useState("General");
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [time, setTime] = useState(0);
  const MAX_RECORDING_TIME = 90; // 90 seconds limit
  const [showTranscript, setShowTranscript] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const path = location.pathname;

  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const animationRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const [showAchievementModal, setShowAchievementModal] = useState(false);
  const [currentAchievement, setCurrentAchievement] =
    useState<Achievement | null>(null);
  const [achievementQueue, setAchievementQueue] = useState<Achievement[]>([]);


  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isRecording && !isPaused) {
      interval = setInterval(() => {
        setTime((prev) => {
          if (prev + 1 >= MAX_RECORDING_TIME) {
            handleStop();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording, isPaused]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const handleStart = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const audioUrl = URL.createObjectURL(audioBlob);
        setAudioBlob(audioBlob);
        setAudioUrl(audioUrl);
        setAudioLevel(0);

        stream.getTracks().forEach(track => track.stop());

        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
        if (audioContextRef.current) {
          audioContextRef.current.close();
        }
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setIsPaused(false);
    } catch (error) {
      console.error("Error accessing microphone:", error);
      alert("Could not access microphone. Please grant permission.");
    }
  };

  const handlePause = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      setAudioLevel(0);
    }
  };

  const handleResume = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "paused") {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
    }
  };

  const handleStop = async () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      setShowTranscript(true);

      if (!audioBlob) return;
      const formData = new FormData();
      formData.append("file", audioBlob, "recording.webm");
      formData.append("language", mapLanguage(language));
      formData.append("topic", topic);
      formData.append("testmode", "false");
      const res = await onProcessRecording(formData);
      if (res?.status) {
        setShowTranscript(true);
        setTranscript(res?.data?.transcript);
        const result = await updateUserAchievements(1);

        // await saveJournalEntry({
        //   audio_blob: file,
        //   transcript: res.data.transcript,
        //   key_points: res.data.key_points ?? [],
        //   emotional_map: res.data.emotional_map ?? { valence: 0, arousal: 0 },
        //   labels: res.data.labels ?? [],
        //   people: res.data.people ?? [],
        //   mood: res.data.mood ?? "",
        //   tomorrow_topic: res.data.tomorrow_topic ?? "",
        //   created_at:
        //     path === "/test" && selectedDate
        //       ? selectedDate.toISOString()
        //       : new Date().toISOString(),
        //   conversation_starter: topic,
        //   user_id: 1,
        // });
      }
    };
  }
  const handleProceed = () => {
    navigate("/processing");
  };

  const handleSpeakAgain = () => {
    setShowTranscript(false);
    setTranscript("");
    setTime(0);
    setAudioLevel(0);
    setIsRecording(false);
    setIsPaused(false);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
      setAudioBlob(null);
    }
  };

  const onProceedTranscript = async () => {
    const formData = new FormData();
    formData.append("text_input", transcript.trim());
    formData.append("language", language);
    formData.append("topic", topic);
    formData.append("testmode", "false");

    const res = await onProcessTranscript(formData);
    if (res?.status) {
      await saveJournalEntry({
        audio_blob: audioBlob,
        transcript: res.data.transcript,
        key_points: res.data.key_points ?? [],
        emotional_map: res.data.emotional_map ?? { valence: 0, arousal: 0 },
        labels: res.data.labels ?? [],
        people: res.data.people ?? [],
        mood: res.data.mood ?? "",
        tomorrow_topic: res.data.tomorrow_topic ?? "",
        created_at:
          path === "/test" && selectedDate
            ? selectedDate.toISOString()
            : new Date().toISOString(),
        conversation_starter: topic,
        user_id: 1,
        podcast_ideas: res?.data?.podcast_ideas,
        reflection: res?.data?.reflection,
        events: res?.data?.events,
        suggested_topic: res?.data?.suggested_topic,
      });
      const result = await updateUserAchievements(1);

      navigate('/processing')
    }
  }



  const showNextAchievement = (queue: Achievement[]) => {
    if (queue.length === 0) return;

    const [nextAchievement, ...remaining] = queue;
    setCurrentAchievement(nextAchievement);
    setShowAchievementModal(true);
    setAchievementQueue(remaining);
  };

  const handleCloseModal = () => {
    setShowAchievementModal(false);
    setTimeout(() => {
      if (achievementQueue.length > 0) {
        showNextAchievement(achievementQueue);
      }
    }, 500);
  };

  const onProcess = async () => {
    if (file == null) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("language", mapLanguage(language));
    formData.append("topic", topic);
    formData.append("testmode", "true");
    const res = await onProcessRecording(formData);
    if (res?.status) {
      setShowTranscript(true);
      setTranscript(res?.data?.transcript);

      await saveJournalEntry({
        audio_blob: audioBlob,
        transcript: res.data.transcript,
        key_points: res.data.key_points ?? [],
        emotional_map: res.data.emotional_map ?? { valence: 0, arousal: 0 },
        labels: res.data.labels ?? [],
        people: res.data.people ?? [],
        mood: res.data.mood ?? "",
        tomorrow_topic: res.data.tomorrow_topic ?? "",
        created_at:
          path === "/test" && selectedDate
            ? selectedDate.toISOString()
            : new Date().toISOString(),
        conversation_starter: topic,
        user_id: 1,
        podcast_ideas: res?.data?.podcast_ideas,
        reflection: res?.data?.reflection,
        events: res?.data?.events,
        suggested_topic: res?.data?.suggested_topic,
      });

      const achievements = await getUserAchievements(1);
      const result = await updateUserAchievements(1);
      if (!result) return;

      if (result.newAchievements.length > 0) {
        const achievementDetails = result.newAchievements
          .map((unlocked: any) =>
            achievements.find((a: any) => a.id === unlocked.id)
          )
          .filter(Boolean) as Achievement[];

        setAchievementQueue(achievementDetails);
        showNextAchievement(achievementDetails);
      }
    } else {
      toast.error(res?.message);
    }
  };

  // Calculate fill percentage for recording progress
  const getRecordingFillPercentage = () => {
    return (time / MAX_RECORDING_TIME) * 100;
  };

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <div className=" mb-8 animate-fade-in">
          {path == "/test" && (
            <div className="flex w-full justify-end space-x-3">
              <Button
                onClick={async () => await resetJournalDB()}
                className="bg-red-500 hover:bg-red-700"
              >
                <Trash /> Drop DB
              </Button>
              <Button
                className="bg-blue-500 text-white hover:bg-blue-700"
                onClick={() => runSeed()}
                variant="outline"
              >
                Seed Test Data
              </Button>
            </div>
          )}
        </div>

        <div className=" ">
          {/* Main Recording Section */}
          <div className="lg:col-span-2 space-y-6">
            <div className="">
              <div className="space-y-8">
                {/* Language and Topic Selection */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="w-full">
                    <label className="text-sm font-medium mb-2 block">
                      Language
                    </label>
                    <Select value={language} onValueChange={setLanguage}>
                      <SelectTrigger className="w-full rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {languages.map((lang) => (
                          <SelectItem key={lang} value={lang}>
                            {lang}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Topic
                    </label>
                    <Select value={topic} onValueChange={setTopic}>
                      <SelectTrigger className="w-full rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {topics.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <GuidedPromptAccordin />
                </div>

                {/* Timer and Mic Button */}
                {path == "/test" ? (
                  <div>
                    <div className="p-4 space-y-3">
                      <h2 className="text-sm font-semibold">
                        Select Date & Time
                      </h2>
                      <DateTimePicker
                        value={selectedDate}
                        onChange={(d) => setSelectedDate(d)}
                      />
                    </div>
                    <AudioUpload onFileSelect={setFile} />
                    <div className="w-full mt-4 flex">
                      <Button
                        onClick={onProcess}
                        size="lg"
                        className="flex-1 rounded-full bg-gradient-to-r from-primary to-secondary"
                      >
                        Proceed
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-2">
                    {/* Progress Bar Visualization */}
                    <div className="w-full h-8 bg-slate-600/50 rounded-2xl mb-8 flex items-center overflow-hidden relative">
                      {/* Fill gradient - shows recording progress */}
                      <div
                        className="h-full bg-gradient-to-r from-pink-500 to-pink-600 transition-all duration-300 ease-linear"
                        style={{ width: `${getRecordingFillPercentage()}%` }}
                      />
                    </div>

                    {/* Timer Display */}
                    <div className="flex justify-between w-full max-w-md mb-8 px-4">
                      <div className="text-2xl font-mono text-slate-400">
                        {formatTime(time)}
                      </div>
                      <div className="text-2xl font-mono text-slate-400">
                        {formatTime(MAX_RECORDING_TIME)}
                      </div>
                    </div>

                    {/* Control Buttons */}
                    <div className="flex items-center justify-center gap-8 mb-8">
                      {/* Restart Button - Only visible when paused or has audio */}
                      {(isPaused || audioBlob) && (
                        <div className="flex flex-col items-center gap-2">
                          <button
                            onClick={handleSpeakAgain}
                            className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center transition-all duration-300 hover:scale-105"
                          >
                            <RefreshCw className="w-8 h-8 text-white" />
                          </button>
                          <span className="text-sm text-slate-400">Restart</span>
                        </div>
                      )}

                      {/* Main Mic Button */}
                      <div className="flex flex-col items-center gap-2">
                        <button
                          onClick={
                            isRecording
                              ? isPaused
                                ? handleResume
                                : handlePause
                              : handleStart
                          }
                          className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-105 ${isRecording && !isPaused
                            ? 'bg-gradient-to-br from-pink-500 to-pink-600 shadow-lg shadow-pink-500/50'
                            : 'bg-gradient-to-br from-pink-500 to-pink-600'
                            }`}
                        >
                          {isPaused ? (
                            <Play className="w-14 h-14 text-white fill-white" />
                          ) : (
                            <Mic className="w-14 h-14 text-white" />
                          )}
                        </button>
                        {isRecording && !isPaused && (
                          <span className="text-sm text-pink-500 animate-pulse">
                            Recording...
                          </span>
                        )}
                        {isPaused && (
                          <span className="text-sm text-yellow-500">
                            Paused
                          </span>
                        )}
                        {showTranscript &&
                          <span className="text-sm text-yellow-500 ">
                            Done
                          </span>
                        }
                      </div>

                      {/* Proceed Button - Only visible when paused or has audio */}
                      {(isPaused || audioBlob) && (
                        <div className="flex flex-col items-center gap-2">
                          <button
                            onClick={handleStop}
                            className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center transition-all duration-300 hover:scale-105"
                          >
                            <Play className="w-8 h-8 text-white" />
                          </button>
                          <span className="text-sm text-slate-400">Proceed</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {showTranscript && (
              <Card className="p-6 shadow-[var(--shadow-card)] animate-fade-in">
                <h2 className="text-2xl font-bold mb-4">
                  Today's Reflection
                </h2>
                <Textarea
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  className="min-h-[200px] rounded-xl"
                />
                <div className="flex gap-4 mt-4">
                  <Button
                    onClick={onProceedTranscript}
                    size="lg"
                    className="flex-1 rounded-full bg-gradient-to-r from-primary to-secondary"
                  >
                    Proceed
                  </Button>
                  <Button
                    onClick={handleSpeakAgain}
                    variant="outline"
                    size="lg"
                    className="rounded-full"
                  >
                    Speak Again
                  </Button>
                </div>
              </Card>
            )}
            <div className="text-center text-sm text-muted-foreground">
              🔒 End-to-end encrypted • Never stored in the
              cloud
            </div>
          </div>


        </div>
      </div>
    </div>
  );
}