// src/components/SocialSkillsTracker/index.tsx
import React, { useState, useRef, useCallback } from 'react';
import {
  Calendar, Users, Briefcase, Mic, Heart, Trophy, Star, Plus, Check,
  TrendingUp, Target, Zap, Award, BookOpen, Play, Square, Trash2, Save
} from 'lucide-react';

// Types (optional, for TypeScript projects)
// interface Category { icon: React.ComponentType; color: string; lightColor: string; textColor: string; name: string }
// interface Streak { current: number; best: number }
// interface Challenge { id: number; title: string; category: string; difficulty: string; points: number }
// interface Note { id: number; type: 'text' | 'voice'; title: string; content?: string; audioBlob?: Blob; category: string; date: string }
// interface Goal { id: number; content: string; category: string; completed: boolean }

// Custom hook for audio recording
const useAudioRecorder = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const audioChunks: Blob[] = [];

      recorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(audioChunks, { type: 'audio/wav' });
        setAudioBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch (error) {
      alert('Unable to access microphone');
      console.error('Recording error:', error);
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, []);

  return { isRecording, audioBlob, startRecording, stopRecording, setAudioBlob };
};

// Reusable components
const NavBar = ({ activeTab, setActiveTab }: { activeTab: string; setActiveTab: (tab: string) => void }) => (
  <nav className="bg-white shadow-sm border-b sticky top-0 z-10">
    <div className="max-w-4xl mx-auto px-4">
      <div className="flex justify-between items-center py-4">
        <div className="flex items-center space-x-2">
          <div className="bg-gradient-to-r from-indigo-500 to-purple-500 p-2 rounded-lg">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold">ConfidenceBuilder</h1>
        </div>
        <div className="flex space-x-1">
          {['dashboard', 'notes'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-2 rounded-lg text-sm font-medium ${activeTab === tab ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600'}`}
              aria-current={activeTab === tab ? 'page' : undefined}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>
    </div>
  </nav>
);

const StreakCard = React.memo(({ category, streak }: { category: any; streak: { current: number; best: number } }) => {
  const Icon = category.icon;
  return (
    <div className="bg-white rounded-lg shadow-sm border p-4">
      <Icon className={`w-6 h-6 mb-2 ${category.textColor}`} />
      <p className="text-2xl font-bold">{streak.current}</p>
      <p className="text-sm text-gray-600">day streak</p>
    </div>
  );
});

const ChallengeCard = React.memo(({ challenge, category }: { challenge: any; category: any }) => {
  const Icon = category.icon;
  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <div className="flex items-center space-x-3">
        <Icon className={`w-5 h-5 ${category.textColor}`} />
        <p className="font-medium">{challenge.title}</p>
      </div>
      <span className="text-sm text-gray-500">+{challenge.points} pts</span>
    </div>
  );
});

const NoteForm = ({
  newNoteTitle, setNewNoteTitle, newNote, setNewNote, newNoteCategory, setNewNoteCategory,
  addTextNote, categories, isRecording, audioBlob, startRecording, stopRecording, saveVoiceNote, setAudioBlob, audioRef
}: any) => (
  <div className="bg-white rounded-xl shadow-sm border p-6">
    <h2 className="text-lg font-semibold mb-4">Add Note</h2>
    <input
      type="text"
      placeholder="Note title..."
      value={newNoteTitle}
      onChange={(e) => setNewNoteTitle(e.target.value)}
      className="w-full px-3 py-2 mb-3 border rounded-lg"
      aria-label="Note title"
    />
    <select
      value={newNoteCategory}
      onChange={(e) => setNewNoteCategory(e.target.value)}
      className="px-3 py-2 mb-3 border rounded-lg"
      aria-label="Note category"
    >
      {Object.entries(categories).map(([key, cat]: any) => (
        <option key={key} value={key}>{cat.name}</option>
      ))}
    </select>
    <div className="mb-4 p-4 bg-gray-50 rounded-lg">
      <h3 className="font-medium mb-3 flex items-center">
        <Mic className="w-4 h-4 mr-1" />
        Voice Note
      </h3>
      <div className="flex items-center space-x-3">
        {!isRecording && !audioBlob && (
          <button
            onClick={startRecording}
            className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
            aria-label="Start recording"
          >
            <Mic className="w-4 h-4" />
            <span>Record</span>
          </button>
        )}
        {isRecording && (
          <button
            onClick={stopRecording}
            className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg animate-pulse"
            aria-label="Stop recording"
          >
            <Square className="w-4 h-4" />
            <span>Stop</span>
          </button>
        )}
        {audioBlob && !isRecording && (
          <>
            <button
              onClick={() => {
                if (audioRef.current) {
                  audioRef.current.src = URL.createObjectURL(audioBlob);
                  audioRef.current.play();
                }
              }}
              className="px-3 py-2 bg-green-500 text-white rounded-lg"
              aria-label="Play voice note"
            >
              <Play className="w-4 h-4" />
            </button>
            <button
              onClick={saveVoiceNote}
              disabled={!newNoteTitle.trim()}
              className="px-3 py-2 bg-indigo-500 text-white rounded-lg disabled:opacity-50"
              aria-label="Save voice note"
            >
              <Save className="w-4 h-4" />
            </button>
            <button
              onClick={() => setAudioBlob(null)}
              className="p-2 text-gray-500"
              aria-label="Discard voice note"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
      <audio ref={audioRef} className="hidden" />
    </div>
    <textarea
      placeholder="Write your thoughts..."
      value={newNote}
      onChange={(e) => setNewNote(e.target.value)}
      rows={3}
      className="w-full px-3 py-2 border rounded-lg resize-none"
      aria-label="Note content"
    />
    <button
      onClick={addTextNote}
      disabled={!newNote.trim() || !newNoteTitle.trim()}
      className="mt-2 px-4 py-2 bg-indigo-500 text-white rounded-lg disabled:opacity-50"
      aria-label="Add text note"
    >
      Add Text Note
    </button>
  </div>
);

const GoalForm = ({ newGoal, setNewGoal, newGoalCategory, setNewGoalCategory, addGoal, categories }: any) => (
  <div className="bg-white rounded-xl shadow-sm border p-6">
    <h2 className="text-lg font-semibold mb-4">Add Goal</h2>
    <div className="flex space-x-3">
      <select
        value={newGoalCategory}
        onChange={(e) => setNewGoalCategory(e.target.value)}
        className="px-3 py-2 border rounded-lg"
        aria-label="Goal category"
      >
        {Object.entries(categories).map(([key, cat]: any) => (
          <option key={key} value={key}>{cat.name}</option>
        ))}
      </select>
      <input
        type="text"
        placeholder="What do you want to achieve?"
        value={newGoal}
        onChange={(e) => setNewGoal(e.target.value)}
        className="flex-1 px-3 py-2 border rounded-lg"
        aria-label="Goal content"
      />
      <button
        onClick={addGoal}
        disabled={!newGoal.trim()}
        className="px-4 py-2 bg-purple-500 text-white rounded-lg disabled:opacity-50"
        aria-label="Add goal"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  </div>
);

const GoalList = ({ goals, setGoals, categories }: any) => (
  <div className="bg-white rounded-xl shadow-sm border p-6">
    <h2 className="text-lg font-semibold mb-4">My Goals</h2>
    {goals.length === 0 ? (
      <p className="text-gray-500 text-center py-4">No goals yet</p>
    ) : (
      <div className="space-y-3">
        {goals.map((goal: any) => {
          const category = categories[goal.category];
          const Icon = category.icon;
          return (
            <div key={goal.id} className={`p-4 rounded-lg border-2 ${goal.completed ? 'bg-green-50' : 'bg-white'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setGoals((prev: any) => prev.map((g: any) => g.id === goal.id ? { ...g, completed: !g.completed } : g))}
                    className={`w-5 h-5 rounded border-2 flex items-center justify-center ${goal.completed ? 'bg-green-500 border-green-500' : 'border-gray-300'}`}
                    aria-label={goal.completed ? 'Mark goal as incomplete' : 'Mark goal as complete'}
                  >
                    {goal.completed && <Check className="w-3 h-3 text-white" />}
                  </button>
                  <Icon className={`w-5 h-5 ${category.textColor}`} />
                  <p className={goal.completed ? 'line-through text-gray-500' : ''}>{goal.content}</p>
                </div>
                <button
                  onClick={() => setGoals((prev: any) => prev.filter((g: any) => g.id !== goal.id))}
                  className="text-gray-400 hover:text-red-500"
                  aria-label="Delete goal"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    )}
  </div>
);

const NoteList = ({ notes, setNotes, categories, audioRef }: any) => (
  <div className="bg-white rounded-xl shadow-sm border p-6">
    <h2 className="text-lg font-semibold mb-4">My Notes</h2>
    {notes.length === 0 ? (
      <p className="text-gray-500 text-center py-4">No notes yet</p>
    ) : (
      <div className="space-y-4">
        {notes.map((note: any) => {
          const category = categories[note.category];
          const Icon = category.icon;
          return (
            <div key={note.id} className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <Icon className={`w-4 h-4 ${category.textColor}`} />
                  <h3 className="font-medium">{note.title}</h3>
                  {note.type === 'voice' && <Mic className="w-4 h-4 text-red-500" />}
                </div>
                <button
                  onClick={() => setNotes((prev: any) => prev.filter((n: any) => n.id !== note.id))}
                  className="text-gray-400 hover:text-red-500"
                  aria-label="Delete note"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
              {note.type === 'text' && <p className="text-gray-700">{note.content}</p>}
              {note.type === 'voice' && (
                <button
                  onClick={() => {
                    if (audioRef.current && note.audioBlob) {
                      audioRef.current.src = URL.createObjectURL(note.audioBlob);
                      audioRef.current.play();
                    }
                  }}
                  className="flex items-center space-x-2 px-3 py-1 bg-green-500 text-white rounded text-sm"
                  aria-label="Play voice note"
                >
                  <Play className="w-3 h-3" />
                  <span>Play</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    )}
  </div>
);

const SocialSkillsTracker = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [streaks] = useState({
    dating: { current: 7, best: 12 },
    networking: { current: 3, best: 15 },
    leadership: { current: 12, best: 18 },
    speaking: { current: 5, best: 8 }
  });
  const [dailyGoals] = useState({
    dating: false,
    networking: false,
    leadership: false,
    speaking: false
  });
  const [notes, setNotes] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [newNote, setNewNote] = useState('');
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteCategory, setNewNoteCategory] = useState('dating');
  const [newGoal, setNewGoal] = useState('');
  const [newGoalCategory, setNewGoalCategory] = useState('dating');
  const audioRef = useRef<HTMLAudioElement>(null);

  const { isRecording, audioBlob, startRecording, stopRecording, setAudioBlob } = useAudioRecorder();

  const categories = {
    dating: { icon: Heart, color: 'bg-pink-500', lightColor: 'bg-pink-50', textColor: 'text-pink-600', name: 'Dating' },
    networking: { icon: Users, color: 'bg-blue-500', lightColor: 'bg-blue-50', textColor: 'text-blue-600', name: 'Networking' },
    leadership: { icon: Briefcase, color: 'bg-purple-500', lightColor: 'bg-purple-50', textColor: 'text-purple-600', name: 'Leadership' },
    speaking: { icon: Mic, color: 'bg-green-500', lightColor: 'bg-green-50', textColor: 'text-green-600', name: 'Speaking' }
  };

  const challenges = [
    { id: 1, title: "Make eye contact for 3 seconds", category: "dating", difficulty: "easy", points: 10 },
    { id: 2, title: "Ask one follow-up question", category: "networking", difficulty: "easy", points: 10 },
    { id: 3, title: "Share an idea in a meeting", category: "leadership", difficulty: "medium", points: 20 },
    { id: 4, title: "Practice elevator pitch", category: "speaking", difficulty: "medium", points: 20 },
    { id: 5, title: "Start a conversation with a stranger", category: "dating", difficulty: "hard", points: 30 },
    { id: 6, title: "Lead a team discussion", category: "leadership", difficulty: "hard", points: 30 }
  ];

  const saveVoiceNote = useCallback(() => {
    if (audioBlob && newNoteTitle.trim()) {
      setNotes(prev => [{
        id: Date.now(),
        type: 'voice',
        title: newNoteTitle,
        audioBlob,
        category: newNoteCategory,
        date: new Date().toLocaleDateString()
      }, ...prev]);
      setNewNoteTitle('');
      setAudioBlob(null);
    }
  }, [audioBlob, newNoteTitle, newNoteCategory]);

  const addTextNote = useCallback(() => {
    if (newNote.trim() && newNoteTitle.trim()) {
      setNotes(prev => [{
        id: Date.now(),
        type: 'text',
        title: newNoteTitle,
        content: newNote,
        category: newNoteCategory,
        date: new Date().toLocaleDateString()
      }, ...prev]);
      setNewNote('');
      setNewNoteTitle('');
    }
  }, [newNote, newNoteTitle, newNoteCategory]);

  const addGoal = useCallback(() => {
    if (newGoal.trim()) {
      setGoals(prev => [{
        id: Date.now(),
        content: newGoal,
        category: newGoalCategory,
        completed: false
      }, ...prev]);
      setNewGoal('');
    }
  }, [newGoal, newGoalCategory]);

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="max-w-4xl mx-auto px-4 py-8">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 text-white">
              <h1 className="text-2xl font-bold mb-2">Welcome Back!</h1>
              <p className="text-indigo-100">Every small step builds confidence</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(categories).map(([key, category]) => (
                <StreakCard key={key} category={category} streak={streaks[key]} />
              ))}
            </div>
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h2 className="text-xl font-semibold mb-4">Quick Challenges</h2>
              <div className="space-y-3">
                {challenges.slice(0, 3).map(challenge => (
                  <ChallengeCard key={challenge.id} challenge={challenge} category={categories[challenge.category]} />
                ))}
              </div>
            </div>
          </div>
        )}
        {activeTab === 'notes' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold flex items-center">
              <BookOpen className="w-6 h-6 mr-2 text-indigo-500" />
              Notes & Goals
            </h1>
            <NoteForm
              newNoteTitle={newNoteTitle}
              setNewNoteTitle={setNewNoteTitle}
              newNote={newNote}
              setNewNote={setNewNote}
              newNoteCategory={newNoteCategory}
              setNewNoteCategory={setNewNoteCategory}
              addTextNote={addTextNote}
              categories={categories}
              isRecording={isRecording}
              audioBlob={audioBlob}
              startRecording={startRecording}
              stopRecording={stopRecording}
              saveVoiceNote={saveVoiceNote}
              setAudioBlob={setAudioBlob}
              audioRef={audioRef}
            />
            <GoalForm
              newGoal={newGoal}
              setNewGoal={setNewGoal}
              newGoalCategory={newGoalCategory}
              setNewGoalCategory={setNewGoalCategory}
              addGoal={addGoal}
              categories={categories}
            />
            <GoalList goals={goals} setGoals={setGoals} categories={categories} />
            <NoteList notes={notes} setNotes={setNotes} categories={categories} audioRef={audioRef} />
          </div>
        )}
      </main>
    </div>
  );
};

export default SocialSkillsTracker;