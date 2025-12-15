
from django.db import models

class Mesa(models.Model):
    
    numero = models.IntegerField(unique=True)
    capacidad = models.IntegerField()

    def __str__(self):
        return f"Mesa {self.numero}"

class Reserva(models.Model):
    
    ESTADOS = [
        ('RESERVADO', 'Reservado'), 
        ('COMPLETADA', 'Completada'),
        ('ANULADA', 'Anulada'),
        ('NO_ASISTEN', 'No Asisten'), 
    ]

    nombre = models.CharField(max_length=100)
    telefono = models.CharField(max_length=20)
    fecha = models.DateField()
    hora = models.TimeField()
    cantidad_personas = models.IntegerField()
    
    estado = models.CharField(max_length=20, choices=ESTADOS, default='RESERVADO')
    mesa = models.ForeignKey(Mesa, on_delete=models.CASCADE)
    observacion = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)