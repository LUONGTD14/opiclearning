import random
from django.utils import timezone
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from opic_app.models import TargetLevel, Topic, Question, ExamSession, ExamAnswer
from opic_app.serializers import (
    TargetLevelSerializer, TopicSerializer, QuestionSerializer,
    ExamSessionSerializer, ExamAnswerSerializer, ExamGenerateRequestSerializer
)


class TargetLevelListView(APIView):
    def get(self, request):
        levels = TargetLevel.objects.all()
        serializer = TargetLevelSerializer(levels, many=True)
        return Response(serializer.data)


class SurveyTopicsView(APIView):
    def get(self, request):
        level_code = request.query_params.get('level', 'IL-IM')
        try:
            target_level = TargetLevel.objects.get(code=level_code)
        except TargetLevel.DoesNotExist:
            target_level = TargetLevel.objects.first()

        survey_topics = Topic.objects.filter(target_level=target_level, category='Survey').values_list('name', flat=True).distinct()
        random_topics = Topic.objects.filter(target_level=target_level, category='Random').values_list('name', flat=True).distinct()

        return Response({
            'target_level': target_level.code if target_level else level_code,
            'survey_topics': list(survey_topics),
            'random_topics': list(random_topics)
        })


class GenerateExamView(APIView):
    def post(self, request):
        serializer = ExamGenerateRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        level_code = serializer.validated_data.get('target_level', 'IL-IM')
        selected_survey_topics = serializer.validated_data.get('survey_topics', [])

        try:
            target_level = TargetLevel.objects.get(code=level_code)
        except TargetLevel.DoesNotExist:
            target_level = TargetLevel.objects.filter(code='IL-IM').first()
            level_code = 'IL-IM'

        # Create new session
        session = ExamSession.objects.create(
            target_level=level_code,
            survey_selections=selected_survey_topics,
            status='IN_PROGRESS'
        )

        selected_questions = []

        # 1. Question 1: Self Introduction
        intro_q = Question.objects.filter(question_text__icontains='myself').first()
        if not intro_q:
            # Fallback introduction question
            intro_topic, _ = Topic.objects.get_or_create(
                target_level=target_level,
                category='General',
                name='Self Introduction'
            )
            intro_q, _ = Question.objects.get_or_create(
                topic=intro_topic,
                question_number=1,
                defaults={
                    'question_type': 'General',
                    'question_text': "Let's start the interview now. Tell me a little bit about yourself."
                }
            )
        selected_questions.append(intro_q)

        # 2. Questions 2-4: Combo-3 from Survey Topic 1
        survey_topics_qs = Topic.objects.filter(target_level=target_level, category='Survey')
        matching_survey_topics = list(survey_topics_qs.filter(name__in=selected_survey_topics)) if selected_survey_topics else []
        
        if not matching_survey_topics:
            matching_survey_topics = list(survey_topics_qs)

        used_topic_names = set()

        if matching_survey_topics:
            topic1 = random.choice(matching_survey_topics)
            used_topic_names.add(topic1.name)
            t1_qs = list(Question.objects.filter(topic=topic1, question_type='Combo-3')[:3])
            selected_questions.extend(t1_qs)

        # 3. Questions 5-7: Combo-3 from Survey Topic 2 or Random Topic
        survey2_candidates = [t for t in matching_survey_topics if t.name not in used_topic_names]
        if survey2_candidates:
            topic2 = random.choice(survey2_candidates)
        else:
            random_candidates = list(Topic.objects.filter(target_level=target_level, category='Random'))
            topic2 = random.choice(random_candidates) if random_candidates else None

        if topic2:
            used_topic_names.add(topic2.name)
            t2_qs = list(Question.objects.filter(topic=topic2, question_type='Combo-3')[:3])
            selected_questions.extend(t2_qs)

        # 4. Questions 8-10: Combo-3 from Random Topic
        random_topics_qs = list(Topic.objects.filter(target_level=target_level, category='Random').exclude(name__in=used_topic_names))
        if random_topics_qs:
            topic3 = random.choice(random_topics_qs)
            used_topic_names.add(topic3.name)
            t3_qs = list(Question.objects.filter(topic=topic3, question_type='Combo-3')[:3])
            selected_questions.extend(t3_qs)

        # 5. Questions 11-13: Role-Play Combo (3 questions)
        roleplay_topics = list(Topic.objects.filter(target_level=target_level, questions__question_type='Role-plays').distinct())
        if roleplay_topics:
            rp_topic = random.choice(roleplay_topics)
            used_topic_names.add(rp_topic.name)
            rp_qs = list(Question.objects.filter(topic=rp_topic, question_type='Role-plays')[:3])
            selected_questions.extend(rp_qs)

        # 6. Questions 14-15 (if IH-AL or IM-IH): Combo-2 Advanced questions
        if level_code in ['IH-AL', 'IM-IH']:
            combo2_qs_list = list(Question.objects.filter(question_type='Combo-2'))
            if len(combo2_qs_list) >= 2:
                selected_questions.extend(random.sample(combo2_qs_list, 2))

        # Format questions response
        serialized_questions = QuestionSerializer(selected_questions, many=True).data

        return Response({
            'session_id': session.session_id,
            'target_level': session.target_level,
            'total_questions': len(selected_questions),
            'questions': serialized_questions
        }, status=status.HTTP_201_CREATED)


