import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import {
  Layers, Sliders, Volume2, Mic, HelpCircle, Play, CheckCircle2,
  ArrowLeft, ArrowRight, Loader2, Square, Check, Clock, Briefcase, GraduationCap, Home, Heart, Globe, AlertTriangle
} from 'lucide-react';

interface SurveyPageProps {
  initialLevel: string;
  onExamCreated: (sessionId: string) => void;
  onBackHome: () => void;
}

export const SurveyPage: React.FC<SurveyPageProps> = ({ initialLevel, onExamCreated, onBackHome }) => {
  // Stepper State: 1 = Survey, 2 = Self-Assessment, 3 = Setup, 4 = Sample Question, 5 = Begin Test
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Background Survey Sub-sections (1 to 5)
  const [surveySubSection, setSurveySubSection] = useState<number>(1);

  // Step 1 Form Data (Part 1 to 3)
  const [occupation, setOccupation] = useState<string>('Kinh doanh/ Công ty');
  const [isWorking, setIsWorking] = useState<string>('Có');
  const [workExperience, setWorkExperience] = useState<string>('Đây không phải là việc làm đầu tiên của tôi. Tôi đã có kinh nghiệm làm việc từ trước.');
  const [isManager, setIsManager] = useState<string>('Không');

  const [isStudying, setIsStudying] = useState<string>('Không');
  const [educationLevel, setEducationLevel] = useState<string>('Cao học hoặc đại học để lấy bằng cấp');

  const [housingType, setHousingType] = useState<string>('Tôi sống với gia đình trong một căn nhà hoặc căn hộ');

  // Selected topics list for backend question generator
  const [selectedTopics, setSelectedTopics] = useState<string[]>([
    'Work', 'Housing', 'Movies', 'Music', 'Parks', 'Walking', 'Domestic trips'
  ]);

  // Section 4 Selections
  const [selectedLeisureItems, setSelectedLeisureItems] = useState<string[]>([
    'đi xem phim', 'đi nghe ca nhạc', 'đi chơi ở công viên'
  ]);

  const [selectedSportsItems, setSelectedSportsItems] = useState<string[]>([
    'đi bộ', 'bơi lội'
  ]);

  const [selectedTravelItems, setSelectedTravelItems] = useState<string[]>([
    'đi nghỉ mát trong nước'
  ]);

  // Section 5 Selections
  const [selectedSocialTopics, setSelectedSocialTopics] = useState<string[]>([
    'Văn hóa và Xã hội', 'Giao tiếp, Phương tiện liên lạc'
  ]);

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

  // Total items selected in Section 4 (Minimum 6 required)
  const section4TotalSelected = selectedLeisureItems.length + selectedSportsItems.length + selectedTravelItems.length;

  // Part 4(1): Leisure & Hobbies (Full 15 items)
  const leisureOptions = [
    { label: 'đi xem phim', topic: 'Movies' },
    { label: 'đi chơi ở câu lạc bộ/hộp đêm (nightclubs)', topic: 'Bars' },
    { label: 'đi xem kịch', topic: 'Gatherings' },
    { label: 'đi nghe ca nhạc', topic: 'Music' },
    { label: 'đi viện bảo tàng', topic: 'Gatherings' },
    { label: 'đi chơi ở công viên', topic: 'Parks' },
    { label: 'đi cắm trại', topic: 'Parks' },
    { label: 'đi chơi ở biển', topic: 'Beaches' },
    { label: 'xem các môn thể thao chuyên nghiệp', topic: 'Health' },
    { label: 'xem con em của bạn chơi thể thao', topic: 'Health' },
    { label: 'huấn luyện các môn thể thao', topic: 'Health' },
    { label: 'chơi trò chơi một mình (bài, trò chơi video, vv)', topic: 'Gatherings' },
    { label: 'chơi trò chơi với người lớn (bài, bi-da, hộp trò chơi board games, vv)', topic: 'Gatherings' },
    { label: 'chơi trò chơi với trẻ em (bài, hộp trò chơi board games, vv)', topic: 'Gatherings' },
    { label: 'giúp con em làm bài', topic: 'Gatherings' },
  ];

  // Part 4(2): Sports & Physical Activities (Full 32 items)
  const sportsOptions = [
    { label: 'chơi bóng rổ', topic: 'Health' },
    { label: 'chơi bóng chày/ bóng mềm (baseball/softball)', topic: 'Health' },
    { label: 'chơi bóng đá', topic: 'Health' },
    { label: 'chơi bóng bầu dục (football)', topic: 'Health' },
    { label: 'chơi bóng bầu dục kiểu Anh (rugby)', topic: 'Health' },
    { label: 'chơi khúc côn cầu trên băng (ice hockey)', topic: 'Health' },
    { label: 'chơi khúc côn cầu trên đất (field hockey)', topic: 'Health' },
    { label: 'chơi tường cầu (cricket)', topic: 'Health' },
    { label: 'chơi gôn (golf)', topic: 'Health' },
    { label: 'chơi bóng chuyền (volleyball)', topic: 'Health' },
    { label: 'chơi quần vợt (tennis)', topic: 'Health' },
    { label: 'chơi cầu lông (badminton)', topic: 'Health' },
    { label: 'chơi bóng bàn (table tennis)', topic: 'Health' },
    { label: 'bơi lội', topic: 'Beaches' },
    { label: 'đi xe đạp', topic: 'Walking' },
    { label: 'chạy xe mô tô', topic: 'Health' },
    { label: 'lặn dưới biển với bình dưỡng khí (scuba)/ lặn dưới nước với ống thở (snorkel)', topic: 'Beaches' },
    { label: 'trượt tuyết/ trượt tuyết bằng ván (snowboard)', topic: 'Health' },
    { label: 'lướt nước (waterski)', topic: 'Beaches' },
    { label: 'trượt băng (ice skate)', topic: 'Health' },
    { label: 'trượt đất bằng patin một hàng (inline skate)', topic: 'Health' },
    { label: 'cưỡi ngựa', topic: 'Health' },
    { label: 'chạy bộ chậm (jogging)', topic: 'Walking' },
    { label: 'đi bộ', topic: 'Walking' },
    { label: 'học võ', topic: 'Health' },
    { label: 'tập yoga', topic: 'Health' },
    { label: 'leo núi (hiking/ trekking)', topic: 'Parks' },
    { label: 'đi câu cá', topic: 'Beaches' },
    { label: 'đi chơi trên tàu, lái tàu (boating)', topic: 'Beaches' },
    { label: 'đi đến câu lạc bộ thể thao hoặc phòng tập thể dục (gym)', topic: 'Health' },
    { label: 'tập thể dục', topic: 'Health' },
    { label: 'không chơi thể thao hoặc làm hoạt động thể chất', topic: 'Health' },
  ];

  // Part 4(3): Travel & Business Trips
  const travelOptions = [
    { label: 'đi nghỉ mát trong nước', topic: 'Domestic trips' },
    { label: 'đi nghỉ mát ở nước ngoài', topic: 'Overseas trips' },
    { label: 'nghỉ mát tại nhà', topic: 'Vacations at home' },
    { label: 'đi công tác trong nước', topic: 'Domestic trips' },
    { label: 'đi công tác ngoài nước', topic: 'Overseas trips' },
  ];

  // Part 5: Social Discussion Topics
  const socialDiscussionTopics = [
    'Vấn đề Môi trường (Environmental issues)',
    'Vấn đề Nhân quyền (Human rights)',
    'Nơi làm việc Toàn cầu (Global workplace)',
    'Văn hóa và Xã hội (Culture & Society)',
    'Giao tiếp, Phương tiện liên lạc (Communication & Media)'
  ];

  const toggleLeisureItem = (itemLabel: string, topicName: string) => {
    if (selectedLeisureItems.includes(itemLabel)) {
      setSelectedLeisureItems(selectedLeisureItems.filter((i) => i !== itemLabel));
    } else {
      setSelectedLeisureItems([...selectedLeisureItems, itemLabel]);
      if (!selectedTopics.includes(topicName)) {
        setSelectedTopics([...selectedTopics, topicName]);
      }
    }
  };

  const toggleSportsItem = (itemLabel: string, topicName: string) => {
    if (selectedSportsItems.includes(itemLabel)) {
      setSelectedSportsItems(selectedSportsItems.filter((i) => i !== itemLabel));
    } else {
      setSelectedSportsItems([...selectedSportsItems, itemLabel]);
      if (!selectedTopics.includes(topicName)) {
        setSelectedTopics([...selectedTopics, topicName]);
      }
    }
  };

  const toggleTravelItem = (itemLabel: string, topicName: string) => {
    if (selectedTravelItems.includes(itemLabel)) {
      setSelectedTravelItems(selectedTravelItems.filter((i) => i !== itemLabel));
    } else {
      setSelectedTravelItems([...selectedTravelItems, itemLabel]);
      if (!selectedTopics.includes(topicName)) {
        setSelectedTopics([...selectedTopics, topicName]);
      }
    }
  };

  const toggleSocialTopic = (topicLabel: string) => {
    if (selectedSocialTopics.includes(topicLabel)) {
      setSelectedSocialTopics(selectedSocialTopics.filter((t) => t !== topicLabel));
    } else {
      setSelectedSocialTopics([...selectedSocialTopics, topicLabel]);
    }
  };

  // Sync targetLevel with Self-Assessment selection (1-2 -> IL-IM; 3-4 -> IM-IH; 5-6 -> IH-AL)
  const handleSelectSelfLevel = (lvl: number) => {
    setSelfAssessmentLevel(lvl);
    if (lvl <= 2) {
      setTargetLevel('IL-IM');
    } else if (lvl <= 4) {
      setTargetLevel('IM-IH');
    } else {
      setTargetLevel('IH-AL');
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

  // Validate Sub-section navigation (Must have >= 6 items in Section 4 before proceeding to Part 5 or Step 2)
  const validateNextSubSection = (targetSub: number) => {
    if (targetSub > 4 && section4TotalSelected < 6) {
      alert(`Vui lòng chọn ít nhất 6 mục trong Phần 4 (Sinh hoạt, Thể thao & Du lịch). Hiện tại bạn mới chọn ${section4TotalSelected} mục.`);
      return;
    }
    setSurveySubSection(targetSub);
  };

  const validateNextStepFromSection1 = () => {
    if (section4TotalSelected < 6) {
      alert(`Vui lòng hoàn tất Phần 4 và chọn ít nhất 6 mục (Sinh hoạt, Thể thao & Du lịch). Hiện tại bạn mới chọn ${section4TotalSelected} mục.`);
      setSurveySubSection(4);
      return;
    }
    setCurrentStep(2);
  };

  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', padding: '24px 16px' }}>
      
      {/* Navigation Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
        <button className="btn btn-secondary" onClick={onBackHome}>
          <ArrowLeft size={16} /> Trang Chủ
        </button>
        <span className="badge badge-cyan">ACTFL OPIc Official Orientation Wizard</span>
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Layers color="#6366f1" size={24} /> Step 1: Background Survey (Thăm Dò Lý Lịch - Phần {surveySubSection} / 5)
            </h2>
            <span className={`badge ${section4TotalSelected >= 6 ? 'badge-cyan' : 'badge-indigo'}`}>
              Phần 4: Đã chọn {section4TotalSelected} / 6 mục
            </span>
          </div>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>
            Trả lời một cách chính xác nhất mà bạn có thể làm. Bài thi OPIc sẽ dựa vào các câu trả lời của bạn để đưa ra chủ đề phù hợp.
          </p>

          {/* Sub-section Navigation Tabs */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '28px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', flexWrap: 'wrap' }}>
            {[
              { id: 1, name: 'Phần 1: Công việc (1/5)', icon: Briefcase },
              { id: 2, name: 'Phần 2: Học vấn (2/5)', icon: GraduationCap },
              { id: 3, name: 'Phần 3: Nơi ở (3/5)', icon: Home },
              { id: 4, name: 'Phần 4: Giải trí, Thể thao & Du lịch (4/5)', icon: Heart },
              { id: 5, name: 'Phần 5: Đề tài thảo luận xã hội (5/5)', icon: Globe },
            ].map((sub) => {
              const IconComponent = sub.icon;
              const isCurrent = surveySubSection === sub.id;
              return (
                <button
                  key={sub.id}
                  className={`btn ${isCurrent ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => validateNextSubSection(sub.id)}
                  style={{ fontSize: '0.82rem', padding: '8px 14px' }}
                >
                  <IconComponent size={14} /> {sub.name}
                </button>
              );
            })}
          </div>

          {/* Sub-Section 1: Work */}
          {surveySubSection === 1 && (
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px', color: '#818cf8' }}>
                Phần 1 trên 5: Công việc & Kinh nghiệm làm việc
              </h3>
              
              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontWeight: 600, display: 'block', marginBottom: '8px' }}>1. Ngành nào mô tả tốt nhất công việc của bạn?</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  {['Kinh doanh/ Công ty', 'Kinh doanh tại nhà', 'Giáo viên', 'Không có kinh nghiệm làm việc'].map((opt) => (
                    <div
                      key={opt}
                      onClick={() => setOccupation(opt)}
                      style={{
                        padding: '12px 16px',
                        borderRadius: '8px',
                        border: `1px solid ${occupation === opt ? '#6366f1' : 'var(--border-color)'}`,
                        background: occupation === opt ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255,255,255,0.02)',
                        cursor: 'pointer'
                      }}
                    >
                      {opt}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontWeight: 600, display: 'block', marginBottom: '8px' }}>1.1 Hiện tại bạn có làm việc không?</label>
                <div style={{ display: 'flex', gap: '16px' }}>
                  {['Có', 'Không'].map((opt) => (
                    <div
                      key={opt}
                      onClick={() => setIsWorking(opt)}
                      style={{
                        padding: '10px 24px',
                        borderRadius: '8px',
                        border: `1px solid ${isWorking === opt ? '#6366f1' : 'var(--border-color)'}`,
                        background: isWorking === opt ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255,255,255,0.02)',
                        cursor: 'pointer'
                      }}
                    >
                      {opt}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontWeight: 600, display: 'block', marginBottom: '8px' }}>1.1.1 Câu nào mô tả tốt nhất kinh nghiệm làm việc của bạn?</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {[
                    'Đây là việc làm đầu tiên của tôi. Tôi mới đi làm dưới 2 tháng.',
                    'Đây là việc làm đầu tiên của tôi. Tôi đã đi làm trên 2 tháng.',
                    'Đây không phải là việc làm đầu tiên của tôi. Tôi đã có kinh nghiệm làm việc từ trước.'
                  ].map((opt) => (
                    <div
                      key={opt}
                      onClick={() => setWorkExperience(opt)}
                      style={{
                        padding: '12px 16px',
                        borderRadius: '8px',
                        border: `1px solid ${workExperience === opt ? '#6366f1' : 'var(--border-color)'}`,
                        background: workExperience === opt ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255,255,255,0.02)',
                        cursor: 'pointer'
                      }}
                    >
                      {opt}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontWeight: 600, display: 'block', marginBottom: '8px' }}>1.1.1.1 Bạn có phải là một viên quản lý/ giám đốc giám sát việc làm của người khác không?</label>
                <div style={{ display: 'flex', gap: '16px' }}>
                  {['Có', 'Không'].map((opt) => (
                    <div
                      key={opt}
                      onClick={() => setIsManager(opt)}
                      style={{
                        padding: '10px 24px',
                        borderRadius: '8px',
                        border: `1px solid ${isManager === opt ? '#6366f1' : 'var(--border-color)'}`,
                        background: isManager === opt ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255,255,255,0.02)',
                        cursor: 'pointer'
                      }}
                    >
                      {opt}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Sub-Section 2: Education */}
          {surveySubSection === 2 && (
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px', color: '#818cf8' }}>
                Phần 2 trên 5: Trình độ học vấn
              </h3>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontWeight: 600, display: 'block', marginBottom: '8px' }}>2. Hiện tại bạn có đi học không?</label>
                <div style={{ display: 'flex', gap: '16px' }}>
                  {['Có, toàn thời gian hoặc bán thời gian (Part-time)', 'Không'].map((opt) => (
                    <div
                      key={opt}
                      onClick={() => setIsStudying(opt)}
                      style={{
                        padding: '10px 24px',
                        borderRadius: '8px',
                        border: `1px solid ${isStudying === opt ? '#6366f1' : 'var(--border-color)'}`,
                        background: isStudying === opt ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255,255,255,0.02)',
                        cursor: 'pointer'
                      }}
                    >
                      {opt}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontWeight: 600, display: 'block', marginBottom: '8px' }}>2.1 Loại nào mô tả đúng nhất trình độ học vấn của bạn?</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  {[
                    'Cao học hoặc đại học để lấy bằng cấp',
                    'Tu nghiệp để nâng cao các kỹ năng chuyên môn',
                    'Lớp ngoại ngữ',
                    'Đã hơn 5 năm từ ngày tôi lấy lớp học'
                  ].map((opt) => (
                    <div
                      key={opt}
                      onClick={() => setEducationLevel(opt)}
                      style={{
                        padding: '12px 16px',
                        borderRadius: '8px',
                        border: `1px solid ${educationLevel === opt ? '#6366f1' : 'var(--border-color)'}`,
                        background: educationLevel === opt ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255,255,255,0.02)',
                        cursor: 'pointer'
                      }}
                    >
                      {opt}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Sub-Section 3: Housing */}
          {surveySubSection === 3 && (
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px', color: '#818cf8' }}>
                Phần 3 trên 5: Nơi ở hiện tại
              </h3>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontWeight: 600, display: 'block', marginBottom: '12px' }}>3. Bạn đang sống ở đâu?</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {[
                    'Tôi sống một mình trong một căn nhà hoặc căn hộ',
                    'Tôi sống với những người không thuộc gia đình trong một căn nhà hoặc căn hộ',
                    'Tôi sống với gia đình trong một căn nhà hoặc căn hộ',
                    'Tôi sống trong nội trú ở trường',
                    'Tôi sống trong trại lính'
                  ].map((opt) => (
                    <div
                      key={opt}
                      onClick={() => setHousingType(opt)}
                      style={{
                        padding: '14px 18px',
                        borderRadius: '8px',
                        border: `1px solid ${housingType === opt ? '#6366f1' : 'var(--border-color)'}`,
                        background: housingType === opt ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255,255,255,0.02)',
                        cursor: 'pointer'
                      }}
                    >
                      {opt}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Sub-Section 4: Leisure, Sports & Travel */}
          {surveySubSection === 4 && (
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '12px', color: '#818cf8' }}>
                Phần 4 trên 5: Sinh hoạt giải trí, Thể thao & Du lịch
              </h3>

              {/* Requirement Rule Banner */}
              <div style={{
                padding: '14px 18px',
                borderRadius: '10px',
                background: section4TotalSelected >= 6 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                border: `1px solid ${section4TotalSelected >= 6 ? '#10b981' : '#ef4444'}`,
                color: section4TotalSelected >= 6 ? '#34d399' : '#f87171',
                fontWeight: 600,
                fontSize: '0.92rem',
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {section4TotalSelected >= 6 ? <CheckCircle2 size={20} /> : <AlertTriangle size={20} />}
                  <span>
                    Vui lòng chọn ít nhất sáu (6) mục từ trong các phần Sinh hoạt, Thể thao, và Du lịch bên dưới.
                  </span>
                </div>
                <span className="badge" style={{
                  backgroundColor: section4TotalSelected >= 6 ? '#10b981' : '#ef4444',
                  color: '#fff',
                  fontSize: '0.85rem'
                }}>
                  Đã chọn: {section4TotalSelected} / 6 mục
                </span>
              </div>
              
              {/* 4(1) Leisure Hobbies */}
              <div style={{ marginBottom: '28px' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '12px', color: '#06b6d4' }}>
                  4(1) Bạn có những sinh hoạt hoặc tiêu khiển ưa thích nào?
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '10px' }}>
                  {leisureOptions.map((opt) => {
                    const isSelected = selectedLeisureItems.includes(opt.label);
                    return (
                      <div
                        key={opt.label}
                        onClick={() => toggleLeisureItem(opt.label, opt.topic)}
                        style={{
                          padding: '12px 14px',
                          borderRadius: '8px',
                          border: `1.5px solid ${isSelected ? '#6366f1' : 'var(--border-color)'}`,
                          background: isSelected ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255, 255, 255, 0.02)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: '0.85rem'
                        }}
                      >
                        <span>{opt.label}</span>
                        {isSelected && <CheckCircle2 size={16} color="#818cf8" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4(2) Sports & Physical Activities */}
              <div style={{ marginBottom: '28px' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '12px', color: '#06b6d4' }}>
                  4(2) Bạn tham gia những môn thể thao hay hoạt động thể chất nào?
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '10px' }}>
                  {sportsOptions.map((opt) => {
                    const isSelected = selectedSportsItems.includes(opt.label);
                    return (
                      <div
                        key={opt.label}
                        onClick={() => toggleSportsItem(opt.label, opt.topic)}
                        style={{
                          padding: '12px 14px',
                          borderRadius: '8px',
                          border: `1.5px solid ${isSelected ? '#06b6d4' : 'var(--border-color)'}`,
                          background: isSelected ? 'rgba(6, 182, 212, 0.2)' : 'rgba(255, 255, 255, 0.02)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: '0.85rem'
                        }}
                      >
                        <span>{opt.label}</span>
                        {isSelected && <CheckCircle2 size={16} color="#22d3ee" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4(3) Travel & Trips */}
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '12px', color: '#06b6d4' }}>
                  4(3) Bạn hay đi du lịch hoặc nghỉ mát như thế nào?
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '10px' }}>
                  {travelOptions.map((opt) => {
                    const isSelected = selectedTravelItems.includes(opt.label);
                    return (
                      <div
                        key={opt.label}
                        onClick={() => toggleTravelItem(opt.label, opt.topic)}
                        style={{
                          padding: '12px 14px',
                          borderRadius: '8px',
                          border: `1.5px solid ${isSelected ? '#10b981' : 'var(--border-color)'}`,
                          background: isSelected ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.02)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: '0.85rem'
                        }}
                      >
                        <span>{opt.label}</span>
                        {isSelected && <CheckCircle2 size={16} color="#34d399" />}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Sub-Section 5: Social Discussion Topics */}
          {surveySubSection === 5 && (
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px', color: '#818cf8' }}>
                Phần 5 trên 5: Các đề tài thảo luận xã hội hứng thú
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                5. Bạn cảm thấy đề tài nào hứng thú để thảo luận? (Vui lòng chọn ít nhất 3 đề tài):
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {socialDiscussionTopics.map((topicItem) => {
                  const isSelected = selectedSocialTopics.includes(topicItem);
                  return (
                    <div
                      key={topicItem}
                      onClick={() => toggleSocialTopic(topicItem)}
                      style={{
                        padding: '16px 20px',
                        borderRadius: '10px',
                        border: `1.5px solid ${isSelected ? '#6366f1' : 'var(--border-color)'}`,
                        background: isSelected ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255, 255, 255, 0.02)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontWeight: isSelected ? 700 : 500
                      }}
                    >
                      <span>{topicItem}</span>
                      {isSelected && <CheckCircle2 size={20} color="#818cf8" />}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 1 Navigation buttons */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px' }}>
            {surveySubSection > 1 ? (
              <button className="btn btn-secondary" onClick={() => setSurveySubSection(surveySubSection - 1)}>
                <ArrowLeft size={16} /> Phần {surveySubSection - 1}
              </button>
            ) : <div />}

            {surveySubSection < 5 ? (
              <button className="btn btn-primary" onClick={() => validateNextSubSection(surveySubSection + 1)}>
                Phần {surveySubSection + 1} <ArrowRight size={16} />
              </button>
            ) : (
              <button className="btn btn-primary" onClick={validateNextStepFromSection1}>
                Tiếp Theo: Step 2 Self-Assessment <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* STEP 2: SELF-ASSESSMENT */}
      {currentStep === 2 && (
        <div className="glass-card" style={{ padding: '32px' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sliders color="#06b6d4" size={24} /> Step 2: Self-Assessment (Tự Đánh Giá Trình Độ)
          </h2>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '24px', lineHeight: 1.6 }}>
            Chọn câu nào mô tả đúng nhất khả năng nói tiếng Anh của bạn. Bài kiểm tra này sẽ dựa vào các câu trả lời của bạn để xây dựng đề thi phù hợp:
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px', marginBottom: '32px' }}>
            
            {[
              {
                level: 1,
                target: 'IL-IM',
                possibleRating: 'NL - IL',
                title: 'Mức 1 (Level 1)',
                desc: 'Tôi chỉ có thể nói vài từ hoặc cụm từ đơn giản (ít hơn 10 từ) bằng tiếng Anh.'
              },
              {
                level: 2,
                target: 'IL-IM',
                possibleRating: 'NL - IL',
                title: 'Mức 2 (Level 2)',
                desc: 'Tôi có thể nói tên những đồ vật căn bản, ngày trong tuần, thức ăn, áo quần, con số, v.v. Không phải lúc nào tôi cũng nói được nguyên câu hoặc hỏi những câu hỏi đơn giản.'
              },
              {
                level: 3,
                target: 'IL-IM',
                possibleRating: 'NL - IH',
                title: 'Mức 3 (Level 3)',
                desc: 'Tôi có thể nói những câu đơn giản với một ít thông tin căn bản về bản thân mình, về công việc, những người và nơi chốn quen thuộc, và việc làm thông thường hàng ngày. Tôi có thể hỏi vài câu hỏi đơn giản.'
              },
              {
                level: 4,
                target: 'IH-AL',
                possibleRating: 'NL - IH',
                title: 'Mức 4 (Level 4)',
                desc: 'Tôi có thể tham gia vào những đối thoại đơn giản về bản thân mình, việc quen làm hàng ngày, việc làm/việc học và sở thích. Tôi có thể nói dễ dàng một loạt câu đơn giản về các đề tài quen thuộc và những việc thông thường hàng ngày. Tôi cũng có thể đặt câu hỏi để có được những gì tôi cần.'
              },
              {
                level: 5,
                target: 'IH-AL',
                possibleRating: 'NL - AL',
                title: 'Mức 5 (Level 5)',
                desc: 'Tôi có thể tham gia vào những đối thoại về những đề tài quen thuộc và các sinh hoạt liên quan đến nhà, việc làm/việc học, sở thích cá nhân và cộng đồng. Tôi có thể nói những câu nói dài có kết nối về những điều đã xảy ra, đang xảy ra và sẽ xảy ra. Tôi có thể giải thích khi được yêu cầu. Tôi có thể ứng phó với các tình huống thông thường, ngay cả khi gặp phải một rắc rối bất ngờ.'
              },
              {
                level: 6,
                target: 'IH-AL',
                possibleRating: 'NL - AL',
                title: 'Mức 6 (Level 6)',
                desc: 'Tôi có thể tự tin tham gia vào bất cứ cuộc đối thoại và/hoặc thảo luận về việc làm/việc học, sở thích cá nhân và những sự kiện hiện tại. Tôi có thể phát biểu lưu khoát, giải thích chi tiết, trình bày các cấu trúc phức tạp và bảo vệ quan điểm một cách thuyết phục.'
              },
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
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: isSelected ? '#fff' : 'var(--text-main)' }}>
                      {option.title}
                    </h4>
                    <span className={`badge ${option.level <= 4 ? 'badge-cyan' : 'badge-indigo'}`}>
                      Khả năng điểm số: {option.possibleRating}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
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
              <div><b>Chủ đề Survey:</b> {section4TotalSelected} mục trong Phần 4</div>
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
