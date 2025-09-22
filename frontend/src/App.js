import './App.css';
import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import LandingPage from './pages/landing';
import Authentication from './pages/authentication';
import { AuthProvider } from './contexts/AuthContext';
import VideoMeetComponent from './pages/VideoMeet';
import HomeComponent from './pages/home';
import History from './pages/history';
import Navbar from './components/Navbar';
import Signup from './components/Signup';
import Login from './components/Login';
import Home from './pages/home';
import Room from './pages/room';

function App() {
  return (
    <div className="App">

      <Router>
        <Navbar />

        <AuthProvider>


          <Routes>

            <Route path='/' element={<LandingPage />} />

            <Route path='/auth' element={<Authentication />} />

            <Route path='/home's element={<HomeComponent />} />
            <Route path='/history' element={<History />} />
            <Route path='/:url' element={<VideoMeetComponent />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/room/:code" element={<Room />} />

  <Route path="/login" element={<Login />} />
    <Route path="/home" element={<Home />} />

          </Routes>
        </AuthProvider>

      </Router>
    </div>
  );
}

export default App;
