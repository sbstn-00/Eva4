
from rest_framework import serializers
from .models import Mesa, Reserva
from datetime import timedelta, datetime 

class MesaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Mesa
        fields = '__all__'

    
    def validate_capacidad(self, value):
       
        if value < 1 or value > 15:
            raise serializers.ValidationError("La capacidad de la mesa debe estar entre 1 y 15 personas.")
        return value

class ReservaSerializer(serializers.ModelSerializer):
    
    mesa = serializers.PrimaryKeyRelatedField(queryset=Mesa.objects.all())

    class Meta:
        model = Reserva
        fields = '__all__'

    def validate_cantidad_personas(self, value):
        if value < 1 or value > 15:
            raise serializers.ValidationError("Debe ser entre 1 y 15")
        return value

    
    def validate(self, data):
        mesa_obj = data['mesa']
        fecha_reserva = data['fecha']
        hora_reserva = data['hora']
        cantidad_personas = data['cantidad_personas']
        
      
        if cantidad_personas > mesa_obj.capacidad:
            raise serializers.ValidationError("La cantidad de personas supera la capacidad de la mesa seleccionada.")

        
        
        dt_reserva = datetime.combine(fecha_reserva, hora_reserva)
        
        conflicto_query = Reserva.objects.filter(
            mesa=mesa_obj,
            fecha=fecha_reserva,
            estado='RESERVADO' 
        )

        if self.instance is not None:
             conflicto_query = conflicto_query.exclude(pk=self.instance.pk)
        
        for reserva_existente in conflicto_query:
            dt_existente = datetime.combine(reserva_existente.fecha, reserva_existente.hora)
            
            diferencia_tiempo = abs(dt_reserva - dt_existente)
            
            if diferencia_tiempo < timedelta(hours=1):
                raise serializers.ValidationError(
                    f"Conflicto de reserva: La mesa {mesa_obj.numero} ya está reservada. Debe haber al menos 1 hora de diferencia."
                )

        return data