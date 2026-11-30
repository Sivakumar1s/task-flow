import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom';

ReactDOM.createRoot(document.getElementById('root')).render(
  <StrictMode>
   <BrowserRouter>
    <App />
    <ToastContainer position="top-right" autoClose={3000} theme="colored" />
   </BrowserRouter>
  </StrictMode>,
)
