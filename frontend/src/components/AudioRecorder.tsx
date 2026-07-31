import React, { useState, useEffect, useRef } from 'react';
import { Mic, Square, RefreshCw, Send, Check } from 'lucide-react';

interface AudioRecorderProps {
  onRecordingComplete: (blob: Blob, duration: number) => void;
  disabled?: boolean;
}

export const AudioRecorder: React.FC<AudioRecorderProps> = ({ onRecordingComplete, disabled }) => {
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [hasRecorded, setHasRecorded] = useState<boolean>(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setHasRecorded(true);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => {
          if (prev >= 120) {
            stopRecording();
            return 120;
          }
          return prev + 1;
        });
      }, 1000);

    } catch (err) {
      console.error('Error accessing microphone:', err);
      alert('Không thể kết nối Micro trình duyệt. Vui lòng cho phép quyền truy cập Micro.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
  };

  const resetRecording = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    setHasRecorded(false);
    setRecordingSeconds(0);
  };

  const handleSubmit = () => {
    if (audioBlob) {
      onRecordingComplete(audioBlob, recordingSeconds);
    }
  };

  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="glass-card" style={{ padding: '24px', textAlign: 'center', maxWidth: '650px', margin: '0 auto' }}>
      
      <div style={{ marginBottom: '20px' }}>
        <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: isRecording ? '#f43f5e' : '#22d3ee' }}>
          {formatTime(recordingSeconds)} <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>/ 02:00</span>
        </div>

        {isRecording && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', height: '40px', marginTop: '12px' }}>
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="wave-bar"
                style={{ animationDelay: `${(i % 5) * 0.2}s` }}
              />
            ))}
          </div>
        )}
      </div>

      {audioUrl && !isRecording && (
        <div style={{ marginBottom: '20px' }}>
          <audio src={audioUrl} controls style={{ width: '100%', borderRadius: '12px' }} />
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        {!isRecording && !hasRecorded && (
          <button
            className="btn btn-accent pulse-animation"
            onClick={startRecording}
            disabled={disabled}
            style={{ padding: '14px 32px' }}
          >
            <Mic size={20} /> Bắt Đầu Bật Micro Thu Âm
          </button>
        )}

        {isRecording && (
          <button
            className="btn btn-accent"
            onClick={stopRecording}
            style={{ padding: '14px 32px' }}
          >
            <Square size={20} /> Dừng Thu Âm
          </button>
        )}

        {hasRecorded && !isRecording && (
          <>
            <button className="btn btn-secondary" onClick={resetRecording}>
              <RefreshCw size={16} /> Thu Âm Lại
            </button>
            <button className="btn btn-primary" onClick={handleSubmit}>
              <Send size={16} /> Nộp Câu Trả Lời & Sang Câu Tiếp <Check size={16} />
            </button>
          </>
        )}
      </div>

    </div>
  );
};
