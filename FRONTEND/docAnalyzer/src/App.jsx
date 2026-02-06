import { Routes, Route } from "react-router-dom";
import './App.css'
import 'react-toastify/dist/ReactToastify.css';
import HomePage from './Components/HomePage/HomePage';
import Login from './Components/Login/Login';
import DocumentList from './Components/DocumentHandler/DocumentList';
import DocumentDetails from "./Components/DocumentHandler/DocumentDetails";
import UploadDocument from "./Components/DocumentHandler/UploadDocument";
import Handler from "./Components/DocumentHandler/Handler";
import NewDocument from "./Components/DocumentHandler/NewDocument";
import ProtectedRoute from "./routes/ProtectedRoute";

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />

      {/* Protected routes */}
      <Route
        path="/handler"
        element={
          <ProtectedRoute>
            <Handler />
          </ProtectedRoute>
        }
      />

      <Route
        path="/document-list"
        element={
          <ProtectedRoute>
            <DocumentList />
          </ProtectedRoute>
        }
      />

      <Route
        path="/document-details"
        element={
          <ProtectedRoute>
            <DocumentDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="/upload-document"
        element={
          <ProtectedRoute>
            <UploadDocument />
          </ProtectedRoute>
        }
      />

      <Route
        path="/new-document"
        element={
          <ProtectedRoute>
            <NewDocument />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;

