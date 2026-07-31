from django.urls import path
from opic_app.views import (
    TargetLevelListView, SurveyTopicsView, GenerateExamView,
    SubmitAnswerView, ExamSessionDetailView, ExamSessionHistoryView
)

urlpatterns = [
    path('levels/', TargetLevelListView.as_view(), name='target-levels'),
    path('survey-topics/', SurveyTopicsView.as_view(), name='survey-topics'),
    path('exam/generate/', GenerateExamView.as_view(), name='generate-exam'),
    path('exam/<str:session_id>/answer/', SubmitAnswerView.as_view(), name='submit-answer'),
    path('exam/<str:session_id>/', ExamSessionDetailView.as_view(), name='exam-detail'),
    path('history/', ExamSessionHistoryView.as_view(), name='exam-history'),
]
