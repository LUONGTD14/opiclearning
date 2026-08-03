import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import {
  Layers, Sliders, Volume2, Mic, HelpCircle, Play, CheckCircle2,
  ArrowLeft, ArrowRight, Loader2, Square, Check, Clock
} from 'lucide-react';

interface SurveyPageProps {
  initialLevel: string;
  onExamCreated: (sessionId: string) => void;
  onBackHome: () => void;
}

export const SurveyPage: React.FC<SurveyPageProps> = ({ initialLevel, onExamCreated, onBackHome }) => {
  // Stepper State: 1 = Survey, 2 = Self-Assessment, 3 = Setup, 4 = Sample Question, 5 = Begin Test
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Step 1 State: Background Survey
  const [surveyTopics, setSurveyTopics] = useState<string[]>([]);
  const [selectedTopics, setSelectedTopics] = useState<string[]>(['Work', 'Housing', 'Movies', 'Music', 'Parks', 'Walking', 'Domestic trips']);
  const [loadingTopics, setLoadingTopics] = useState<boolean>(true);

  // Step 2 State: Self-Assessment (Levels 1-6)
  const [selfAssessmentLevel, setSelfAssessmentLevel] = useState<number>(3); // Default Level 3 (IL-IM)
  const [targetLevel, setTargetLevel] = useState<string>(initialLevel);

  // Step 3 State: Setup & Sound Check
  const [volumeTested, setVolumeTested] = useState<boolean>(false);
  const [isTestRecording, setIsTestRecording] = useState<boolean>(false);
  const [testAudioUrl, setTestAudioUrl] = useState<string | null>(null);
  const testMediaRecorderRef = useRef<MediaRecorder | null>(null);
  const testAudioChunksRef = useRef<Blob[]>([]);

  // Step 4 State: Sample Question
  const [samplePhase, setSamplePhase] = useState<'IDLE' | 'THINKING' | 'RECORDING' | 'DONE'>('IDLE');
  const [sampleThinkingTimer, setSampleThinkingTimer] = useState<number>(5);
  const sampleRecorderRef = useRef<MediaRecorder | null>(null);
  const sampleAudioChunksRef = useRef<Blob[]>([]);
  const [sampleAudioUrl, setSampleAudioUrl] = useState<string | null>(null);

  // Step 5 State: Final Generation
  const [generating, setGenerating] = useState<boolean>(false);

  // Fetch topics from backend based on targetLevel
  useEffect(() => {
    async function loadTopics() {
      setLoadingTopics(true);
      try {
        const data = await api.getSurveyTopics(targetLevel);
        setSurveyTopics(data.survey_topics);
      } catch (err) {
        console.error('Error loading survey topics:', err);
      } finally {
        setLoadingTopics(false);
      }
    }
    loadTopics();
  }, [targetLevel]);

  // Sync targetLevel with Self-Assessment selection (1-3 -> IL-IM; 4-6 -> IH-AL)
  const handleSelectSelfLevel = (lvl: number) => {
    setSelfAssessmentLevel(lvl);
    if (lvl <= 3) {
      setTargetLevel('IL-IM');
    } else {
      setTargetLevel('IH-AL');
    }
  };

  const toggleTopic = (topic: string) => {
    if (selectedTopics.includes(topic)) {
      setSelectedTopics(selectedTopics.filter((t) => t !== topic));
    } else {
      setSelectedTopics([...selectedTopics, topic]);
    }
  };

  // Step 3: Sound test handler
  const playAvaAudioTest = () => {
    setVolumeTested(true);
    const synth = window.speechSynthesis;
    if (synth) {
      const utterance = new SpeechSynthesisUtterance("Hello! My name is Ava. Welcome to the OPIc test. Please adjust your volume until my voice is clear.");
      utterance.rate = 0.9;
      synth.speak(utterance);
    }
  };

  // Step 3: Mic Test Recording
  const startMicTest = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      testAudioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      testMediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) testAudioChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(testAudioChunksRef.current, { type: 'audio/webm' });
        setTestAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setIsTestRecording(true);

      setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
          setIsTestRecording(false);
        }
      }, 5000); // 5s mic test
    } catch (err) {
      alert('Không thể kết nối Micro. Vui lòng cho phép quyền sử dụng Micro trên trình duyệt.');
    }
  };

  // Step 4: Sample Question Handlers
  const startSamplePractice = () => {
    setSamplePhase('THINKING');
    setSampleThinkingTimer(5);
  };

  useEffect(() => {
    let t: any = null;
    if (samplePhase === 'THINKING') {
      t = setInterval(() => {
        setSampleThinkingTimer((prev) => {
          if (prev <= 1) {
            clearInterval(t);
            startSampleRecording();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (t) clearInterval(t);
    };
  }, [samplePhase]);

  const startSampleRecording = async () => {
    setSamplePhase('RECORDING');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      sampleAudioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      sampleRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) sampleAudioChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(sampleAudioChunksRef.current, { type: 'audio/webm' });
        setSampleAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
    } catch (e) {
      console.error(e);
    }
  };

  const stopSampleRecording = () => {
    if (sampleRecorderRef.current && samplePhase === 'RECORDING') {
      sampleRecorderRef.current.stop();
      setSamplePhase('DONE');
    }
  };

  // Step 5: Final Generate Exam Execution
  const handleFinalBeginExam = async () => {
    setGenerating(true);
    try {
      const response = await api.generateExam(targetLevel, selectedTopics);
      onExamCreated(response.session_id);
    } catch (err) {
      console.error('Error generating exam:', err);
      alert('Không thể tạo đề thi. Vui lòng kiểm tra kết nối Backend Django.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', padding: '24px 16px' }}>
      
      {/* Navigation Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
        <button className="btn btn-secondary" onClick={onBackHome}>
          <ArrowLeft size={16} /> Trang Chủ
        </button>
        <span className="badge badge-cyan">ACTFL OPIc Standard Orientation Wizard</span>
      </div>

      {/* Official OPIc Stepper Bar */}
      <div className="glass-card" style={{ padding: '20px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          
          {[
            { step: 1, name: 'Background Survey' },
            { step: 2, name: 'Self Assessment' },
            { step: 3, name: 'Setup Check' },
            { step: 4, name: 'Sample Question' },
            { step: 5, name: 'Begin Test' },
          ].map((item) => {
            const isActive = currentStep === item.step;
            const isPassed = currentStep > item.step;

            return (
              <div
                key={item.step}
                onClick={() => {
                  if (item.step < currentStep) setCurrentStep(item.step);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  opacity: isActive || isPassed ? 1 : 0.4,
                  cursor: isPassed ? 'pointer' : 'default',
                  fontWeight: isActive ? 700 : 500
                }}
              >
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: isActive ? '#6366f1' : isPassed ? '#10b981' : 'rgba(255,255,255,0.1)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.85rem',
                  fontWeight: 700
                }}>
                  {isPassed ? <Check size={16} /> : item.step}
                </div>
                <span style={{ fontSize: '0.9rem', color: isActive ? '#818cf8' : 'var(--text-main)' }}>
                  {item.name}
                </span>
                {item.step < 5 && <span style={{ color: 'var(--text-dim)', margin: '0 4px' }}>›</span>}
              </div>
            );
          })}

        </div>
      </div>

      {/* STEP 1: BACKGROUND SURVEY */}
      {currentStep === 1 && (
        <div className="glass-card" style={{ padding: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Layers color="#6366f1" size={24} /> Step 1: Background Survey (Khảo Sát Thông Tin Cá Nhân)
            </h2>
            <span className="badge badge-indigo">Đã chọn: {selectedTopics.length} chủ đề</span>
          </div>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '24px', lineHeight: 1.6 }}>
            Trong bài thi OPIc thực tế, các câu hỏi sẽ được cá nhân hóa dựa trên bài khảo sát của bạn. Hãy tích chọn các chủ đề sở thích, thói quen và hoạt động rảnh rỗi mà bạn quen thuộc nhất:
          </p>

          {loadingTopics ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              <Loader2 className="animate-spin" size={28} style={{ margin: '0 auto 8px auto' }} />
              Đang tải danh sách chủ đề khảo sát OPIc...
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '14px', marginBottom: '32px' }}>
              {surveyTopics.map((topic) => {
                const isSelected = selectedTopics.includes(topic);
                return (
                  <div
                    key={topic}
                    onClick={() => toggleTopic(topic)}
                    style={{
                      padding: '16px',
                      borderRadius: '12px',
                      border: `1.5px solid ${isSelected ? '#6366f1' : 'var(--border-color)'}`,
                      background: isSelected ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255, 255, 255, 0.02)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontWeight: isSelected ? 700 : 500,
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <span>{topic}</span>
                    {isSelected && <CheckCircle2 size={18} color="#818cf8" />}
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ textAlign: 'right' }}>
            <button className="btn btn-primary" onClick={() => setCurrentStep(2)} style={{ padding: '12px 28px' }}>
              Tiếp Theo: Self-Assessment <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: SELF-ASSESSMENT */}
      {currentStep === 2 && (
        <div className="glass-card" style={{ padding: '32px' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sliders color="#06b6d4" size={24} /> Step 2: Self-Assessment (Tự Đánh Giá Trình Độ & Chọn Độ Khó)
          </h2>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '24px', lineHeight: 1.6 }}>
            Chọn 1 trong 6 mốc trình độ OPIc ACTFL bên dưới để thiết lập mức độ phức tạp cho bài thi của bạn:
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px', marginBottom: '32px' }}>
            
            {[
              { level: 1, target: 'IL-IM', title: 'Level 1: Novice Low / Mid', desc: 'Có thể nói từ đơn lẻ hoặc cụm từ học thuộc lòng đơn giản.' },
              { level: 2, target: 'IL-IM', title: 'Level 2: Novice High / IL', desc: 'Có thể tạo các câu ngắn đơn giản về chủ đề hàng ngày quen thuộc.' },
              { level: 3, target: 'IL-IM', title: 'Level 3: Intermediate Mid (IM1-IM3)', desc: 'Có thể nói câu hoàn chỉnh, tham gia hội thoại cơ bản & xử lý tình huống quen thuộc.' },
              { level: 4, target: 'IH-AL', title: 'Level 4: Intermediate High (IH)', desc: 'Có thể nói thành đoạn văn lưu khoát, thảo luận quá khứ/hiện tại/tương lai & đóng vai xử lý sự cố.' },
              { level: 5, target: 'IH-AL', title: 'Level 5: Advanced Low (AL)', desc: 'Có thể miêu tả & giải thích chi tiết bằng các đoạn văn cấu trúc mạch lạc, từ vựng phong phú.' },
              { level: 6, target: 'IH-AL', title: 'Level 6: Advanced Mid / High', desc: 'Lưu khoát như người bản xứ, phân tích chuyên sâu các chủ đề xã hội & giả thuyết phức tạp.' },
            ].map((option) => {
              const isSelected = selfAssessmentLevel === option.level;
              return (
                <div
                  key={option.level}
                  onClick={() => handleSelectSelfLevel(option.level)}
                  style={{
                    padding: '20px',
                    borderRadius: '12px',
                    border: `2px solid ${isSelected ? (option.level <= 3 ? '#06b6d4' : '#6366f1') : 'var(--border-color)'}`,
                    background: isSelected ? (option.level <= 3 ? 'rgba(6, 182, 212, 0.15)' : 'rgba(99, 102, 241, 0.15)') : 'rgba(255, 255, 255, 0.02)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: isSelected ? '#fff' : 'var(--text-main)' }}>
                      {option.title}
                    </h4>
                    <span className={`badge ${option.level <= 3 ? 'badge-cyan' : 'badge-indigo'}`}>
                      Target: {option.target}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    {option.desc}
                  </p>
                </div>
              );
            })}

          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button className="btn btn-secondary" onClick={() => setCurrentStep(1)}>
              <ArrowLeft size={16} /> Quay Lại Step 1
            </button>
            <button className="btn btn-primary" onClick={() => setCurrentStep(3)}>
              Tiếp Theo: Device Setup <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: SETUP & SOUND CHECK */}
      {currentStep === 3 && (
        <div className="glass-card" style={{ padding: '32px' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Volume2 color="#10b981" size={24} /> Step 3: Setup & Equipment Check (Kiểm Tra Loa & Micro)
          </h2>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '28px', lineHeight: 1.6 }}>
            Trước khi vào phòng thi, hãy đảm bảo tai nghe và microphone của bạn hoạt động rõ ràng để ghi âm bài nói tốt nhất.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
            
            {/* Volume Test */}
            <div className="glass-card" style={{ padding: '24px', textAlign: 'center' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto' }}>
                <Volume2 size={24} color="#10b981" />
              </div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px' }}>1. Kiểm Tra Loa & Tai Nghe</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
                Bấm nghe thử lời chào của giám khảo Ava để điều chỉnh âm lượng vừa nghe.
              </p>
              <button className="btn btn-secondary" onClick={playAvaAudioTest} style={{ width: '100%' }}>
                <Volume2 size={16} /> Phát Âm Thanh Mẫu Giám Sát Ava
              </button>
              {volumeTested && (
                <div style={{ marginTop: '12px', fontSize: '0.85rem', color: '#10b981', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                  <CheckCircle2 size={16} /> Đã nghe thử âm thanh tốt
                </div>
              )}
            </div>

            {/* Mic Test */}
            <div className="glass-card" style={{ padding: '24px', textAlign: 'center' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto' }}>
                <Mic size={24} color="#818cf8" />
              </div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px' }}>2. Thử Thu Âm Micro (5s)</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
                Nói một câu ngắn vào Micro để kiểm tra chất lượng thu âm.
              </p>
              <button className="btn btn-accent" onClick={startMicTest} disabled={isTestRecording} style={{ width: '100%' }}>
                {isTestRecording ? <Loader2 className="animate-spin" size={16} /> : <Mic size={16} />}
                {isTestRecording ? ' Đang thu âm thử 5 giây...' : ' Thử Thu Âm Micro'}
              </button>

              {testAudioUrl && !isTestRecording && (
                <div style={{ marginTop: '16px' }}>
                  <audio src={testAudioUrl} controls style={{ width: '100%' }} />
                </div>
              )}
            </div>

          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button className="btn btn-secondary" onClick={() => setCurrentStep(2)}>
              <ArrowLeft size={16} /> Quay Lại Step 2
            </button>
            <button className="btn btn-primary" onClick={() => setCurrentStep(4)}>
              Tiếp Theo: Sample Question <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: SAMPLE QUESTION */}
      {currentStep === 4 && (
        <div className="glass-card" style={{ padding: '32px' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <HelpCircle color="#f43f5e" size={24} /> Step 4: Sample Question (Câu Hỏi Thử Nghiệm Giúp Làm Quen Nút Thi)
          </h2>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '24px', lineHeight: 1.6 }}>
            Thực hành thử 1 câu hỏi mẫu để làm quen với đồng hồ đếm ngược 5s suy nghĩ và nút nộp bài thi trước khi bắt đầu bài thi thật:
          </p>

          <div className="glass-card" style={{ padding: '24px', textAlign: 'center', marginBottom: '24px', background: 'rgba(15, 23, 42, 0.6)' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#818cf8', marginBottom: '8px' }}>
              SAMPLE QUESTION:
            </div>
            <p style={{ fontSize: '1.1rem', fontWeight: 600, color: '#fff', marginBottom: '16px', lineHeight: 1.5 }}>
              "Let's practice before the test. Tell me about your favorite season of the year and explain why you like it."
            </p>

            {samplePhase === 'IDLE' && (
              <button className="btn btn-primary" onClick={startSamplePractice}>
                <Play size={16} /> Thử Nhấn Bắt Đầu Trả Lời
              </button>
            )}

            {samplePhase === 'THINKING' && (
              <div style={{ color: 'var(--warning)', fontWeight: 700, fontSize: '1.1rem' }}>
                <Clock size={18} style={{ display: 'inline', marginRight: '6px' }} />
                Thời gian chuẩn bị: {sampleThinkingTimer}s
              </div>
            )}

            {samplePhase === 'RECORDING' && (
              <div>
                <div style={{ color: '#f43f5e', fontWeight: 700, fontSize: '1.1rem', marginBottom: '16px' }} className="pulse-animation">
                  <Mic size={18} style={{ display: 'inline', marginRight: '6px' }} /> Đang thu âm câu trả lời thử...
                </div>
                <button className="btn btn-accent" onClick={stopSampleRecording}>
                  <Square size={16} /> Dừng Thu Âm Mẫu
                </button>
              </div>
            )}

            {samplePhase === 'DONE' && sampleAudioUrl && (
              <div>
                <div style={{ color: '#10b981', fontWeight: 700, marginBottom: '12px' }}>
                  <CheckCircle2 size={18} style={{ display: 'inline', marginRight: '6px' }} /> Đã thu âm thử thành công!
                </div>
                <audio src={sampleAudioUrl} controls style={{ width: '100%', maxWidth: '400px', margin: '0 auto' }} />
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button className="btn btn-secondary" onClick={() => setCurrentStep(3)}>
              <ArrowLeft size={16} /> Quay Lại Step 3
            </button>
            <button className="btn btn-primary" onClick={() => setCurrentStep(5)}>
              Tiếp Theo: Begin Test <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: BEGIN TEST */}
      {currentStep === 5 && (
        <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px auto', boxShadow: '0 0 25px rgba(99, 102, 241, 0.6)' }}>
            <Play size={32} color="#fff" />
          </div>

          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '12px' }}>
            Step 5: Bắt Đầu Bài Thi Chính Thức OPIc
          </h2>

          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '650px', margin: '0 auto 32px auto', lineHeight: 1.6 }}>
            Bạn đã hoàn tất tất cả các bước khảo sát cá nhân, tự đánh giá trình độ và kiểm tra thiết bị. Hệ thống sẽ khởi tạo bộ câu hỏi thi OPIc chuẩn hóa dành riêng cho bạn!
          </p>

          {/* Configuration Summary Card */}
          <div className="glass-card" style={{ padding: '24px', maxWidth: '600px', margin: '0 auto 36px auto', textAlign: 'left', background: 'rgba(15, 23, 42, 0.6)' }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#818cf8', marginBottom: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
              TÓM TẮT THÔNG TIN ĐỀ THI:
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.9rem' }}>
              <div><b>Mục tiêu cấp độ:</b> {targetLevel}</div>
              <div><b>Self Level:</b> Level {selfAssessmentLevel}</div>
              <div><b>Số câu hỏi:</b> {targetLevel === 'IH-AL' ? '15 Câu' : '12 Câu'}</div>
              <div><b>Chủ đề Survey:</b> {selectedTopics.length} đã chọn</div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
            <button className="btn btn-secondary" onClick={() => setCurrentStep(4)}>
              <ArrowLeft size={16} /> Quay Lại
            </button>
            <button
              className="btn btn-primary pulse-animation"
              onClick={handleFinalBeginExam}
              disabled={generating}
              style={{ padding: '16px 44px', fontSize: '1.15rem' }}
            >
              {generating ? (
                <>
                  <Loader2 size={20} className="animate-spin" /> Đang Tạo Đề Thi OPIc Từ MySQL...
                </>
              ) : (
                <>
                  <Play size={22} /> Khởi Tạo & Bắt Đầu Làm Bài Thi OPIc <ArrowRight size={20} />
                </>
              )}
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
