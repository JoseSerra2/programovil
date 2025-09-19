import { useState, useEffect } from "react";
import { Modal, Button, Form, Table } from "react-bootstrap";
import axios from "axios";

export default function ProductModal({ show, handleClose, token }) {
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [products, setProducts] = useState([]); // Productos existentes

  // Traer productos cada vez que se abre el modal
  useEffect(() => {
    if (show) {
      axios.get("http://127.0.0.1:8000/api/products/", {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => setProducts(res.data))
      .catch(err => console.error(err));
    }
  }, [show, token]);

  const handleSubmit = async () => {
    try {
      await axios.post(
        "http://127.0.0.1:8000/api/products/",
        { sku, name, price, stock },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Actualizar la tabla con el nuevo producto
      setProducts(prev => [...prev, { sku, name, price, stock, id: prev.length + 1 }]);
      // Limpiar formulario
      setSku(""); setName(""); setPrice(""); setStock("");
      handleClose();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Nuevo Producto</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group className="mb-2">
            <Form.Label>SKU</Form.Label>
            <Form.Control value={sku} onChange={e => setSku(e.target.value)} />
          </Form.Group>
          <Form.Group className="mb-2">
            <Form.Label>Nombre</Form.Label>
            <Form.Control value={name} onChange={e => setName(e.target.value)} />
          </Form.Group>
          <Form.Group className="mb-2">
            <Form.Label>Precio</Form.Label>
            <Form.Control type="number" value={price} onChange={e => setPrice(e.target.value)} />
          </Form.Group>
          <Form.Group className="mb-2">
            <Form.Label>Stock</Form.Label>
            <Form.Control type="number" value={stock} onChange={e => setStock(e.target.value)} />
          </Form.Group>
        </Form>

        <hr />
        <h5>Productos existentes</h5>
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Nombre</th>
              <th>Precio</th>
              <th>Stock</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id}>
                <td>{p.sku}</td>
                <td>{p.name}</td>
                <td>{p.price}</td>
                <td>{p.stock}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>Cancelar</Button>
        <Button variant="primary" onClick={handleSubmit}>Guardar</Button>
      </Modal.Footer>
    </Modal>
  );
}
