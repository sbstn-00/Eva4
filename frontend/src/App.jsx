import { useState } from "react";

import Login from "./Login";

import Reservas from "./Reservas";



function App() {

  const [logged, setLogged] = useState(false);



  return logged ? <Reservas /> : <Login onLogin={() => setLogged(true)} />;

}



export default App;