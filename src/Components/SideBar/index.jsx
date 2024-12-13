import "./SideBar.style.css";

// Assets
import Logo from "../../Assets/logo-smk-marisa.png"

// React Bootstrap Icons
import { Backpack2Fill, BuildingFill, HouseFill, PeopleFill, PersonBadgeFill, WrenchAdjustable, X } from "react-bootstrap-icons";

// React Router Dom
import { useNavigate } from "react-router-dom";

const SideBar = ({ isActive}) => {
    const navigate = useNavigate();

    const toggleSideBar = () => {
        const sidebar = document.querySelector(".sidebar");
        sidebar.classList.toggle("active");
        return 1;
    }

    return (
        <div className="sidebar">
            <div className="sidebar-brand">
                <img src={Logo} alt="SMK NEGERI 1 MARISA" />
                <div className="sidebar-close-button" onClick={toggleSideBar}>
                    <X size={30} color="#707781" />
                </div>
            </div>
            <nav className="sidebar-nav">
                <ul className="sidebar-nav-list">
                    <li className="nav-small-cap">
                        <span>Home</span>
                    </li>
                    <li className="sidebar-item">
                        <div className={`sidebar-link ${isActive === "dashboard" ? "active" : ""}`} onClick={() => navigate("/dashboard")}>
                            <HouseFill size={20} />
                            <span>Dashboard</span>
                        </div>
                    </li>
                    <li className="nav-small-cap">
                        <span>Absensi</span>
                    </li>
                    <li className="sidebar-item">
                        <div className={`sidebar-link ${isActive === "absensi-guru" ? "active" : ""}`} onClick={() => navigate("/absensi/guru")}>
                            <PersonBadgeFill size={20} />
                            <span>Absensi Guru</span>
                        </div>
                    </li>
                    <li className="sidebar-item">
                        <div className={`sidebar-link ${isActive === "absensi-siswa" ? "active" : ""}`} onClick={() => navigate("/absensi/siswa")}>
                            <PersonBadgeFill size={20} />
                            <span>Absensi Siswa</span>
                        </div>
                    </li>
                    <li className="nav-small-cap">
                        <span>Akademik</span>
                    </li>
                    <li className="sidebar-item">
                        <div className={`sidebar-link ${isActive === "program-keahlian" ? "active" : ""}`} onClick={() => navigate("/program-keahlian")}>
                            <WrenchAdjustable size={20} />
                            <span>Program Keahlian</span>
                        </div>
                    </li>
                    <li className="sidebar-item">
                        <div className={`sidebar-link ${isActive === "kelas" ? "active" : ""}`} onClick={() => navigate("/kelas")}>
                            <BuildingFill size={20} />
                            <span>Kelas</span>
                        </div>
                    </li>
                    <li className="nav-small-cap">
                        <span>Manajemen</span>
                    </li>
                    <li className="sidebar-item">
                        <div className={`sidebar-link ${isActive === "guru" ? "active" : ""}`} onClick={() => navigate("/guru")}>
                            <PeopleFill size={20} />
                            <span>Guru</span>
                        </div>
                    </li>
                    <li className="sidebar-item">
                        <div className={`sidebar-link ${isActive === "siswa" ? "active" : ""}`} onClick={() => navigate("/siswa")}>
                            <Backpack2Fill size={20} />
                            <span>Siswa</span>
                        </div>
                    </li>
                </ul>
            </nav>
        </div>
    )
}

export default SideBar