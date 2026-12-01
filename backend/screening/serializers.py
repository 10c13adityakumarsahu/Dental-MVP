from rest_framework import serializers
from .models import ScreeningRecord

class ScreeningRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = ScreeningRecord
        fields = '__all__'
