import "./KelasShow.style.css";

// SideBar
import SideBar from "../../../Components/SideBar";

// NavigationBar
import NavigationBar from "../../../Components/NavigationBar";

// React Router Dom
import { useNavigate, useParams } from "react-router-dom";

// React
import { useEffect, useState } from "react";

// Axios
import axios from "axios";

// Function
import { isKepalaSekolah, isWaliKelas } from "../../../Function/checkPermission";

// React Bootstrap
import { Button, Form, Modal, Spinner, Table, Placeholder } from "react-bootstrap";

// React Bootstrap Icons
import { PencilFill, PlusLg, TrashFill } from "react-bootstrap-icons";

// Sweet Alert 2
import Swal from "sweetalert2";

const PageKelasShow = () => {
    const navigate = useNavigate();
    
    const { id_kelas } = useParams();

    const [isPageLoading, setIsPageLoading] = useState(true);
    const [isPageUpdate, setIsPageUpdate] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const [userData, setUserData] = useState([]);
    const [accessToken, setAccessToken] = useState("");

    // Kelas Data
    const [kelasData, setKelasData] = useState([]);
    
    // Kelas List
    const [kelasList, setKelasList] = useState([]);

    // Siswa Form Data
    const [siswaKelasSelected, setSiswaKelasSelected] = useState(null);
    const [siswaKelas, setSiswaKelas] = useState(null);
    const [siswaNama, setSiswaNama] = useState(null);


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
            await axios.get(`${process.env.REACT_APP_API_URL}/api/kelas/show/${id_kelas}`).then((res) => {
                setKelasData(res.data.data);
            }).catch((err) => {
                setKelasData([]);
            })

            axios.defaults.headers.common['Authorization'] = `Bearer ${fetchAccessToken}`;
            axios.defaults.headers.common['Accept'] = `application/json`;
            await axios.get(`${process.env.REACT_APP_API_URL}/api/kelas/index`).then((res) => {
                setKelasList(res.data.data);
            }).catch((err) => {
                setKelasList([]);
            })

            await setIsPageLoading(false);
            return 1;
        };

        fetchData(localStorage.getItem("accessToken"));
        setIsPageUpdate(false);
    }, [isPageUpdate, navigate, id_kelas]);


    // Siswa Store
    const [siswaStoreShow, setSiswaStoreShow] = useState(false);

    const handleSiswaStoreClose = () => {
        if (!isKepalaSekolah(userData) && !isWaliKelas(userData, kelasData)) return 1;

        setSiswaStoreShow(false);

        setSiswaNama(null);
        return 1;
    }

    const handleSiswaStoreShow = (data) => {
        if (!isKepalaSekolah(userData) && !isWaliKelas(userData, kelasData)) return 1;

        setSiswaStoreShow(true);

        setSiswaNama(null);
        return 1;
    }

    const handleSiswaStore = async () => {
        if (!isKepalaSekolah(userData) && !isWaliKelas(userData, kelasData)) return 1;

        const regexSiswaNama = /^[a-zA-Z .]+$/;

        if (siswaNama === "" || siswaNama?.length === 0 || siswaNama === null || siswaNama === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan masukkan nama siswa.",
                icon: "error",
            });
        } else if (siswaNama && !regexSiswaNama.test(siswaNama)) {
            return Swal.fire({
                title: "Oops!",
                text: "Nama siswa hanya boleh menggunakan huruf besar, huruf kecil, titik, dan spasi.",
                icon: "error",
            });
        }

        setIsLoading(true);

        const formData = new FormData();
        formData.append("kelas_id", kelasData?.id);
        formData.append("nama", siswaNama);

        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        axios.defaults.headers.common['Accept'] = `application/json`;
        await axios.post(`${process.env.REACT_APP_API_URL}/api/siswa/store`, formData).then((res) => {
            setIsLoading(false);
            setIsPageUpdate(true);

            handleSiswaStoreClose();
            
            return Swal.fire({ title: "Success!", text: res.data.message, icon: "success" });
        }).catch((err) => {
            setIsLoading(false);

            if (err.response?.data?.statusCode === 422) {
                return Swal.fire({ title: "Oops!", text: err.response.data?.errors?.kelas_id || err.response.data?.errors?.nama, icon: "error" });
            } else if (err.response?.data?.statusCode === 403 || err.response?.data?.statusCode === 404) {
                return Swal.fire({ title: "Oops!", text: err.response.data.message, icon: "error" });
            } else {
                return Swal.fire({title: "Oops!", text: "Something went wrong, please try again later.", icon: "error" });
            }
        })
        return 1;
    }
    // End of Siswa Store


    // Siswa Update
    const [siswaUpdateShow, setSiswaUpdateShow] = useState({ status: false, data: null});

    const handleSiswaUpdateClose = () => {
        if (!isKepalaSekolah(userData) && !isWaliKelas(userData, kelasData)) return 1;

        setSiswaKelas(null);
        setSiswaNama(null);
        
        setSiswaUpdateShow({ status: false, data: null});
        return 1;
    }

    const handleSiswaUpdateShow = (data) => {
        if (!isKepalaSekolah(userData) && !isWaliKelas(userData, kelasData)) return 1;

        setSiswaKelas(null);
        setSiswaNama(null);

        setSiswaUpdateShow({ status: true, data: data });
        return 1;
    }

    const handleSiswaUpdate = async (data) => {
        if (!isKepalaSekolah(userData) && !isWaliKelas(userData, kelasData)) return 1;

        const regexSiswaNama = /^[a-zA-Z .]+$/;

        if (siswaNama && !regexSiswaNama.test(siswaNama)) {
            return Swal.fire({
                title: "Oops!",
                text: "Nama siswa hanya boleh menggunakan huruf besar, huruf kecil, titik, dan spasi.",
                icon: "error",
            });
        }

        setIsLoading(true);

        const formData = new FormData();
        if (siswaKelas) formData.append("kelas_id", siswaKelas);
        if (siswaNama) formData.append("nama", siswaNama);

        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        axios.defaults.headers.common['Accept'] = `application/json`;
        await axios.post(`${process.env.REACT_APP_API_URL}/api/siswa/update/${data?.id}`, formData).then((res) => {
            setIsLoading(false);
            setIsPageUpdate(true);

            handleSiswaUpdateClose();
            
            return Swal.fire({ title: "Success!", text: res.data.message, icon: "success" });
        }).catch((err) => {
            setIsLoading(false);

            if (err.response?.data?.statusCode === 422) {
                return Swal.fire({ title: "Oops!", text: err.response.data?.errors?.kelas_id || err.response.data?.errors?.nama, icon: "error" });
            } else if (err.response?.data?.statusCode === 403 || err.response?.data?.statusCode === 404) {
                return Swal.fire({ title: "Oops!", text: err.response.data.message, icon: "error" });
            } else {
                return Swal.fire({title: "Oops!", text: "Something went wrong, please try again later.", icon: "error" });
            }
        })
        return 1;
    }
    // End of Siswa Update


    // Siswa Destroy
    const handleSiswaDestroy = (data) => {
        if (!isKepalaSekolah(userData) && !isWaliKelas(userData, kelasData)) return 1;
        
        Swal.fire({
            title: "Are you sure?",
            text: `Anda ingin menghapus siswa '${data?.nama}'?`,
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Yes",
        }).then(async (r) => {
            if (r.isConfirmed) {
                setIsLoading(true);
                // 
                axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
                axios.defaults.headers.common['Accept'] = `application/json`;
                await axios.delete(`${process.env.REACT_APP_API_URL}/api/siswa/destroy/${data?.id}`).then((res) => {
                    setIsLoading(false);
                    setIsPageUpdate(true);

                    return Swal.fire({ title: "Success!", text: res.data.message, icon: "success" });
                }).catch((err) => {
                    setIsLoading(false);

                    if (err.response?.data?.statusCode === 403 || err.response?.data?.statusCode === 404) {
                        return Swal.fire({ title: "Oops!", text: err.response.data.message, icon: "error" });
                    } else {
                        return Swal.fire({title: "Oops!", text: "Something went wrong, please try again later.", icon: "error" });
                    }
                })
            }
        });
        return 1;
    }
    // End of Siswa Destroy


    return (
        <section id="kelas-show" className="kelas-show">
            {/* SideBar */}
            <SideBar isActive="kelas" />

            {/* NavigationBar */}
            <NavigationBar />

            <div className="body-wrapper">
                {!isPageLoading ? (
                    <div className="body-wrapper-inner">
                        <div className="card mb-4 kelas-show-card">
                            <div className="card-body">
                                <div className="d-flex align-items-center justify-content-between mb-3">
                                    <div>
                                        <h5 className="card-title fw-semibold m-0 p-0">Kelas {kelasData?.nama && `- ${kelasData?.nama}`}</h5>
                                    </div>
                                    <div>
                                        {(isKepalaSekolah(userData) || isWaliKelas(userData, kelasData)) && (
                                            <Button variant="outline-success" disabled={isLoading} onClick={handleSiswaStoreShow}>
                                                {isLoading ? <Spinner size="sm" /> : <PlusLg />}
                                            </Button>
                                        )}
                                    </div>
                                </div>
                                <Table striped bordered hover className="m-0 p-0">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Nama</th>
                                            {(isKepalaSekolah(userData) || isWaliKelas(userData, kelasData)) && <th>Aksi</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {kelasData?.["siswa"] && kelasData?.["siswa"].length > 0 ? (
                                            kelasData?.["siswa"]?.map((item, index) => (
                                                <tr key={index}>
                                                    <td>{index + 1}</td>
                                                    <td>{item.nama}</td>
                                                    {(isKepalaSekolah(userData) || isWaliKelas(userData, kelasData)) && (
                                                        <td>
                                                            <div className="d-flex align-items-center justify-content-center gap-1">
                                                                <Button variant="outline-warning" disabled={isLoading} onClick={() => handleSiswaUpdateShow(item)}>
                                                                    {isLoading ? <Spinner size="sm" /> : <PencilFill />}
                                                                </Button>
                                                                <Button variant="outline-danger" disabled={isLoading} onClick={() => handleSiswaDestroy(item)}>
                                                                    {isLoading ? <Spinner size="sm" /> : <TrashFill />}
                                                                </Button>
                                                            </div>
                                                        </td>
                                                    )}
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={3} className="text-center">Tidak ada data siswa.</td>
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
                            <Placeholder className="card mb-4 kelas-show-card" style={{ width: "100%", height: "500px" }} />
                        </Placeholder>
                    </div>
                )}
            </div>
            
            
            {/* Modal Siswa Kelas Store */}
            <Modal show={siswaStoreShow} onHide={handleSiswaStoreClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Store Siswa</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group className="mb-3">
                        <Form.Label>Kelas</Form.Label>
                            <div className="d-flex align-items-center justify-content-center gap-3">
                                <Form.Select disabled defaultValue={kelasData?.kelas || ""}>
                                    <option value="X">X</option>
                                    <option value="XI">XI</option>
                                    <option value="XII">XII</option>
                                </Form.Select>
                                <Form.Select disabled>
                                    <option value="">Select Kelas</option>
                                    {kelasList?.[kelasData?.kelas]?.map((item, index) => (
                                        <option key={index} value={item.id} selected={kelasData?.id === item.id}>{item.nama}</option>
                                    ))}
                                </Form.Select>
                            </div>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Nama</Form.Label>
                        <Form.Control type="text" placeholder="Enter student name" onChange={(e) => setSiswaNama(e.target.value)} />
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleSiswaStoreClose}>
                        Close
                    </Button>
                    <Button variant="primary" disabled={isLoading} onClick={handleSiswaStore}>
                        {isLoading && <Spinner size="sm" className="me-1" />} Store
                    </Button>
                </Modal.Footer>
            </Modal>
            {/* End of Modal Siswa Kelas Store */}


            {/* Modal Siswa Update */}
            <Modal show={siswaUpdateShow["status"]} onHide={handleSiswaUpdateClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Update Siswa</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group className="mb-3">
                        <Form.Label>Kelas</Form.Label>
                        <div className="d-flex align-items-center justify-content-center gap-3">
                            <Form.Select defaultValue={siswaKelasSelected || kelasData?.kelas || "X"} onChange={(e) => setSiswaKelasSelected(e.target.value)}>
                                <option value="X">X</option>
                                <option value="XI">XI</option>
                                <option value="XII">XII</option>
                            </Form.Select>
                            <Form.Select onChange={(e) => setSiswaKelas(e.target.value)}>
                                <option value="">Select Kelas</option>
                                {kelasList?.[siswaKelasSelected || kelasData?.kelas || "X"]?.map((item, index) => (
                                    <option key={index} value={item.id} selected={kelasData?.id === item.id}>{item.nama}</option>
                                ))}
                            </Form.Select>
                        </div>
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Nama</Form.Label>
                        <Form.Control type="text" placeholder="Enter student name" defaultValue={siswaUpdateShow?.["data"]?.["nama"]} onChange={(e) => setSiswaNama(e.target.value)} />
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleSiswaUpdateClose}>
                        Close
                    </Button>
                    <Button variant="primary" disabled={isLoading} onClick={() => handleSiswaUpdate(siswaUpdateShow?.["data"])}>
                        {isLoading && <Spinner size="sm" className="me-1" />} Save Changes
                    </Button>
                </Modal.Footer>
            </Modal>
            {/* End of Modal Siswa Update */}
        </section>
    )
}

export default PageKelasShow