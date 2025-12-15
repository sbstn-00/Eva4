

const API = "http://localhost:8000/api";



export async function getMesas() {
  const res = await fetch(`${API}/mesas/`);
  return await res.json();
}

export async function getReservas() {
  const res = await fetch(`${API}/reservas/`);
  return await res.json();
}


export async function crearMesa(data) {
  const res = await fetch(`${API}/mesas/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return await manejarRespuestaError(res);
}

export async function crearReserva(data) {
  const res = await fetch(`${API}/reservas/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return await manejarRespuestaError(res);
}

export async function eliminarMesa(id) {
    const res = await fetch(`${API}/mesas/${id}/`, {
        method: "DELETE",
    });
    
    if (res.status === 204) {
        return true; 
    }
  
    return await manejarRespuestaError(res);
}

export async function eliminarReserva(id) {
    const res = await fetch(`${API}/reservas/${id}/`, {
        method: "DELETE",
    });
    if (res.status === 204) {
        return true;
    }
    return await manejarRespuestaError(res);
}


async function manejarRespuestaError(res) {
    if (!res.ok) {
        let errorData;
        try {
            errorData = await res.json();
        } catch (e) {
            throw new Error(`Error al procesar: Código ${res.status}`);
        }
        
        let errorMessage = 'Error desconocido al procesar.';
        
        for (const key in errorData) {
            if (Array.isArray(errorData[key]) && errorData[key].length > 0) {
                errorMessage = `${key}: ${errorData[key][0]}`;
                break; 
            }
        }
        
        if (errorData.non_field_errors) {
            errorMessage = errorData.non_field_errors[0];
        }

        if (typeof errorData === 'string' && errorData.includes('Validation Error')) {
            errorMessage = errorData;
        }

        throw new Error(errorMessage);
    }
    return res.json();
}

export async function actualizarMesa(id, data) {
    const res = await fetch(`${API}/mesas/${id}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    return await manejarRespuestaError(res);
}

export async function actualizarReserva(id, data) {
    const res = await fetch(`${API}/reservas/${id}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    return await manejarRespuestaError(res);
}   