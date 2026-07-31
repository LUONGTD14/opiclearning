from rest_framework import serializers
from opic_app.models import TargetLevel, Topic, Question, ExamSession, ExamAnswer


class TargetLevelSerializer(serializers.ModelSerializer):
    class Meta:
        model = TargetLevel
        fields = ['id', 'code', 'name', 'description']


class TopicSerializer(serializers.ModelSerializer):
    target_level_code = serializers.CharField(source='target_level.code', read_only=True)

    class Meta:
        model = Topic
        fields = ['id', 'target_level', 'target_level_code', 'category', 'part_num', 'chapter_num', 'name']


class QuestionSerializer(serializers.ModelSerializer):
    topic_name = serializers.CharField(source='topic.name', read_only=True)
    category = serializers.CharField(source='topic.category', read_only=True)
    target_level = serializers.CharField(source='topic.target_level.code', read_only=True)

    class Meta:
        model = Question
        fields = [
            'id', 'topic', 'topic_name', 'category', 'target_level',
            'question_number', 'question_type', 'question_text',
            'q_position_num', 'combo_num'
        ]


class ExamAnswerSerializer(serializers.ModelSerializer):
    question_details = QuestionSerializer(source='question', read_only=True)

    class Meta:
        model = ExamAnswer
        fields = [
            'id', 'question', 'question_order', 'question_details',
            'audio_file', 'transcript', 'duration_seconds', 'word_count',
            'wpm', 'ai_feedback', 'created_at'
        ]


class ExamSessionSerializer(serializers.ModelSerializer):
    answers = ExamAnswerSerializer(many=True, read_only=True)

    class Meta:
        model = ExamSession
        fields = [
            'session_id', 'target_level', 'survey_selections',
            'status', 'created_at', 'completed_at', 'estimated_score',
            'answers'
        ]


class ExamGenerateRequestSerializer(serializers.Serializer):
    target_level = serializers.CharField(max_length=20, default='IL-IM')
    survey_topics = serializers.ListField(
        child=serializers.CharField(max_length=100),
        required=False,
        default=list
    )
