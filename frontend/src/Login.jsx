import { useState } from "react";

export default function Login({ onLogin }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [msg, setMsg] = useState("");

  function login() {
    if (user === "admin" && pass === "secret") {
      onLogin();
    } else {
      setMsg("Credenciales incorrectas");
    }
  }

  return (
    <div className="container mt-5">
      <h2>Login</h2>

      <input className="form-control mb-2"
        placeholder="Usuario"
        onChange={e => setUser(e.target.value)}
      />

      <input className="form-control mb-2"
        type="password"
        placeholder="Contraseña"
        onChange={e => setPass(e.target.value)}
      />

      <button className="btn btn-primary" onClick={login}>
        Ingresar
      </button>

      <p className="text-danger mt-2">{msg}</p>
    </div>
  );
}
