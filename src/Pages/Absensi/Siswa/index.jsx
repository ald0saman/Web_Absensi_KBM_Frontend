import "./AbsensiSiswa.style.css";

// SideBar
import SideBar from "../../../Components/SideBar";

// NavigationBar
import NavigationBar from "../../../Components/NavigationBar";

// React Router Dom
import { useNavigate } from "react-router-dom";

// React
import { useEffect, useState } from "react";

// React Bootstrap
import { Button, Table, Placeholder } from "react-bootstrap";

// React Bootstrap Icons
import { EyeFill } from "react-bootstrap-icons";

// Axios
import axios from "axios";

const PageAbsensiSiswa = () => {
    const navigate = useNavigate();
    
    const [isPageLoading, setIsPageLoading] = useState(true);
    const [isPageUpdate, setIsPageUpdate] = useState(false);

    // const [userData, setUserData] = useState([]);
    // const [accessToken, setAccessToken] = useState("");

    // Kelas
    const [kelasData, setKelasData] = useState([]);
    const [kelasSelected, setKelasSelected] = useState("X");


    useEffect(() => {
        // setUserData(JSON.parse(localStorage.getItem("usersData")));
        // setAccessToken(localStorage.getItem("accessToken"));

        const fetchData = async (fetchAccessToken) => {
            if (!fetchAccessToken) return navigate("/");

            axios.defaults.headers.common['Authorization'] = `Bearer ${fetchAccessToken}`;
            axios.defaults.headers.common['Accept'] = `application/json`;
            await axios.get(`${process.env.REACT_APP_API_URL}/api/user`).then(() => setIsPageLoading(true)).catch(() => navigate("/"));
            
            axios.defaults.headers.common['Authorization'] = `Bearer ${fetchAccessToken}`;
            axios.defaults.headers.common['Accept'] = `application/json`;
            await axios.get(`${process.env.REACT_APP_API_URL}/api/kelas/index`).then((res) => {
                setKelasData(res.data.data);
            }).catch((err) => {
                setKelasData([]);
            })

            await setIsPageLoading(false);
            return 1;
        };

        fetchData(localStorage.getItem("accessToken"));
        setIsPageUpdate(false);
    }, [isPageUpdate, navigate]);


    return (
        <section id="absensi-siswa" className="absensi-siswa">
            {/* SideBar */}
            <SideBar isActive="absensi-siswa" />

            {/* NavigationBar */}
            <NavigationBar />

            <div className="body-wrapper">
                {!isPageLoading ? (
                    <div className="body-wrapper-inner">
                        <div className="card mb-4 absensi-siswa-card">
                            <div className="card-body">
                                <div className="d-sm-flex d-block align-items-center justify-content-between mb-3">
                                    <div className="mb-3 mb-sm-0">
                                        <h5 className="card-title fw-semibold m-0 p-0">Absensi Siswa</h5>
                                    </div>
                                    <div className="d-flex align-items-center justify-content-center gap-2">
                                        <select className="form-select" onChange={(e) => setKelasSelected(e.target.value)}>
                                            <option value="X">X</option>
                                            <option value="XI">XI</option>
                                            <option value="XII">XII</option>
                                        </select>
                                    </div>
                                </div>
                                <Table striped bordered hover responsive className="m-0 p-0">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Nama</th>
                                            <th>Program Keahlian</th>
                                            <th>Wali Kelas</th>
                                            <th>Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {kelasData?.[kelasSelected] && kelasData?.[kelasSelected]?.length > 0 ? (
                                            kelasData?.[kelasSelected]?.map((item, index) => (
                                                <tr key={index} style={{ cursor: "pointer" }}>
                                                    <td>{index + 1}</td>
                                                    <td>{item.nama}</td>
                                                    <td>{item?.program_keahlian?.name}</td>
                                                    <td>{item.users?.name || "-"}</td>
                                                    <td>
                                                        <div className="d-flex flex-column flex-md-row align-items-center justify-content-center gap-1">
                                                            <Button variant="outline-primary" onClick={() => navigate(`/absensi/siswa/${item.id}`)}>
                                                                <EyeFill />
                                                            </Button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={5} className="text-center">Tidak ada data kelas.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </Table>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="body-wrapper-inner">
                        <Placeholder animation="glow">
                            <Placeholder className="card mb-4 absensi-siswa-card" style={{ width: "100%", height: "500px" }} />
                        </Placeholder>
                    </div>
                )}
            </div>
        </section>
    )
}

export default PageAbsensiSiswa