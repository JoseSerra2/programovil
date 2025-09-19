import { useState, useEffect } from "react";
import { Modal, Button, Form, Table } from "react-bootstrap";
import axios from "axios";

export default function ClientModal({ show, handleClose, token }) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [nit, setNit] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [clients, setClients] = useState([]);

  // Traer clientes al abrir el modal
  useEffect(() => {
    if (show) {
      fetchClients();
    }
  }, [show]);

  const fetchClients = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:8000/api/clients/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setClients(response.data);
    } catch (error) {
      console.error("Error al obtener clientes:", error);
    }
  };

  const handleSubmit = async () => {
    try {
      await axios.post(
        "http://127.0.0.1:8000/api/clients/",
        { name, code, nit, address, phone },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // limpiar campos
      setName(""); setCode(""); setNit(""); setAddress(""); setPhone("");
      fetchClients(); // actualizar lista después de crear
    } catch (error) {
      console.error("Error creando cliente:", error);
      alert("No se pudo crear el cliente");
    }
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Clientes</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form className="mb-3">
          <Form.Group className="mb-2">
            <Form.Label>Nombre</Form.Label>
            <Form.Control value={name} onChange={(e) => setName(e.target.value)} />
          </Form.Group>
          <Form.Group className="mb-2">
            <Form.Label>Código</Form.Label>
            <Form.Control value={code} onChange={(e) => setCode(e.target.value)} />
          </Form.Group>
          <Form.Group className="mb-2">
            <Form.Label>NIT</Form.Label>
            <Form.Control value={nit} onChange={(e) => setNit(e.target.value)} />
          </Form.Group>
          <Form.Group className="mb-2">
            <Form.Label>Dirección</Form.Label>
            <Form.Control value={address} onChange={(e) => setAddress(e.target.value)} />
          </Form.Group>
          <Form.Group className="mb-2">
            <Form.Label>Teléfono</Form.Label>
            <Form.Control value={phone} onChange={(e) => setPhone(e.target.value)} />
          </Form.Group>
        </Form>

        <h5>Clientes existentes</h5>
        <Table striped bordered hover size="sm">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Código</th>
              <th>NIT</th>
              <th>Dirección</th>
              <th>Teléfono</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((client) => (
              <tr key={client.id}>
                <td>{client.name}</td>
                <td>{client.code}</td>
                <td>{client.nit}</td>
                <td>{client.address}</td>
                <td>{client.phone}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>Cerrar</Button>
        <Button variant="primary" onClick={handleSubmit}>Guardar Cliente</Button>
      </Modal.Footer>
    </Modal>
  );
}
