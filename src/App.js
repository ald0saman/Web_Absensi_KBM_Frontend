import './App.css';
import "bootstrap/dist/css/bootstrap.min.css";

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Page User
import PageUserSignIn from './Pages/User/Sign_In';

// Page Dashboard
import PageDashboard from './Pages/Dashboard';

// Page Program Keahlian
import PageProgramKeahlian from './Pages/ProgramKeahlian';

// Page Kelas
import PageKelas from './Pages/Kelas';
import PageKelasShow from './Pages/Kelas/Show';

// Page Guru
import PageGuru from './Pages/Guru';

// Page Siswa
import PageSiswa from './Pages/Siswa';

// Page Absensi Guru
import PageAbsensiGuru from './Pages/Absensi/Guru';
import PageAbsensiGuruShow from './Pages/Absensi/Guru/Show';

// Page Absensi Siswa
import PageAbsensiSiswa from './Pages/Absensi/Siswa';
import PageAbsensiSiswaShow from './Pages/Absensi/Siswa/Show';

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<PageUserSignIn />} />
                <Route path="/dashboard" element={<PageDashboard />} />
                <Route path="/program-keahlian" element={<PageProgramKeahlian />} />
                <Route path="/kelas" element={<PageKelas />} />
                <Route path="/kelas/:id_kelas" element={<PageKelasShow />} />
                <Route path="/guru" element={<PageGuru />} />
                <Route path="/siswa" element={<PageSiswa />} />
                <Route path="/absensi/guru" element={<PageAbsensiGuru />} />
                <Route path="/absensi/guru/:id_kelas" element={<PageAbsensiGuruShow />} />
                <Route path="/absensi/siswa" element={<PageAbsensiSiswa />} />
                <Route path="/absensi/siswa/:id_kelas" element={<PageAbsensiSiswaShow />} />
            </Routes>
        </Router>
    );
}

export default App;
