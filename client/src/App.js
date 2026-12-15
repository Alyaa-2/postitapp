import "bootstrap/dist/css/bootstrap.min.css"; // Bootstrap first, then our own styles
import "./App.css";

import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import RequireAuth from "./Components/RequireAuth";
import Login from "./Components/Login";
import Register from "./Components/Register";
import Home from "./Components/Home";
import ItemList from "./Components/ItemList";
import ItemDetail from "./Components/ItemDetail";
import ItemForm from "./Components/ItemForm";
import MyItems from "./Components/MyItems";
import Developers from "./Components/Developers";
import { ToastProvider } from "./Components/Toast";

const App = () => {
  return (
    <ToastProvider>
      <Router>
        <Routes>
          {/* public pages */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* pages that need a logged-in user (header + container are added by RequireAuth) */}
          <Route element={<RequireAuth />}>
            <Route path="/" element={<Home />} />
            {/* "key" makes React reset the category filter when switching between the two pages */}
            <Route path="/lost" element={<ItemList key="lost" status="Lost" />} />
            <Route path="/found" element={<ItemList key="found" status="Found" />} />
            <Route path="/item/:id" element={<ItemDetail />} />
            <Route path="/add" element={<ItemForm />} />
            <Route path="/edit/:id" element={<ItemForm />} />
            <Route path="/my-items" element={<MyItems />} />
            <Route path="/developers" element={<Developers />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ToastProvider>
  );
};

export default App;
