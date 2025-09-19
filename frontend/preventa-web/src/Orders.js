import { useEffect, useState } from "react";
import axios from "axios";
import { Button } from "react-bootstrap";
import UserModal from "./components/UserModal";
import ProductModal from "./components/ProductModal";
import OrderModal from "./components/OrderModal";
import ClientModal from "./components/ClientModal";

export default function Orders({ token }) {
  const [orders, setOrders] = useState([]);

  // estados para abrir/cerrar modales
  const [showUser, setShowUser] = useState(false);
  const [showProduct, setShowProduct] = useState(false);
  const [showOrder, setShowOrder] = useState(false);
  const [showClient, setShowClient] = useState(false);

  const fetchOrders = () => {
    axios
      .get("http://127.0.0.1:8000/api/orders/", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setOrders(res.data));
  };

  useEffect(() => {
    fetchOrders();
  }, [token]);

  return (
    <div className="container mt-4">
      <h2>Pedidos</h2>

      {/* Botones para abrir modales */}
      <div className="mb-3">
        <Button className="m-2" onClick={() => setShowUser(true)}>Nuevo Usuario</Button>
        <Button className="m-2" onClick={() => setShowClient(true)}>Nuevo Cliente</Button>
        <Button className="m-2" onClick={() => setShowProduct(true)}>Nuevo Producto</Button>
        <Button className="m-2" onClick={() => setShowOrder(true)}>Nuevo Pedido</Button>
      </div>

      {/* Tabla de pedidos */}
      <table className="table table-bordered">
        <thead>
          <tr>
            <th>ID</th>
            <th>Cliente</th>
            <th>Vendedor</th>
            <th>Total</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td>{o.id}</td>
              <td>{o.client?.name || o.client}</td>
              <td>{o.seller?.username || o.seller}</td>
              <td>{o.total}</td>
              <td>{o.status}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modales */}
      <UserModal show={showUser} handleClose={() => setShowUser(false)} token={token} />
      <ProductModal show={showProduct} handleClose={() => setShowProduct(false)} token={token} />
      <ClientModal show={showClient} handleClose={() => setShowClient(false)} token={token} />
      <OrderModal
        show={showOrder}
        handleClose={() => {
          setShowOrder(false);
          fetchOrders(); // refresca la tabla después de guardar pedido
        }}
        token={token}
      />
    </div>
  );
}
