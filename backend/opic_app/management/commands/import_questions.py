import os
import openpyxl
from django.core.management.base import BaseCommand
from django.conf import settings
from opic_app.models import TargetLevel, Topic, Question


class Command(BaseCommand):
    help = 'Import OPIc questions from Excel file (List câu hỏi.xlsx) into MySQL'

    def add_arguments(self, parser):
        parser.add_argument('--file', type=str, help='Path to Excel file', default=None)

    def handle(self, *args, **options):
        excel_path = options['file']
        if not excel_path:
            # Search in workspace root
            root_dir = settings.BASE_DIR.parent
            for filename in os.listdir(root_dir):
                if 'List' in filename and filename.endswith('.xlsx'):
                    excel_path = os.path.join(root_dir, filename)
                    break
        
        if not excel_path or not os.path.exists(excel_path):
            self.stderr.write(self.style.ERROR(f'Excel file not found at path: {excel_path}'))
            return

        self.stdout.write(self.style.SUCCESS(f'Loading Excel file: {excel_path}'))
        wb = openpyxl.load_workbook(excel_path, data_only=True)

        # 1. Setup Target Levels
        levels_config = [
            ('IL-IM', 'Intermediate Low - Intermediate Mid', 'Mục tiêu điểm số từ Intermediate Low đến Intermediate Mid'),
            ('IH-AL', 'Intermediate High - Advanced Low', 'Mục tiêu điểm số từ Intermediate High đến Advanced Low'),
        ]
        
        target_levels = {}
        for code, name, desc in levels_config:
            tl, _ = TargetLevel.objects.get_or_create(code=code, defaults={'name': name, 'description': desc})
            target_levels[code] = tl

        # Helper to process a questions sheet
        total_questions_imported = 0
        total_topics_imported = 0

        for level_code, sheet_name in [('IL-IM', 'IL-IM'), ('IH-AL', 'IH-AL')]:
            if sheet_name not in wb.sheetnames:
                self.stderr.write(self.style.WARNING(f'Sheet {sheet_name} not found in Excel file!'))
                continue

            self.stdout.write(self.style.MIGRATE_HEADING(f'\n--- Processing Sheet: {sheet_name} ---'))
            target_level = target_levels[level_code]
            ws = wb[sheet_name]
            
            rows = [r for r in ws.iter_rows(values_only=True) if any(cell is not None for cell in r)]
            if not rows:
                continue

            header = rows[0]
            data_rows = rows[1:]

            # Pre-cache topics or create dynamically
            topic_cache = {}

            for r in data_rows:
                # Format: No, Category, Type, Topic, Questions, Q number, Combo
                q_no = r[0]
                category = r[1]
                q_type = r[2]
                topic_name = r[3]
                q_text = r[4]
                q_pos_num = r[5]
                combo_num = r[6]

                if not topic_name or not q_text:
                    continue

                topic_name_str = str(topic_name).strip()
                category_str = str(category).strip() if category else 'General'
                q_type_str = str(q_type).strip() if q_type else 'General'
                q_text_str = str(q_text).strip()

                topic_key = (category_str, topic_name_str)
                if topic_key not in topic_cache:
                    topic_obj, created = Topic.objects.get_or_create(
                        target_level=target_level,
                        category=category_str,
                        name=topic_name_str,
                        defaults={
                            'part_num': 1,
                            'chapter_num': len(topic_cache) + 1
                        }
                    )
                    topic_cache[topic_key] = topic_obj
                    if created:
                        total_topics_imported += 1

                topic_obj = topic_cache[topic_key]

                # Convert q_no, q_pos_num, combo_num
                try:
                    q_no_int = int(float(q_no)) if q_no is not None else 1
                except (ValueError, TypeError):
                    q_no_int = 1

                try:
                    q_pos_int = int(float(q_pos_num)) if q_pos_num is not None else None
                except (ValueError, TypeError):
                    q_pos_int = None

                try:
                    combo_int = int(float(combo_num)) if combo_num is not None else None
                except (ValueError, TypeError):
                    combo_int = None

                # Check if question already exists
                q_obj, created = Question.objects.get_or_create(
                    topic=topic_obj,
                    question_number=q_no_int,
                    defaults={
                        'question_type': q_type_str,
                        'question_text': q_text_str,
                        'q_position_num': q_pos_int,
                        'combo_num': combo_int
                    }
                )
                if not created:
                    q_obj.question_type = q_type_str
                    q_obj.question_text = q_text_str
                    q_obj.q_position_num = q_pos_int
                    q_obj.combo_num = combo_int
                    q_obj.save()

                total_questions_imported += 1

            self.stdout.write(self.style.SUCCESS(f'Processed {len(data_rows)} rows for {level_code} ({len(topic_cache)} topics)'))

        self.stdout.write(self.style.SUCCESS(
            f'\nSuccessfully imported OPIc questions to MySQL!\n'
            f'Total Target Levels: {TargetLevel.objects.count()}\n'
            f'Total Topics: {Topic.objects.count()}\n'
            f'Total Questions: {Question.objects.count()}'
        ))
