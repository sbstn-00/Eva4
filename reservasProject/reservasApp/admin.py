
from django.contrib import admin
from .models import Mesa, Reserva

class ReservaAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'fecha', 'hora', 'mesa', 'estado', 'cantidad_personas')
    list_filter = ('estado', 'fecha', 'mesa')
    search_fields = ('nombre', 'telefono', 'observacion')

admin.site.register(Mesa)
admin.site.register(Reserva, ReservaAdmin)