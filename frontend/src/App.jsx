import { BrowserRouter, Route, Routes } from 'react-router-dom';
import AwsaLayout from './awsa/AwsaLayout';
import AwsaHome from './awsa/pages/AwsaHome';
import StyleGuide from './awsa/pages/StyleGuide';
import Instructions from './awsa/pages/Instructions';
import Nl2SqlPage from './pages/nl2sql/Nl2SqlPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AwsaLayout />}>
          <Route index element={<AwsaHome />} />
          <Route path="/style-guide" element={<StyleGuide />} />
          <Route path="/instructions" element={<Instructions />} />
        </Route>
        <Route path="/nl2sql" element={<Nl2SqlPage />} />
      </Routes>
    </BrowserRouter>
  );
}
