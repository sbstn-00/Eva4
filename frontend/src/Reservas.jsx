
import { useEffect, useState } from "react";
import { getMesas, getReservas, crearReserva, crearMesa, eliminarMesa, eliminarReserva, actualizarMesa, actualizarReserva } from "./api"; 
import { Card, Button, Form, Row, Col, ListGroup, Badge, Alert, Tabs, Tab } from 'react-bootstrap'; 

const ESTADOS_RESERVA = [
    { key: 'RESERVADO', label: 'Reservado', variant: 'primary' },
    { key: 'COMPLETADA', label: 'Completada', variant: 'success' },
    { key: 'ANULADA', label: 'Anulada', variant: 'danger' },
    { key: 'NO_ASISTEN', label: 'No Asisten', variant: 'secondary' },
];

const initialFormReserva = { nombre: "", telefono: "", fecha: "", hora: "", cantidad_personas: "", mesa: "", estado: 'RESERVADO', observacion: "" };
const initialFormMesa = { numero: "", capacidad: "" };
const getEstadoBadge = (estadoKey) => ESTADOS_RESERVA.find(e => e.key === estadoKey) || ESTADOS_RESERVA[0];

export default function Reservas() {
    
    const [mesas, setMesas] = useState([]); 
    const [reservas, setReservas] = useState([]); 
    const [formReserva, setFormReserva] = useState(initialFormReserva); 
    const [formMesa, setFormMesa] = useState(initialFormMesa); 
    const [reservaEditando, setReservaEditando] = useState(null); 
    const [mesaEditando, setMesaEditando] = useState(null);       
    const [mesaTabKey, setMesaTabKey] = useState('crear');

   
    useEffect(() => { cargar(); }, []);
    async function cargar() { setMesas(await getMesas()); setReservas(await getReservas()); }

   
    function iniciarEdicionMesa(mesa) {
        setMesaEditando(mesa); setFormMesa({ numero: mesa.numero, capacidad: mesa.capacidad }); 
        setFormReserva(initialFormReserva); setReservaEditando(null); setMesaTabKey('crear');
    }
    function cancelarEdicionMesa() { setMesaEditando(null); setFormMesa(initialFormMesa); }

    
    function iniciarEdicionReserva(reserva) { 
        setReservaEditando(reserva);
        setFormReserva({
            nombre: reserva.nombre, telefono: reserva.telefono, fecha: reserva.fecha, 
            hora: reserva.hora.substring(0, 5), cantidad_personas: reserva.cantidad_personas, 
            mesa: reserva.mesa, estado: reserva.estado, observacion: reserva.observacion || "" 
        });
        setFormMesa(initialFormMesa); setMesaEditando(null); 
    }
    function cancelarEdicionReserva() { setReservaEditando(null); setFormReserva(initialFormReserva); }
    
    
    async function guardarMesa() {
        if (!formMesa.numero || !formMesa.capacidad) { alert("Ingrese número y capacidad de la mesa."); return; }
        const dataToSend = { numero: parseInt(formMesa.numero), capacidad: parseInt(formMesa.capacidad) };
        try {
            if (mesaEditando) {
                await actualizarMesa(mesaEditando.id, dataToSend); alert("Mesa actualizada con éxito."); cancelarEdicionMesa();
            } else {
                await crearMesa(dataToSend); alert("Mesa creada con éxito."); setFormMesa(initialFormMesa);
            }
            cargar();
        } catch (error) {
            const msg = error.message.replace('Error: ', '');
            alert(`Error al guardar la mesa:\n${msg}`); console.error("Error al guardar mesa:", error);
        }
    }
    
    
    async function guardarReserva() {
        if (!formReserva.nombre || !formReserva.telefono || !formReserva.fecha || !formReserva.hora || !formReserva.cantidad_personas || !formReserva.mesa) {
            alert("Todos los campos de la reserva son obligatorios."); return;
        }
        try {
            const dataToSend = { ...formReserva, estado: formReserva.estado, };
            if (reservaEditando) {
                await actualizarReserva(reservaEditando.id, dataToSend); alert("Reserva actualizada con éxito."); cancelarEdicionReserva();
            } else {
                await crearReserva({...dataToSend, estado: 'RESERVADO'}); alert("Reserva creada con éxito."); setFormReserva(initialFormReserva);
            }
            cargar();
        } catch (error) {
            const msg = error.message.replace('Error: ', '');
            alert(`Error al guardar reserva:\n${msg}`); console.error("Error al guardar reserva:", error);
        }
    }
    
    
    async function handleClickEliminarMesa(id, numero) {
        if (!window.confirm(`¿Estás seguro de que quieres eliminar la Mesa ${numero}? Esto eliminará todas las reservas asociadas.`)) { return; }
        try { 
            await eliminarMesa(id); alert(`Mesa ${numero} eliminada con éxito.`); cargar(); 
        } catch (error) {
            const msg = error.message.replace('Error: ', '');
            alert(`Error al eliminar la mesa:\n${msg}`); console.error("Error al eliminar mesa:", error);
        }
    }

  
    async function handleClickEliminarReserva(id, nombre) {
        if (!window.confirm(`¿Estás seguro de que quieres eliminar la reserva de ${nombre}?`)) { return; }
        try { 
            await eliminarReserva(id); alert(`Reserva de ${nombre} eliminada con éxito.`); cargar(); 
        } catch (error) {
            const msg = error.message.replace('Error: ', '');
            alert(`Error al eliminar la reserva:\n${msg}`); console.error("Error al eliminar reserva:", error);
        }
    }

    
    return (
        <div className="container my-5">
            <h1 className="text-center mb-5 text-primary">Sistema de Gestión de Reservas</h1>
            
            <Row>
                <Col md={4} className="mb-4">
                    <Card className="shadow-sm">
                        <Card.Header className="bg-dark text-white text-center">⚙️ Gestión de Mesas</Card.Header>
                        <Card.Body>
                            <Tabs id="mesa-tabs" activeKey={mesaTabKey} onSelect={(k) => { setMesaTabKey(k); cancelarEdicionMesa(); }} className="mb-3" fill>
                                <Tab eventKey="crear" title={mesaEditando ? "Editar" : "Crear"}>
                                    <h5 className="mb-3 text-center">{mesaEditando ? `✏️ Mesa ${mesaEditando.numero}` : 'Nueva Mesa'}</h5>
                                    <Form>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Número de Mesa</Form.Label>
                                            <Form.Control type="number" placeholder="ej: 101" value={formMesa.numero} onChange={e => setFormMesa({ ...formMesa, numero: e.target.value })} />
                                        </Form.Group>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Capacidad</Form.Label>
                                            <Form.Control type="number" placeholder="Máx. 15" value={formMesa.capacidad} onChange={e => setFormMesa({ ...formMesa, capacidad: e.target.value })} />
                                        </Form.Group>
                                        <div className="d-flex justify-content-between">
                                            <Button variant={mesaEditando ? 'warning' : 'success'} onClick={guardarMesa} disabled={!!reservaEditando} className="flex-grow-1 me-2">{mesaEditando ? 'Guardar Cambios' : 'Crear Mesa'}</Button>
                                            {mesaEditando && (<Button variant="secondary" onClick={cancelarEdicionMesa}>Cancelar</Button>)}
                                        </div>
                                    </Form>
                                </Tab>
                                <Tab eventKey="lista" title="Listado">
                                    <h5 className="mb-3">Mesas Existentes ({mesas.length})</h5>
                                    <ListGroup variant="flush" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                        {mesas.map(m => (
                                            <ListGroup.Item key={m.id} className="d-flex justify-content-between align-items-center p-2">
                                                <span className="fw-bold">Mesa {m.numero}</span> ({m.capacidad} pers.)
                                                <div>
                                                    <Button variant="info" size="sm" className="me-1" onClick={() => iniciarEdicionMesa(m)} disabled={!!reservaEditando}>Edit</Button>
                                                    <Button variant="danger" size="sm" onClick={() => handleClickEliminarMesa(m.id, m.numero)} disabled={!!reservaEditando}>X</Button>
                                                </div>
                                            </ListGroup.Item>
                                        ))}
                                    </ListGroup>
                                </Tab>
                            </Tabs>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={8}>
                    <Card className="shadow-sm">
                        <Card.Header className="bg-primary text-white text-center">{reservaEditando ? `✏️ Editando Reserva de ${reservaEditando.nombre}` : '📅 Nueva Reserva'}</Card.Header>
                        <Card.Body>
                            {mesaEditando && (<Alert variant="danger">⚠️ Debe cancelar la edición de la mesa antes de crear/modificar una reserva.</Alert>)}
                            <Form>
                                <Row>
                                    <Form.Group as={Col} md={6} className="mb-3">
                                        <Form.Label>Nombre</Form.Label>
                                        <Form.Control placeholder="Nombre del Cliente" value={formReserva.nombre} onChange={e => setFormReserva({ ...formReserva, nombre: e.target.value })} disabled={!!mesaEditando}/>
                                    </Form.Group>
                                    <Form.Group as={Col} md={6} className="mb-3">
                                        <Form.Label>Teléfono</Form.Label>
                                        <Form.Control placeholder="Teléfono" value={formReserva.telefono} onChange={e => setFormReserva({ ...formReserva, telefono: e.target.value })} disabled={!!mesaEditando}/>
                                    </Form.Group>
                                </Row>
                                <Row>
                                    <Form.Group as={Col} md={4} className="mb-3">
                                        <Form.Label>Fecha</Form.Label>
                                        <Form.Control type="date" value={formReserva.fecha} onChange={e => setFormReserva({ ...formReserva, fecha: e.target.value })} disabled={!!mesaEditando}/>
                                    </Form.Group>
                                    <Form.Group as={Col} md={4} className="mb-3">
                                        <Form.Label>Hora</Form.Label>
                                        <Form.Control type="time" value={formReserva.hora} onChange={e => setFormReserva({ ...formReserva, hora: e.target.value })} disabled={!!mesaEditando}/>
                                    </Form.Group>
                                    <Form.Group as={Col} md={4} className="mb-3">
                                        <Form.Label>Personas</Form.Label>
                                        <Form.Control type="number" placeholder="Cantidad (1 a 15)" value={formReserva.cantidad_personas} onChange={e => setFormReserva({ ...formReserva, cantidad_personas: parseInt(e.target.value) })} disabled={!!mesaEditando}/>
                                    </Form.Group>
                                </Row>
                                <Row>
                                    <Form.Group as={Col} md={6} className="mb-3">
                                        <Form.Label>Mesa Asignada</Form.Label>
                                        <Form.Select value={formReserva.mesa} onChange={e => setFormReserva({ ...formReserva, mesa: parseInt(e.target.value) })} disabled={!!mesaEditando}>
                                            <option value="">Seleccione mesa</option>
                                            {mesas.map(m => (<option key={m.id} value={m.id}>Mesa {m.numero} (Capacidad: {m.capacidad})</option>))}
                                        </Form.Select>
                                    </Form.Group>
                                    {reservaEditando && (
                                        <Form.Group as={Col} md={6} className="mb-3">
                                            <Form.Label>Estado</Form.Label>
                                            <Form.Select value={formReserva.estado} onChange={e => setFormReserva({ ...formReserva, estado: e.target.value })} disabled={!!mesaEditando}>
                                                {ESTADOS_RESERVA.map(estado => (<option key={estado.key} value={estado.key}>{estado.label}</option>))}
                                            </Form.Select>
                                        </Form.Group>
                                    )}
                                </Row>
                                <Form.Group className="mb-3">
                                    <Form.Label>Observación (Opcional)</Form.Label>
                                    <Form.Control as="textarea" rows={2} placeholder="Detalles sobre la reserva, requerimientos especiales, etc." value={formReserva.observacion} onChange={e => setFormReserva({ ...formReserva, observacion: e.target.value })} disabled={!!mesaEditando}/>
                                </Form.Group>
                                
                                <div className="d-flex justify-content-start mt-3">
                                    <Button variant={reservaEditando ? 'warning' : 'success'} onClick={guardarReserva} disabled={!!mesaEditando} className="me-2">{reservaEditando ? 'Guardar Cambios Reserva' : 'Guardar Nueva Reserva'}</Button>
                                    {reservaEditando && (<Button variant="secondary" onClick={cancelarEdicionReserva}>Cancelar Edición</Button>)}
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
            
            <hr className="my-5" />

            <Card className="shadow-lg">
                <Card.Header className="bg-info text-white"><Card.Title className="mb-0">📋 Todas las Reservas</Card.Title></Card.Header>
                <ListGroup variant="flush">
                    {reservas.length === 0 ? (
                        <ListGroup.Item className="text-center text-muted p-4">No hay reservas registradas.</ListGroup.Item>
                    ) : (
                        reservas.map(r => {
                            const badge = getEstadoBadge(r.estado);
                            const mesaDetalle = mesas.find(m => m.id === r.mesa);
                            const mesaNumero = mesaDetalle ? mesaDetalle.numero : r.mesa;
                            
                            return (
                                <ListGroup.Item key={r.id} className="d-flex justify-content-between align-items-center py-3">
                                    <div className="flex-grow-1">
                                        <div className="d-flex align-items-center mb-1">
                                            <Badge bg="dark" className="me-2 p-2">Mesa {mesaNumero}</Badge>
                                            <span className="fw-bold fs-5">{r.nombre}</span>
                                            <Badge bg={badge.variant} className="ms-3 p-2">{badge.label}</Badge>
                                        </div>
                                        <small className="text-muted d-block">{r.fecha} a las {r.hora.substring(0, 5)} | {r.cantidad_personas} personas | Tlf: {r.telefono}</small>
                                        {r.observacion && (
                                            <Alert variant="secondary" className="mt-2 p-2 mb-0" style={{maxWidth: 'fit-content'}}>Observacion: {r.observacion}</Alert>
                                        )}
                                    </div>
                                    <div className="d-flex flex-shrink-0">
                                        <Button variant="info" size="sm" className="me-2" onClick={() => iniciarEdicionReserva(r)} disabled={!!mesaEditando}>Editar</Button>
                                        <Button variant="danger" size="sm" onClick={() => handleClickEliminarReserva(r.id, r.nombre)} disabled={!!mesaEditando}>Eliminar</Button>
                                    </div>
                                </ListGroup.Item>
                            );
                        })
                    )}
                </ListGroup>
            </Card>
        </div>
    );
}