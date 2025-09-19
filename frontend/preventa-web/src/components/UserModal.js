import { useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import axios from "axios";

export default function UserModal({ show, handleClose, token }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("seller");

  const handleSubmit = async () => {
    await axios.post("http://127.0.0.1:8000/api/users/", 
      { username, password, role }, 
      { headers: { Authorization: `Bearer ${token}` } }
    );
    handleClose();
  };

  return (
    <Modal show={show} onHide={handleClose}>
      <Modal.Header closeButton><Modal.Title>Nuevo Usuario</Modal.Title></Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group>
            <Form.Label>Usuario</Form.Label>
            <Form.Control value={username} onChange={e => setUsername(e.target.value)} />
          </Form.Group>
          <Form.Group>
            <Form.Label>Contraseña</Form.Label>
            <Form.Control type="password" value={password} onChange={e => setPassword(e.target.value)} />
          </Form.Group>
          <Form.Group>
            <Form.Label>Rol</Form.Label>
            <Form.Select value={role} onChange={e => setRole(e.target.value)}>
              <option value="seller">Seller</option>
              <option value="admin">Admin</option>
            </Form.Select>
          </Form.Group>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>Cancelar</Button>
        <Button variant="primary" onClick={handleSubmit}>Guardar</Button>
      </Modal.Footer>
    </Modal>
  );
}
