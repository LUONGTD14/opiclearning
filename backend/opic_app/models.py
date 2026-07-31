import uuid
from django.db import models


class TargetLevel(models.Model):
    code = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True, default='')

    def __str__(self):
        return f"{self.code} - {self.name}"


class Topic(models.Model):
    target_level = models.ForeignKey(TargetLevel, on_delete=models.CASCADE, related_name='topics')
    category = models.CharField(max_length=50)  # e.g., 'Survey', 'Random'
    part_num = models.IntegerField(default=1)
    chapter_num = models.IntegerField(default=1)
    name = models.CharField(max_length=150)  # e.g., 'Work', 'Housing'

    class Meta:
        ordering = ['target_level', 'category', 'chapter_num']

    def __str__(self):
        return f"[{self.target_level.code}] [{self.category}] Chap {self.chapter_num}: {self.name}"


class Question(models.Model):
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name='questions')
    question_number = models.IntegerField(default=1)
    question_type = models.CharField(max_length=50)  # 'Combo-3', 'Combo-2', 'Role-plays'
    question_text = models.TextField()
    q_position_num = models.IntegerField(null=True, blank=True)  # e.g. 11, 12, 13
    combo_num = models.IntegerField(null=True, blank=True)

    class Meta:
        ordering = ['topic', 'question_number']

    def __str__(self):
        return f"Q{self.question_number} - {self.topic.name} ({self.question_type})"


class ExamSession(models.Model):
    STATUS_CHOICES = [
        ('IN_PROGRESS', 'In Progress'),
        ('COMPLETED', 'Completed'),
    ]

    session_id = models.CharField(max_length=64, primary_key=True, default=uuid.uuid4)
    target_level = models.CharField(max_length=20, default='IL-IM')
    survey_selections = models.JSONField(default=list, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='IN_PROGRESS')
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    estimated_score = models.CharField(max_length=20, blank=True, null=True)

    def __str__(self):
        return f"Session {self.session_id} [{self.target_level}] ({self.status})"


class ExamAnswer(models.Model):
    session = models.ForeignKey(ExamSession, on_delete=models.CASCADE, related_name='answers')
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name='answers')
    question_order = models.IntegerField(default=1)
    audio_file = models.FileField(upload_to='answers/%Y/%m/%d/', null=True, blank=True)
    transcript = models.TextField(blank=True, default='')
    duration_seconds = models.FloatField(default=0.0)
    word_count = models.IntegerField(default=0)
    wpm = models.FloatField(default=0.0)
    ai_feedback = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['question_order']

    def __str__(self):
        return f"Answer Q{self.question_order} for Session {self.session_id}"
