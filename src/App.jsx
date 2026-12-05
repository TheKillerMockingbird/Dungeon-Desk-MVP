import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { FavoritesProvider } from './context/FavoritesContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import MonstersList from './pages/MonstersList';
import MonsterDetail from './pages/MonsterDetail';
import SpellsList from './pages/SpellsList';
import SpellDetail from './pages/SpellDetail';
import EquipmentList from './pages/EquipmentList';
import EquipmentDetail from './pages/EquipmentDetail';
import NotFound from './pages/NotFound';

function App() {
  return (
    <FavoritesProvider>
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
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </FavoritesProvider>
  );
}

export default App;