import { Route, Routes } from 'react-router-dom'
import './App.css'
import PageDashboard from './pages/PageDashboard'
import PageCreateUser from './pages/PageCreateUser'
import PageEditUser from './pages/PageEditUser'


function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<PageDashboard />} />
        <Route path="/createUser" element={<PageCreateUser />} />
        <Route path="/editUser/:id" element={<PageEditUser />} />
      </Routes>
    </>
  )
}

export default App
