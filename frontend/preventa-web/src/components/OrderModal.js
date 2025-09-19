import { useState, useEffect } from "react";
import { Modal, Button, Form, Alert } from "react-bootstrap";
import axios from "axios";

export default function OrderModal({ show, handleClose, token }) {
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [client, setClient] = useState("");
  const [lines, setLines] = useState([]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  // Extraer sellerId del token JWT
  const getSellerId = () => {
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.user_id; // Ajusta según el campo que tengas en tu JWT
    } catch (e) {
      return null;
    }
  };

  useEffect(() => {
    if (show) {
      axios
        .get("http://127.0.0.1:8000/api/clients/", {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => setClients(res.data))
        .catch((err) => console.error(err));

      axios
        .get("http://127.0.0.1:8000/api/products/", {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => setProducts(res.data))
        .catch((err) => console.error(err));
    }
  }, [show, token]);

  const addLine = () => {
    setLines([...lines, { product: "", quantity: 1, unit_price: 0 }]);
  };

  const updateLine = (i, field, value) => {
    const newLines = [...lines];
    newLines[i][field] = value;
    if (field === "product") {
      const prod = products.find((p) => p.id === value);
      newLines[i].unit_price = prod ? prod.price : 0;
    }
    setLines(newLines);
  };

  const handleSubmit = async () => {
    const sellerId = getSellerId();
    if (!sellerId) {
      setError("Usuario no válido. Por favor, inicie sesión de nuevo.");
      return;
    }
    if (!client) {
      setError("Debe seleccionar un cliente.");
      return;
    }
    if (lines.length === 0) {
      setError("Debe agregar al menos un producto.");
      return;
    }

    const total = lines.reduce(
      (sum, l) => sum + Number(l.quantity) * Number(l.unit_price),
      0
    );

    try {
      await axios.post("http://127.0.0.1:8000/api/orders/", {
        client_id: client,        // enviar como client_id
        seller_id: sellerId,      // enviar como seller_id
        total,
        delivery_notes: notes,
        lines: lines.map(l => ({
          product: l.product,
          quantity: l.quantity,
          unit_price: l.unit_price,
          line_total: l.quantity * l.unit_price,
        })),
        location: { latitude: 0, longitude: 0, accuracy_meters: 0 },
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Si todo bien, resetea modal
      setClient("");
      setLines([]);
      setNotes("");
      setError("");
      handleClose();
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data
          ? JSON.stringify(err.response.data)
          : "Error al crear el pedido."
      );
    }
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Nuevo Pedido</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        <Form>
          <Form.Group>
            <Form.Label>Cliente</Form.Label>
            <Form.Select
              value={client}
              onChange={(e) => setClient(e.target.value)}
            >
              <option value="">Seleccione...</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <h5 className="mt-3">Productos</h5>
          {lines.map((l, i) => (
            <div key={i} className="d-flex gap-2 mb-2">
              <Form.Select
                value={l.product}
                onChange={(e) => updateLine(i, "product", e.target.value)}
              >
                <option value="">Producto...</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Form.Select>
              <Form.Control
                type="number"
                value={l.quantity}
                min={1}
                onChange={(e) =>
                  updateLine(i, "quantity", Number(e.target.value))
                }
              />
              <span>Precio: {l.unit_price}</span>
            </div>
          ))}
          <Button className="mb-3" onClick={addLine}>
            Agregar Producto
          </Button>

          <Form.Group>
            <Form.Label>Notas</Form.Label>
            <Form.Control
              as="textarea"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Form.Group>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          Cancelar
        </Button>
        <Button variant="primary" onClick={handleSubmit}>
          Guardar Pedido
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
