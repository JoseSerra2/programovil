import { useState } from "react";
import Login from "./Login";
import Orders from "./Orders";

function App() {
  const [token, setToken] = useState(null);

  return (
    <div>
      {!token ? <Login setToken={setToken} /> : <Orders token={token} />}
    </div>
  );
}

export default App;