class SubmitAnswerView(APIView):
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request, session_id):
        try:
            session = ExamSession.objects.get(session_id=session_id)
        except ExamSession.DoesNotExist:
            return Response({'error': 'Exam session not found'}, status=status.HTTP_404_NOT_FOUND)

        question_id = request.data.get('question_id')
        question_order = request.data.get('question_order', 1)
        audio_file = request.FILES.get('audio')
        transcript = request.data.get('transcript', '')
        duration_seconds = float(request.data.get('duration_seconds', 0.0))

        try:
            question = Question.objects.get(id=question_id)
        except Question.DoesNotExist:
            return Response({'error': 'Question not found'}, status=status.HTTP_404_NOT_FOUND)

        # Calculate basic metrics
        words = transcript.strip().split() if transcript else []
        word_count = len(words)
        wpm = (word_count / (duration_seconds / 60.0)) if duration_seconds > 0 else 0.0

        # AI Feedback Simulation / Heuristics
        feedback = {
            'fluency_score': min(100, int(wpm * 0.85)) if wpm > 0 else 70,
            'word_count': word_count,
            'wpm': round(wpm, 1),
            'speech_duration': round(duration_seconds, 1),
            'feedback_notes': [],
            'grammatical_tips': [],
        }

        if word_count < 30:
            feedback['feedback_notes'].append("Khuyên dùng: Nên mở rộng câu trả lời với nhiều chi tiết và ví dụ hơn.")
        else:
            feedback['feedback_notes'].append("Tốt: Câu trả lời có độ dài và vốn từ phong phú.")

        if wpm < 80:
            feedback['feedback_notes'].append("Nhịp độ: Hãy giữ tốc độ nói lưu khoát hơn, hạn chế ngập ngừng.")
        elif wpm > 150:
            feedback['feedback_notes'].append("Tốc độ: Bạn nói rất nhanh, chú ý phát âm rõ ràng các âm cuối.")
        else:
            feedback['feedback_notes'].append("Tốt: Tốc độ nói của bạn rất tự nhiên và phát âm chuẩn.")

        answer, created = ExamAnswer.objects.update_or_create(
            session=session,
            question_order=question_order,
            defaults={
                'question': question,
                'audio_file': audio_file,
                'transcript': transcript,
                'duration_seconds': duration_seconds,
                'word_count': word_count,
                'wpm': round(wpm, 1),
                'ai_feedback': feedback
            }
        )

        # Check if session completed
        answers_count = session.answers.count()
        if answers_count >= 12:
            session.status = 'COMPLETED'
            session.completed_at = timezone.now()
            # Estimate OPIc score based on average WPM & duration
            avg_wpm = sum(a.wpm for a in session.answers.all()) / answers_count
            if session.target_level in ['IH-AL', 'IM-IH']:
                if avg_wpm > 120:
                    session.estimated_score = 'AL'
                elif avg_wpm > 100:
                    session.estimated_score = 'IH'
                else:
                    session.estimated_score = 'IM3'
            else:
                if avg_wpm > 110:
                    session.estimated_score = 'IM3'
                elif avg_wpm > 90:
                    session.estimated_score = 'IM2'
                elif avg_wpm > 70:
                    session.estimated_score = 'IM1'
                else:
                    session.estimated_score = 'IL'
            session.save()

        return Response({
            'message': 'Answer submitted successfully',
            'answer': ExamAnswerSerializer(answer).data,
            'session_status': session.status,
            'estimated_score': session.estimated_score
        })


class ExamSessionDetailView(APIView):
    def get(self, request, session_id):
        try:
            session = ExamSession.objects.get(session_id=session_id)
        except ExamSession.DoesNotExist:
            return Response({'error': 'Exam session not found'}, status=status.HTTP_404_NOT_FOUND)

        serializer = ExamSessionSerializer(session)
        return Response(serializer.data)


class ExamSessionHistoryView(APIView):
    def get(self, request):
        sessions = ExamSession.objects.all().order_by('-created_at')[:20]
        serializer = ExamSessionSerializer(sessions, many=True)
        return Response(serializer.data)
