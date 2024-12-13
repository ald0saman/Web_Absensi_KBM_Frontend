import "./Kelas.style.css";

// SideBar
import SideBar from "../../Components/SideBar";

// NavigationBar
import NavigationBar from "../../Components/NavigationBar";

// React Router Dom
import { useNavigate } from "react-router-dom";

// React
import { useEffect, useState } from "react";

// Axios
import axios from "axios";

// React Bootstrap
import { Table, Button, Modal, Spinner, Form, Placeholder } from 'react-bootstrap';

// React Bootstrap Icons
import { PlusLg, EyeFill, PencilFill, TrashFill } from "react-bootstrap-icons";

// Sweet Alert 2
import Swal from "sweetalert2";

// Function
import { isKepalaSekolah, isGuru } from "../../Function/checkPermission";

const PageKelas = () => {
    const navigate = useNavigate();

    const [isPageLoading, setIsPageLoading] = useState(true);
    const [isPageUpdate, setIsPageUpdate] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const [userData, setUserData] = useState([]);
    const [accessToken, setAccessToken] = useState("");

    // Kelas
    const [kelasData, setKelasData] = useState([]);
    const [kelasSelected, setKelasSelected] = useState("X");

    // Guru
    const [guruData, setGuruData] = useState([]);

    // Program Keahlian
    const [programKeahlianData, setProgramKeahlianData] = useState([]);

    // Kelas Store Form Data
    const [kelasProgramKeahlian, setKelasProgramKeahlian] = useState("");
    const [kelasKelas, setKelasKelas] = useState("");
    const [kelasAlias, setKelasAlias] = useState("");
    const [kelasNomor, setKelasNomor] = useState("");
    const [kelasWaliKelas, setKelasWalikelas] = useState("");

    // Kelas Update Form Data
    const [kelasUpdateProgramKeahlian, setKelasUpdateProgramKeahlian] = useState("");
    const [kelasUpdateKelas, setKelasUpdateKelas] = useState("");
    const [kelasUpdateNomor, setKelasUpdateNomor] = useState("");
    const [kelasUpdateWaliKelas, setKelasUpdateWalikelas] = useState("");

    useEffect(() => {
        setUserData(JSON.parse(localStorage.getItem("usersData")));
        setAccessToken(localStorage.getItem("accessToken"));

        const fetchData = async (fetchAccessToken) => {
            if (!fetchAccessToken) return navigate("/");

            axios.defaults.headers.common['Authorization'] = `Bearer ${fetchAccessToken}`;
            axios.defaults.headers.common['Accept'] = `application/json`;
            await axios.get(`${process.env.REACT_APP_API_URL}/api/user`).then(() => {}).catch(() => navigate("/"));
            
            axios.defaults.headers.common['Authorization'] = `Bearer ${fetchAccessToken}`;
            axios.defaults.headers.common['Accept'] = `application/json`;
            await axios.get(`${process.env.REACT_APP_API_URL}/api/kelas/index`).then((res) => {
                setKelasData(res.data.data);
            }).catch((err) => {
                setKelasData([]);
            })

            axios.defaults.headers.common['Authorization'] = `Bearer ${fetchAccessToken}`;
            axios.defaults.headers.common['Accept'] = `application/json`;
            await axios.get(`${process.env.REACT_APP_API_URL}/api/program_keahlian/index`).then((res) => {
                setProgramKeahlianData(res.data.data);
            }).catch((err) => {
                setProgramKeahlianData([]);
            })

            axios.defaults.headers.common['Authorization'] = `Bearer ${fetchAccessToken}`;
            axios.defaults.headers.common['Accept'] = `application/json`;
            await axios.get(`${process.env.REACT_APP_API_URL}/api/user/index`).then((res) => {
                setGuruData(res.data.data);
            }).catch((err) => {
                setGuruData([]);
            })

            await setIsPageLoading(false);
            return 1;
        };

        fetchData(localStorage.getItem("accessToken"));
        setIsPageUpdate(false);
    }, [isPageUpdate, navigate]);


    // Kelas Store
    const [kelasStoreShow, setKelasStoreShow] = useState(false);

    const handleKelasStoreClose = () => {
        if (!isKepalaSekolah(userData)) return 1;

        setKelasStoreShow(false);
        setKelasProgramKeahlian(null);
        setKelasKelas(null);
        setKelasAlias(null);
        setKelasNomor(null);
        setKelasWalikelas(null);
        return 1;
    }

    const handleKelasStoreShow = () => { 
        if (!isKepalaSekolah(userData)) return 1;

        setKelasStoreShow(true); 
        setKelasProgramKeahlian(null);
        setKelasKelas(null);
        setKelasAlias(null);
        setKelasNomor(null);
        setKelasWalikelas(null);
        return 1;
    }

    const handleKelasStore = async () => {
        if (!isKepalaSekolah(userData)) return 1;

        if (kelasProgramKeahlian === "" || kelasProgramKeahlian?.length === 0 || kelasProgramKeahlian === null || kelasProgramKeahlian === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan pilih program keahlian.",
                icon: "error",
            });
        } else if (kelasKelas === "" || kelasKelas?.length === 0 || kelasKelas === null || kelasKelas === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan masukkan kelas.",
                icon: "error",
            });
        } else if (kelasKelas && kelasKelas !== "X" && kelasKelas !== "XI" && kelasKelas !== "XII") {
            return Swal.fire({
                title: "Oops!",
                text: "Kelas yang dimasukkan tidak valid.",
                icon: "error",
            });
        } else if (kelasNomor && kelasNomor !== "1" && kelasNomor !== "2" && kelasNomor !== "3" && kelasNomor !== "4" && kelasNomor !== "5" && kelasNomor !== "6" && kelasNomor !== "7" && kelasNomor !== "8" && kelasNomor !== "9" && kelasNomor !== "10") {
            return Swal.fire({
                title: "Oops!",
                text: "Kelas nomor yang dimasukkan tidak valid.",
                icon: "error",
            });
        }

        setIsLoading(true);

        const formData = new FormData();
        formData.append("kelas", kelasKelas);
        formData.append("program_keahlians_id", kelasProgramKeahlian);
        if (kelasNomor) formData.append("nomor", kelasNomor);
        if (kelasWaliKelas) formData.append("users_id", kelasWaliKelas);

        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        axios.defaults.headers.common['Accept'] = `application/json`;
        await axios.post(`${process.env.REACT_APP_API_URL}/api/kelas/store`, formData).then((res) => {
            setIsLoading(false);
            setIsPageUpdate(true);

            handleKelasStoreClose();
            
            return Swal.fire({ title: "Success!", text: res.data.message, icon: "success" });
        }).catch((err) => {
            setIsLoading(false);

            if (err.response?.data?.statusCode === 422) {
                return Swal.fire({ title: "Oops!", text: err.response.data?.errors?.kelas || err.response.data?.errors?.program_keahlians_id || err.response.data?.errors?.nomor || err.response.data?.errors?.users_id, icon: "error" });
            } else if (err.response?.data?.statusCode === 403 || err.response?.data?.statusCode === 404 || err.response?.data?.statusCode === 409) {
                return Swal.fire({ title: "Oops!", text: err.response.data.message, icon: "error" });
            } else {
                return Swal.fire({title: "Oops!", text: "Something went wrong, please try again later.", icon: "error" });
            }
        })
        return 1;
    }
    // End of Kelas Store


    // Kelas Update
    const [kelasUpdateShow, setKelasUpdateShow] = useState({ status: false, data: null });

    const handleKelasUpdateClose = () => {
        if (!isKepalaSekolah(userData)) return 1;

        setKelasUpdateShow({ status: false, data: null });

        setKelasProgramKeahlian(null);
        setKelasKelas(null);
        setKelasAlias(null);
        setKelasNomor(null);
        setKelasWalikelas(null);

        setKelasUpdateProgramKeahlian(null);
        setKelasUpdateKelas(null);
        setKelasUpdateNomor(null);
        setKelasUpdateWalikelas(null);
        return 1;
    }

    const handleKelasUpdateShow = (data) => {
        if (!isKepalaSekolah(userData)) return 1;

        setKelasUpdateShow({ status: true, data: data });

        setKelasProgramKeahlian(data?.program_keahlian?.id || "");
        setKelasKelas(data?.nama?.split(" ")?.[0] || "");
        setKelasAlias(data?.program_keahlian?.alias || "");
        setKelasNomor(data?.nama?.split(" ")?.[2] || "");
        setKelasWalikelas(data?.users?.id || "");

        setKelasUpdateProgramKeahlian(null);
        setKelasUpdateKelas(null);
        setKelasUpdateNomor(null);
        setKelasUpdateWalikelas(null);
        return 1;
    }

    const handleKelasUpdate = async (data) => {
        if (!isKepalaSekolah(userData)) return 1;

        if (kelasKelas && kelasKelas !== "X" && kelasKelas !== "XI" && kelasKelas !== "XII") {
            return Swal.fire({
                title: "Oops!",
                text: "Kelas yang dimasukkan tidak valid.",
                icon: "error",
            });
        } else if (kelasNomor && kelasNomor !== "1" && kelasNomor !== "2" && kelasNomor !== "3" && kelasNomor !== "4" && kelasNomor !== "5" && kelasNomor !== "6" && kelasNomor !== "7" && kelasNomor !== "8" && kelasNomor !== "9" && kelasNomor !== "10") {
            return Swal.fire({
                title: "Oops!",
                text: "Kelas nomor yang dimasukkan tidak valid.",
                icon: "error",
            });
        }

        setIsLoading(true);

        const formData = new FormData();
        if (kelasUpdateKelas) formData.append("kelas", kelasUpdateKelas);
        if (kelasUpdateProgramKeahlian) formData.append("program_keahlians_id", kelasUpdateProgramKeahlian);
        if (kelasUpdateNomor) formData.append("nomor", kelasUpdateNomor);
        if (kelasUpdateWaliKelas) formData.append("users_id", kelasUpdateWaliKelas);

        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        axios.defaults.headers.common['Accept'] = `application/json`;
        await axios.post(`${process.env.REACT_APP_API_URL}/api/kelas/update/${data?.id}`, formData).then((res) => {
            setIsLoading(false);
            setIsPageUpdate(true);

            handleKelasUpdateClose();
            
            return Swal.fire({ title: "Success!", text: res.data.message, icon: "success" });
        }).catch((err) => {
            setIsLoading(false);

            if (err.response?.data?.statusCode === 422) {
                return Swal.fire({ title: "Oops!", text: err.response.data?.errors?.kelas || err.response.data?.errors?.program_keahlians_id || err.response.data?.errors?.nomor || err.response.data?.errors?.users_id, icon: "error" });
            } else if (err.response?.data?.statusCode === 403 || err.response?.data?.statusCode === 404 || err.response?.data?.statusCode === 409) {
                return Swal.fire({ title: "Oops!", text: err.response.data.message, icon: "error" });
            } else {
                return Swal.fire({title: "Oops!", text: "Something went wrong, please try again later.", icon: "error" });
            }
        })
        return 1;
    }
    // End of Kelas Update


    // Kelas Destroy
    const handleKelasDestroy = async (data) => {
        if (!isKepalaSekolah(userData)) return 1;

        Swal.fire({
            title: "Are you sure?",
            text: `Anda ingin menghapus kelas '${data["nama"]}'?`,
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Yes",
        }).then(async (r) => {
            if (r.isConfirmed) {
                setIsLoading(true);
                // 
                axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
                axios.defaults.headers.common['Accept'] = `application/json`;
                await axios.delete(`${process.env.REACT_APP_API_URL}/api/kelas/destroy/${data?.id}`).then((res) => {
                    setIsLoading(false);
                    setIsPageUpdate(true);

                    return Swal.fire({ title: "Success!", text: res.data.message, icon: "success" });
                }).catch((err) => {
                    setIsLoading(false);
                    
                    if (err.response.data.statusCode === 403 || err.response.data.statusCode === 404) {
                        return Swal.fire({ title: "Oops!", text: err.response.data.message, icon: "error" });
                    } else {
                        return Swal.fire({title: "Oops!", text: "Something went wrong, please try again later.", icon: "error" });
                    }
                })
            }
        })
        return 1;
    }
    // End of Kelas Destroy

    
    // Kelas Program Keahlian
    const handleKelasProgramKeahlianChange = (e) => {
        if (!isKepalaSekolah(userData)) return 1;

        setKelasProgramKeahlian(e.target.value);
        setKelasUpdateProgramKeahlian(e.target.value);

        const programKeahlian = programKeahlianData.find(item => item.id === Number(e.target.value));
        setKelasAlias(programKeahlian?.alias);
        return 1;
    }
    // End of Kelas Program Keahlian


    return (
        <section id="kelas" className="kelas">
            {/* SideBar */}
            <SideBar isActive="kelas" />

            {/* NavigationBar */}
            <NavigationBar />

            <div className="body-wrapper">
                {!isPageLoading ? (
                    <div className="body-wrapper-inner">
                        <div className="card mb-4 kelas-card">
                            <div className="card-body">
                                <div className="d-sm-flex d-block align-items-center justify-content-between mb-3">
                                    <div className="mb-3 mb-sm-0">
                                        <h5 className="card-title fw-semibold m-0 p-0">Kelas</h5>
                                    </div>
                                    <div className="d-flex align-items-center justify-content-center gap-2">
                                        <select className="form-select" onChange={(e) => setKelasSelected(e.target.value)}>
                                            <option value="X">X</option>
                                            <option value="XI">XI</option>
                                            <option value="XII">XII</option>
                                        </select>
                                        {isKepalaSekolah(userData) && (
                                            <Button variant="outline-success" disabled={isLoading} onClick={handleKelasStoreShow}>
                                                {isLoading ? <Spinner size="sm" /> : <PlusLg />}
                                            </Button>
                                        )}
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
                                                            <Button variant="outline-primary" disabled={isLoading} onClick={() => navigate(`/kelas/${item?.id}`)}>
                                                                {isLoading ? <Spinner size="sm" /> : <EyeFill />}
                                                            </Button>
                                                            {isKepalaSekolah(userData) && (
                                                                <>
                                                                    <Button variant="outline-warning" disabled={isLoading} onClick={() => handleKelasUpdateShow(item)}>
                                                                        {isLoading ? <Spinner size="sm" /> : <PencilFill />}
                                                                    </Button>
                                                                    <Button variant="outline-danger" disabled={isLoading} onClick={() => handleKelasDestroy(item)}>
                                                                        {isLoading ? <Spinner size="sm" /> : <TrashFill />}
                                                                    </Button>
                                                                </>
                                                            )}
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
                            <Placeholder className="card mb-4 kelas-card" style={{ width: "100%", height: "500px" }} />
                        </Placeholder>
                    </div>
                )}
            </div>


            {/* Modal Store Kelas */}
            <Modal show={kelasStoreShow} onHide={handleKelasStoreClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Store Kelas</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group className="mb-3">
                        <Form.Label>Program Keahlian</Form.Label>
                        <Form.Select defaultValue="" onChange={handleKelasProgramKeahlianChange}>
                            <option value="" disabled>Select Program Keahlian</option>
                            {programKeahlianData?.map((item, index) => (
                                <option key={index} value={item.id}>{item.name}</option>
                            ))}
                        </Form.Select>
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Kelas</Form.Label>
                        <div className="d-flex align-items-center justify-content-center gap-3">
                            <Form.Select defaultValue="" onChange={(e) => setKelasKelas(e.target.value)}>
                                <option value="" disabled>Select Kelas</option>
                                <option value="X">X</option>
                                <option value="XI">XI</option>
                                <option value="XII">XII</option>
                            </Form.Select>
                            <Form.Control type="text" value={kelasAlias || ""} disabled />
                            <Form.Select defaultValue="" onChange={(e) => setKelasNomor(e.target.value)}>
                                <option value="">Select Nomor</option>
                                <option value="1">1</option>
                                <option value="2">2</option>
                                <option value="3">3</option>
                                <option value="4">4</option>
                                <option value="5">5</option>
                                <option value="6">6</option>
                                <option value="7">7</option>
                                <option value="8">8</option>
                                <option value="9">9</option>
                                <option value="10">10</option>
                            </Form.Select>
                        </div>
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Wali Kelas</Form.Label>
                        <Form.Select defaultValue="" onChange={(e) => setKelasWalikelas(e.target.value)}>
                            <option value="">Select Wali Kelas</option>
                            {guruData?.map((item, index) => isGuru(item) && (
                                <option key={index} value={item.id}>{item.name}</option>
                            ))}
                        </Form.Select>
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleKelasStoreClose}>
                        Close
                    </Button>
                    <Button variant="primary" disabled={isLoading} onClick={handleKelasStore}>
                    {isLoading && <Spinner size="sm" className="me-1" />} Store
                    </Button>
                </Modal.Footer>
            </Modal>
            {/* End of Modal Store Kelas */}


            {/* Modal Update Kelas */}
            <Modal show={kelasUpdateShow["status"]} onHide={handleKelasUpdateClose}>
                <Modal.Header closeButton>
                    <Modal.Title>{kelasUpdateShow["data"]?.nama}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group className="mb-3">
                        <Form.Label>Program Keahlian</Form.Label>
                        <Form.Select onChange={handleKelasProgramKeahlianChange}>
                            <option value="" disabled>Select Program Keahlian</option>
                            {programKeahlianData?.map((item, index) => (
                                <option key={index} value={item.id} selected={kelasProgramKeahlian === item.id}>{item.name}</option>
                            ))}
                        </Form.Select>
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Kelas</Form.Label>
                        <div className="d-flex align-items-center justify-content-center gap-3">
                            <Form.Select defaultValue={kelasKelas || ""} onChange={(e) => setKelasUpdateKelas(e.target.value)}>
                                <option value="" disabled>Select Kelas</option>
                                <option value="X">X</option>
                                <option value="XI">XI</option>
                                <option value="XII">XII</option>
                            </Form.Select>
                            <Form.Control type="text" value={kelasAlias || ""} disabled />
                            <Form.Select defaultValue={kelasNomor || "0"} onChange={(e) => setKelasUpdateNomor(e.target.value)}>
                                <option value="0">Select Nomor</option>
                                <option value="1">1</option>
                                <option value="2">2</option>
                                <option value="3">3</option>
                                <option value="4">4</option>
                                <option value="5">5</option>
                                <option value="6">6</option>
                                <option value="7">7</option>
                                <option value="8">8</option>
                                <option value="9">9</option>
                                <option value="10">10</option>
                            </Form.Select>
                        </div>
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Wali Kelas</Form.Label>
                        <Form.Select onChange={(e) => setKelasUpdateWalikelas(e.target.value)}>
                            <option value="0">Select Wali Kelas</option>
                            {guruData?.map((item, index) => (item.id === kelasUpdateShow["data"]?.users?.id || isGuru(item)) && (
                                <option key={index} value={item.id} selected={kelasWaliKelas === item.id}>{item.name}</option>
                            ))}
                        </Form.Select>
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleKelasUpdateClose}>
                        Close
                    </Button>
                    <Button variant="primary" disabled={isLoading} onClick={() => handleKelasUpdate(kelasUpdateShow["data"])}>
                        {isLoading && <Spinner size="sm" className="me-1" />} Save Changes
                    </Button>
                </Modal.Footer>
            </Modal>
            {/* End of Modal Update Kelas */}
        </section>
    )
}

export default PageKelas