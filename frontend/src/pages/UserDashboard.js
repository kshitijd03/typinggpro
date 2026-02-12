import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API } from "@/App";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import StudentModal from "@/components/StudentModal";
import Sidebar from "@/components/Sidebar";
import LanguageSelector from "@/components/LanguageSelector";
import CertificateGenerator from "@/components/CertificateGenerator";
import { practiceContent } from "@/data/practiceContent";
import { hindiContent } from "@/data/hindiContent";

const UserDashboard = () => {
  const [words, setWords] = useState([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [typedWord, setTypedWord] = useState("");
  const [correctWords, setCorrectWords] = useState(0);
  const [wrongWords, setWrongWords] = useState(0);
  const [wordStatus, setWordStatus] = useState([]);
  const [timer, setTimer] = useState(0);
  const [maxDuration, setMaxDuration] = useState(60); // Default 1 minute
  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(0);
  const [rating, setRating] = useState(0);
  const [currentRow, setCurrentRow] = useState(0);
  const [wordRows, setWordRows] = useState([]);
  const [studentName, setStudentName] = useState("");
  const [showStudentModal, setShowStudentModal] = useState(true);
  const [selectedTest, setSelectedTest] = useState("word-test");
  const [isLoading, setIsLoading] = useState(false);
  const [trialDays, setTrialDays] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState("english");
  const [showCertificateModal, setShowCertificateModal] = useState(false);
  const [bonusButton, setBonusButton] = useState(null);
  const inputRef = useRef(null);
  const timerRef = useRef(null);
  const heartbeatRef = useRef(null);
  const wordsContainerRef = useRef(null);
  const wordRefs = useRef([]);
  const navigate = useNavigate();
  const userName = localStorage.getItem('userName');
  const loginId = localStorage.getItem('loginId');

  // Load bonus button settings
  const loadBonusButtonSettings = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/settings/bonus-button`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBonusButton(response.data);
    } catch (err) {
      console.log("Error loading bonus settings:", err);
    }
  }, []);

  // Heartbeat for activity tracking
  useEffect(() => {
    const sendHeartbeat = async () => {
      try {
        const token = localStorage.getItem('token');
        await axios.post(`${API}/auth/heartbeat`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch (err) {
        console.log("Heartbeat error:", err);
      }
    };

    // Send heartbeat every 30 seconds
    heartbeatRef.current = setInterval(sendHeartbeat, 30000);
    
    // Also load bonus button settings
    loadBonusButtonSettings();

    return () => {
      if (heartbeatRef.current) clearInterval(heartbeatRef.current);
    };
  }, [loadBonusButtonSettings]);

  useEffect(() => {
    if (studentName) {
      loadTestContent();
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [studentName, selectedTest, selectedLanguage]);

  // Timer logic
  useEffect(() => {
    if (isActive && !isFinished && timer < maxDuration) {
      timerRef.current = setInterval(() => {
        setTimer((prev) => {
          if (prev + 1 >= maxDuration) {
            finishTest(correctWords, wrongWords);
            return maxDuration;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, isFinished, timer, maxDuration]);

  // Calculate word rows after words are loaded and rendered
  useEffect(() => {
    if (words.length > 0) {
      const timer = setTimeout(() => {
        calculateWordRows();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [words]);

  // Update current row when word index changes
  useEffect(() => {
    if (wordRows.length > 0 && currentWordIndex < wordRows.length) {
      setCurrentRow(wordRows[currentWordIndex]);
    }
  }, [currentWordIndex, wordRows]);

  const loadTestContent = async () => {
    setIsLoading(true);
    try {
      const practice = selectedLanguage === "hindi" ? hindiContent[selectedTest] : practiceContent[selectedTest];
      
      if (practice) {
        // Try to fetch custom content first
        let wordsArray = null;
        try {
          const token = localStorage.getItem('token');
          const response = await axios.get(
            `${API}/practice-content/${selectedLanguage}/${selectedTest}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          if (response.data.content) {
            wordsArray = response.data.content.split(' ').filter(w => w.trim());
          }
        } catch (customErr) {
          console.log("Using default content");
        }
        
        // Fall back to default content if no custom content
        if (!wordsArray) {
          if (typeof practice === 'string') {
            wordsArray = practice.split(' ');
          } else if (Array.isArray(practice)) {
            wordsArray = practice;
          } else {
            wordsArray = practice.content.split(' ');
          }
        }
        setWords(wordsArray);
        setWordStatus(new Array(wordsArray.length).fill('pending'));
        wordRefs.current = new Array(wordsArray.length);
      } else {
        try {
          const token = localStorage.getItem('token');
          const response = await axios.get(`${API}/words`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setWords(response.data.words);
          setWordStatus(new Array(response.data.words.length).fill('pending'));
          wordRefs.current = new Array(response.data.words.length);
        } catch (err) {
          console.error("Error loading words:", err);
          if (err.response?.status === 401) {
            handleLogout();
          }
        }
      }
    } catch (error) {
      console.error("Error in loadTestContent:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateWordRows = () => {
    if (!wordsContainerRef.current || wordRefs.current.length === 0) return;

    const rows = [];
    let currentRowNum = 0;
    let previousTop = null;

    wordRefs.current.forEach((ref, index) => {
      if (ref) {
        const rect = ref.getBoundingClientRect();
        const containerRect = wordsContainerRef.current.getBoundingClientRect();
        const relativeTop = rect.top - containerRect.top;

        if (previousTop !== null && Math.abs(relativeTop - previousTop) > 10) {
          currentRowNum++;
        }

        rows[index] = currentRowNum;
        previousTop = relativeTop;
      }
    });

    setWordRows(rows);
  };

  const handleKeyDown = (e) => {
    if (!isActive && e.key !== ' ' && !isFinished) {
      setIsActive(true);
    }

    if (e.key === ' ') {
      e.preventDefault();
      submitWord();
    }
  };

  const submitWord = () => {
    if (typedWord.trim() === '' || isFinished) return;

    const isCorrect = typedWord.trim() === words[currentWordIndex];
    const newWordStatus = [...wordStatus];
    newWordStatus[currentWordIndex] = isCorrect ? 'correct' : 'wrong';
    setWordStatus(newWordStatus);

    let newCorrect = correctWords;
    let newWrong = wrongWords;
    
    if (isCorrect) {
      newCorrect = correctWords + 1;
      setCorrectWords(newCorrect);
    } else {
      newWrong = wrongWords + 1;
      setWrongWords(newWrong);
    }

    setTypedWord("");

    if (currentWordIndex < words.length - 1) {
      setCurrentWordIndex((prev) => prev + 1);
    }
  };

  const calculateRating = (wpmScore, accuracyScore) => {
    // Rating out of 10, minimum 4
    let rating = 0;
    
    // WPM contribution (max 5 points)
    if (wpmScore >= 60) rating += 5;
    else if (wpmScore >= 40) rating += 4;
    else if (wpmScore >= 30) rating += 3;
    else if (wpmScore >= 20) rating += 2;
    else rating += 1;
    
    // Accuracy contribution (max 5 points)
    if (accuracyScore >= 95) rating += 5;
    else if (accuracyScore >= 85) rating += 4;
    else if (accuracyScore >= 75) rating += 3;
    else if (accuracyScore >= 60) rating += 2;
    else rating += 1;
    
    // Ensure minimum rating of 4
    return Math.max(4, Math.min(10, rating));
  };

  const finishTest = (finalCorrect, finalWrong) => {
    setIsActive(false);
    setIsFinished(true);

    const minutes = timer > 0 ? timer / 60 : 0.01; // Minimum 0.01 minutes to avoid division by zero
    const totalWords = finalCorrect + finalWrong;
    const calculatedWpm = totalWords > 0 ? Math.round(totalWords / minutes) : 0;
    const calculatedAccuracy = totalWords > 0 ? Math.round((finalCorrect / totalWords) * 100) : 0;
    const calculatedRating = calculateRating(calculatedWpm, calculatedAccuracy);

    setWpm(calculatedWpm);
    setAccuracy(calculatedAccuracy);
    setRating(calculatedRating);
  };

  const resetTest = () => {
    setCurrentWordIndex(0);
    setTypedWord("");
    setCorrectWords(0);
    setWrongWords(0);
    setTimer(0);
    setIsActive(false);
    setIsFinished(false);
    setWpm(0);
    setAccuracy(0);
    setRating(0);
    setCurrentRow(0);
    loadTestContent();
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/auth/logout`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (err) {
      console.log("Logout API error:", err);
    }
    localStorage.clear();
    navigate("/");
  };

  const handleStudentChange = () => {
    setShowStudentModal(true);
    resetTest();
  };

  const handleStudentSubmit = (name) => {
    setStudentName(name);
    setShowStudentModal(false);
  };

  const handleCompleteTest = () => {
    if (correctWords + wrongWords > 0) {
      finishTest(correctWords, wrongWords);
    }
  };

  const handleTestChange = (testId) => {
    setSelectedTest(testId);
    resetTest();
  };

  const handleDurationChange = (newDuration) => {
    setMaxDuration(newDuration);
    if (!isActive) {
      resetTest();
    }
  };

  const isCurrentWordWrong = () => {
    if (typedWord === '') return false;
    return !words[currentWordIndex]?.startsWith(typedWord);
  };

  const getTranslateY = () => {
    if (currentRow <= 0) return 0;
    return -(currentRow * 50);
  };

  const getFeedbackMessage = () => {
    if (rating >= 9) return "Outstanding performance! You're a typing master!";
    if (rating >= 7) return "Excellent work! Keep up the great practice!";
    if (rating >= 6) return "Good job! You're making steady progress!";
    return "Great effort! Keep practicing to improve your skills!";
  };

  // Show student modal if no student name
  if (!studentName || showStudentModal) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center">
        <StudentModal
          isOpen={true}
          onClose={() => {}}
          onSubmit={handleStudentSubmit}
          currentStudent={studentName}
        />
      </div>
    );
  }

  // Show loading state while words are being loaded
  if (isLoading || words.length === 0) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center"
        style={{
          backgroundImage: 'url(/main-bg.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed'
        }}
      >
        <div className="bg-white/60 min-h-screen w-full flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg shadow-xl">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600 font-medium">Loading typing test...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen"
      style={{
        backgroundImage: 'url(/main-bg.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      {/* Light overlay for readability without heavy blur */}
      <div className="min-h-screen bg-white/60">
        {/* Header */}
        <div className="bg-white shadow-md border-b-2 border-blue-200">
          <div className="max-w-7xl mx-auto px-6 py-3 flex justify-between items-center">
            <div className="flex items-center gap-4">
              <img src="/gfo-logo.jpg" alt="GFO IT Solutions" className="h-16 object-contain" />
              <div>
                <h1 className="text-xl font-bold text-blue-600">Welcome to {userName}</h1>
                <p className="text-xs text-gray-600">Network Partner – CNC Infotech Skill Development Pvt. Ltd.</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSelector 
                selectedLanguage={selectedLanguage} 
                onLanguageChange={(lang) => {
                  setSelectedLanguage(lang);
                  resetTest();
                }} 
              />
              <Button
                data-testid="logout-button"
                onClick={handleLogout}
                variant="outline"
                className="border-blue-500 text-blue-600 hover:bg-blue-50"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content with Sidebar */}
        <div className="flex h-[calc(100vh-88px)]">
          {/* Sidebar */}
          <Sidebar
            selectedTest={selectedTest}
            onTestSelect={handleTestChange}
            duration={maxDuration}
            onDurationChange={handleDurationChange}
            onGenerateCertificate={() => setShowCertificateModal(true)}
            selectedLanguage={selectedLanguage}
            bonusButton={bonusButton}
          />

          {/* Certificate Generator Modal */}
          <CertificateGenerator
            isOpen={showCertificateModal}
            onClose={() => setShowCertificateModal(false)}
            loginId={loginId}
            instituteName={userName}
          />

          {/* Main Test Area */}
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-6xl mx-auto px-6 py-8">
              {!isFinished ? (
                <div className="space-y-6">
                  {/* Student Name Display */}
                  <div className="bg-white p-4 rounded-lg shadow-lg border-2 border-blue-200 flex justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-600">Current Student:</p>
                      <p data-testid="current-student-name" className="text-2xl font-bold text-blue-600">{studentName}</p>
                    </div>
                    <Button
                      data-testid="change-student-button"
                      onClick={handleStudentChange}
                      variant="outline"
                      className="border-blue-500 text-blue-600 hover:bg-blue-50"
                    >
                      Change Student
                    </Button>
                  </div>

                  {/* Timer and Stats */}
                  <div className="bg-white p-6 rounded-lg shadow-lg border-2 border-blue-200">
                    <div className="flex justify-between items-center">
                      <div className="text-center">
                        <p className="text-gray-600 text-sm font-medium">Time</p>
                        <p data-testid="timer-display" className="text-3xl font-bold text-blue-600">
                          {timer}s / {maxDuration > 999 ? '∞' : `${maxDuration}s`}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-600 text-sm font-medium">Words</p>
                        <p data-testid="word-count" className="text-3xl font-bold text-blue-600">
                          {currentWordIndex + 1}/{words.length}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-600 text-sm font-medium">Correct</p>
                        <p data-testid="correct-count" className="text-3xl font-bold text-green-600">{correctWords}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-600 text-sm font-medium">Wrong</p>
                        <p data-testid="wrong-count" className="text-3xl font-bold text-red-600">{wrongWords}</p>
                      </div>
                    </div>
                  </div>

                  {/* Words Display */}
                  <div className="bg-white p-8 rounded-lg shadow-lg border-2 border-blue-200">
                    {selectedLanguage === 'hindi' && (
                      <div className="mb-4 p-3 bg-yellow-50 border border-yellow-300 rounded text-sm">
                        <strong>📝 Note:</strong> For proper Hindi display, please install <strong>Devlys 010</strong> font on your computer. If the text is not being displayed properly, please re-select the typing test.
                        <a href="https://drive.google.com/drive/folders/1YasE-V7lRY03TNm6apipQx5SZzjmxiMU?usp=sharing" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline ml-2">Download Font</a>
                      </div>
                    )}
                    <div 
                      className="relative overflow-hidden"
                      style={{ height: '120px' }}
                    >
                      <div
                        ref={wordsContainerRef}
                        data-testid="words-display"
                        className="flex flex-wrap gap-3 text-lg leading-relaxed transition-transform duration-300 ease-out"
                        style={{ 
                          transform: `translateY(${getTranslateY()}px)`,
                          willChange: 'transform'
                        }}
                      >
                        {words.map((word, index) => (
                          <span
                            key={index}
                            ref={(el) => (wordRefs.current[index] = el)}
                            data-testid={`word-${index}`}
                            className={`inline-block px-2 py-1 rounded transition-colors ${
                              selectedLanguage === 'hindi' ? 'hindi-text' : ''
                            } ${
                              wordStatus[index] === 'correct'
                                ? 'bg-green-100 text-green-700 font-semibold'
                                : wordStatus[index] === 'wrong'
                                ? 'text-gray-700 border-2 border-red-500 bg-red-50'
                                : index === currentWordIndex
                                ? isCurrentWordWrong()
                                  ? 'bg-red-50 text-red-600 border-2 border-red-400'
                                  : 'bg-blue-50 text-blue-700 border-2 border-blue-400'
                                : 'text-gray-700'
                            }`}
                          >
                            {word}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Input Box */}
                  <div className="bg-white p-6 rounded-lg shadow-lg border-2 border-blue-200">
                    <label className="block text-gray-700 font-medium mb-3">Type the word:</label>
                    <Input
                      ref={inputRef}
                      data-testid="typing-input"
                      type="text"
                      value={typedWord}
                      onChange={(e) => setTypedWord(e.target.value)}
                      onKeyDown={handleKeyDown}
                      className={`w-full text-2xl p-4 border-2 border-blue-300 focus:border-blue-500 focus:ring-blue-500 ${
                        selectedLanguage === 'hindi' ? 'hindi-text' : ''
                      }`}
                      placeholder="Press space to submit word..."
                      autoFocus
                      disabled={isFinished}
                    />
                    <p className="mt-3 text-gray-600 text-sm">
                      Press <span className="font-bold text-blue-600">SPACE</span> to submit the word
                    </p>
                  </div>

                  <div className="text-center space-x-4">
                    <Button
                      data-testid="restart-button"
                      onClick={resetTest}
                      variant="outline"
                      className="border-blue-600 text-blue-600 hover:bg-blue-50 px-8 py-3 rounded-lg"
                    >
                      Restart Test
                    </Button>
                    <Button
                      data-testid="complete-test-button"
                      onClick={handleCompleteTest}
                      className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg"
                      disabled={correctWords + wrongWords === 0}
                    >
                      Complete Test
                    </Button>
                  </div>
                </div>
              ) : (
                /* Student Scorecard */
                <div className="flex items-center justify-center min-h-[500px]">
                  <div className="bg-white p-10 rounded-2xl shadow-2xl border-4 border-blue-300 max-w-3xl w-full">
                    <div className="text-center mb-8">
                      <h2 className="text-5xl font-bold text-blue-600 mb-3">🎉 Congratulations, {studentName}!</h2>
                      <p className="text-xl text-gray-700 font-semibold">This is your score</p>
                    </div>
                    
                    {/* Rating */}
                    <div className="text-center mb-8 p-6 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl border-2 border-yellow-300">
                      <p className="text-gray-700 font-semibold text-lg mb-2">Your Rating</p>
                      <p data-testid="test-rating" className="text-7xl font-bold text-yellow-600">{rating}/10</p>
                      <p className="text-gray-600 mt-3 text-lg font-medium">{getFeedbackMessage()}</p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-6 mb-8">
                      <div className="text-center p-8 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border-2 border-blue-200">
                        <p className="text-gray-700 font-semibold text-lg mb-3">Words Per Minute</p>
                        <p data-testid="result-wpm" className="text-6xl font-bold text-blue-600">{wpm}</p>
                      </div>
                      <div className="text-center p-8 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border-2 border-blue-200">
                        <p className="text-gray-700 font-semibold text-lg mb-3">Accuracy</p>
                        <p data-testid="result-accuracy" className="text-6xl font-bold text-blue-600">{accuracy}%</p>
                      </div>
                      <div className="text-center p-8 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border-2 border-green-200">
                        <p className="text-gray-700 font-semibold text-lg mb-3">Correct Words</p>
                        <p data-testid="result-correct" className="text-5xl font-bold text-green-600">{correctWords}</p>
                      </div>
                      <div className="text-center p-8 bg-gradient-to-br from-red-50 to-red-100 rounded-xl border-2 border-red-200">
                        <p className="text-gray-700 font-semibold text-lg mb-3">Wrong Words</p>
                        <p data-testid="result-wrong" className="text-5xl font-bold text-red-600">{wrongWords}</p>
                      </div>
                    </div>
                    
                    <div className="text-center space-y-4">
                      <p className="text-gray-600 text-lg">
                        Time Taken: <span className="font-bold text-blue-600">{timer} seconds</span>
                      </p>
                      <div className="flex gap-4 justify-center">
                        <Button
                          data-testid="retry-button"
                          onClick={resetTest}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-xl text-lg font-semibold shadow-lg"
                        >
                          Retry Test
                        </Button>
                        <Button
                          data-testid="change-student-scorecard"
                          onClick={handleStudentChange}
                          variant="outline"
                          className="border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-10 py-4 rounded-xl text-lg font-semibold"
                        >
                          Change Student
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
