from django.shortcuts import render


from rest_framework.viewsets import ModelViewSet
from rest_framework.permissions import AllowAny 
from .models import Mesa, Reserva
from .serializers import MesaSerializer, ReservaSerializer


class MesaViewSet(ModelViewSet):
    queryset = Mesa.objects.all()
    serializer_class = MesaSerializer
    permission_classes = [AllowAny] 


class ReservaViewSet(ModelViewSet):
    
    queryset = Reserva.objects.all().order_by('fecha')
    serializer_class = ReservaSerializer
    permission_classes = [AllowAny] 