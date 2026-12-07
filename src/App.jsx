
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { FavoritesProvider } from './context/FavoritesContext';
import { CampaignsProvider } from './context/CampaignsContext';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import MonstersList from './pages/MonstersList';
import MonsterDetail from './pages/MonsterDetail';
import SpellsList from './pages/SpellsList';
import SpellDetail from './pages/SpellDetail';
import EquipmentList from './pages/EquipmentList';
import EquipmentDetail from './pages/EquipmentDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';
import Profile from './pages/Profile';
import Favorites from './pages/Favorites';
import ProtectedRoute from './components/ProtectedRoute';
import Campaigns from './pages/Campaigns';
import CampaignDetail from './pages/CampaignDetail';
import NoteEditor from './pages/NoteEditor';

function App() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <CampaignsProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="monsters" element={<MonstersList />} />
                <Route path="monsters/:index" element={<MonsterDetail />} />
                <Route path="spells" element={<SpellsList />} />
                <Route path="spells/:index" element={<SpellDetail />} />
                <Route path="equipment" element={<EquipmentList />} />
                <Route path="equipment/:index" element={<EquipmentDetail />} />
                <Route path="favorites" element={<Favorites />} />
                <Route path="campaigns" element={<Campaigns />} />
                <Route path="campaigns/:campaignId" element={<CampaignDetail />}/>
                <Route path="campaigns/:campaignId/notes/:noteId" element={<NoteEditor />}/>
                <Route path="login" element={<Login />} />
                <Route path="register" element={<Register />} />
                <Route
                  path="profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </CampaignsProvider>
      </FavoritesProvider>
    </AuthProvider>
  );
}

export default App;
