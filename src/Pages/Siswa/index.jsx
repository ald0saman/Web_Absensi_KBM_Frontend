import "./Siswa.style.css";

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
import { Button, Spinner, Table, Pagination, InputGroup, Form, Modal, Placeholder } from "react-bootstrap";

// React Bootstrap Icons
import { PencilFill, PlusLg, TrashFill, Search } from "react-bootstrap-icons";

// Function
import { isKepalaSekolah } from "../../Function/checkPermission";

// Sweet Alert 2
import Swal from "sweetalert2";

const PageSiswa = () => {
    const navigate = useNavigate();

    const [isPageLoading, setIsPageLoading] = useState(true);
    const [isPageUpdate, setIsPageUpdate] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const [userData, setUserData] = useState([]);
    const [accessToken, setAccessToken] = useState("");

    // Siswa
    const [siswaData, setSiswaData] = useState([]);
    const [siswaCount, setSiswaCount] = useState(1);
    const [siswaSearch, setSiswaSearch] = useState("");

    // Siswa Form Data
    const [siswaKelasId, setSiswaKelasId] = useState(null);
    const [siswaNama, setSiswaNama] = useState(null);

    // Kelas
    const [kelasSelected, setKelasSelected] = useState("X");
    const [kelasData, setKelasData] = useState([]);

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
            await axios.get(`${process.env.REACT_APP_API_URL}/api/siswa/show`).then((res) => {
                setSiswaData(res.data.data);
            }).catch((err) => {
                setSiswaData([]);
            })

            axios.defaults.headers.common['Authorization'] = `Bearer ${fetchAccessToken}`;
            axios.defaults.headers.common['Accept'] = `application/json`;
            await axios.get(`${process.env.REACT_APP_API_URL}/api/kelas/index`).then((res) => {
                setKelasData(res.data.data);
            }).catch((err) => {
                setKelasData([]);
            })

            await setIsPageLoading(false);
            return 1;
        }

        fetchData(localStorage.getItem("accessToken"));
        setIsPageUpdate(false);
    }, [isPageUpdate, navigate]);


    // Siswa Show
    const handleSiswaShow = async (e) => {
        setSiswaCount(e);

        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        axios.defaults.headers.common['Accept'] = `application/json`;
        await axios.get(`${process.env.REACT_APP_API_URL}/api/siswa/show?page=${e}&search=${siswaSearch}`).then((res) => {
            setSiswaData(res.data.data);
        }).catch((err) => {
            setSiswaData([]);
        })
        return 1;
    }
    // End of Siswa Show


    // Siswa Search
    const handleSiswaSearch = async (e) => {
        setSiswaSearch(e.target.value);

        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        axios.defaults.headers.common['Accept'] = `application/json`;
        await axios.get(`${process.env.REACT_APP_API_URL}/api/siswa/show?page=${siswaCount}&search=${e.target.value}`).then((res) => {
            setSiswaData(res.data.data);
        }).catch((err) => {
            setSiswaData([]);
        })
        return 1;
    }
    // End of Siswa Search


    // Siswa Store
    const [siswaStoreShow, setSiswaStoreShow] = useState(false);

    const handleSiswaStoreClose = () => {
        if (!isKepalaSekolah(userData)) return 1;
        
        setSiswaStoreShow(false);
        setSiswaKelasId(null);
        setSiswaNama(null);
        return 1;
    }
    
    const handleSiswaStoreShow = () => {
        if (!isKepalaSekolah(userData)) return 1;
        
        setSiswaStoreShow(true);
        setSiswaKelasId(null);
        setSiswaNama(null);
        return 1;
    }

    const handleSiswaStore = async () => {
        if (!isKepalaSekolah(userData)) return 1;

        const regexSiswaNama = /^[a-zA-Z .]+$/;
        
        if (siswaKelasId === "" || siswaKelasId?.length === 0 || siswaKelasId === null || siswaKelasId === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan pilih kelas.",
                icon: "error",
            });
        } else if (siswaNama === "" || siswaNama?.length === 0 || siswaNama === null || siswaNama === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan masukkan nama.",
                icon: "error",
            });
        } else if (siswaNama && !regexSiswaNama.test(siswaNama)) {
            return Swal.fire({
                title: "Oops!",
                text: "Nama hanya boleh menggunakan huruf besar, huruf kecil, titik, dan spasi.",
                icon: "error",
            });
        }

        setIsLoading(true);

        const formData = new FormData();
        formData.append("kelas_id", siswaKelasId);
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
    const [siswaUpdateShow, setSiswaUpdateShow] = useState({ status: false });

    const handleSiswaUpdateClose = () => {
        if (!isKepalaSekolah(userData)) return 1;
        
        setSiswaUpdateShow({ status: false });

        setKelasSelected("X");
        setSiswaKelasId(null);
        setSiswaNama(null);
        return 1;
    }

    const handleSiswaUpdateShow = async (data) => {
        if (!isKepalaSekolah(userData)) return 1;
        
        setSiswaUpdateShow({ status: true, data: data });

        setKelasSelected(data?.kelas?.kelas);
        setSiswaKelasId(null);
        setSiswaNama(null);
        return 1;
    }

    const handleSiswaUpdate = async (data) => {
        if (!isKepalaSekolah(userData)) return 1;

        const regexSiswaNama = /^[a-zA-Z .]+$/;

        if (siswaNama && !regexSiswaNama.test(siswaNama)) {
            return Swal.fire({
                title: "Oops!",
                text: "Nama hanya boleh menggunakan huruf besar, huruf kecil, titik, dan spasi.",
                icon: "error",
            });
        }
        
        setIsLoading(true);

        const formData = new FormData();
        if (siswaKelasId) formData.append("kelas_id", siswaKelasId);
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
    const handleSiswaDestroy = async (data) => {
        if (!isKepalaSekolah(userData)) return 1;
        
        Swal.fire({
            title: "Are you sure?",
            text: `You want to delete student '${data?.nama}'?`,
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
                    
                    handleSiswaUpdateClose();
                    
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
        <section id="siswa" className="siswa">
            {/* SideBar */}
            <SideBar isActive="siswa" />

            {/* NavigationBar */}
            <NavigationBar />

            <div className="body-wrapper">
                {!isPageLoading ? (
                    <div className="body-wrapper-inner">
                        <div className="card mb-4 siswa-card">
                            <div className="card-body">
                                <div className="d-sm-flex d-block align-items-center justify-content-between mb-3">
                                    <div className="mb-3 mb-sm-0">
                                        <h5 className="card-title fw-semibold m-0 p-0">Siswa</h5>
                                    </div>
                                    <div className="d-flex align-items-center justify-content-center gap-2">
                                        <InputGroup>
                                            <InputGroup.Text><Search /></InputGroup.Text>
                                            <Form.Control placeholder="Search" onChange={(e) => handleSiswaSearch(e)} />
                                        </InputGroup>

                                        {isKepalaSekolah(userData) && (
                                            <Button variant="outline-success" disabled={isLoading} onClick={handleSiswaStoreShow}>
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
                                            <th>Kelas</th>
                                            {isKepalaSekolah(userData) && <th>Aksi</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {siswaData?.["data"] && siswaData?.["data"]?.length > 0 ? (
                                            siswaData?.["data"]?.map((item, index) => (
                                                <tr key={index}>
                                                    <td>{siswaData["current_page"]*10-10+index+1}</td>
                                                    <td>{item["nama"]}</td>
                                                    <td>{item["kelas"]?.["nama"]}</td>
                                                    {isKepalaSekolah(userData) && (
                                                        <td>
                                                            <div className="d-flex flex-column flex-md-row align-items-center justify-content-center gap-1">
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
                                                <td colSpan={isKepalaSekolah(userData) ? 4 : 3} className="text-center">Tidak ada data siswa.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </Table>
                                <Pagination className="d-flex align-items-center justify-content-center mt-3 mb-0">
                                    <Pagination.First onClick={() => handleSiswaShow(1)} />
                                    <Pagination.Prev onClick={() => siswaCount > 1 && handleSiswaShow(siswaData["current_page"] - 1)} />
                                    <Pagination.Item disabled>{siswaData["current_page"]} / {siswaData["last_page"]}</Pagination.Item>
                                    <Pagination.Next onClick={() => siswaCount < siswaData["last_page"] && handleSiswaShow(siswaData["current_page"] + 1)} />
                                    <Pagination.Last onClick={() => handleSiswaShow(siswaData["last_page"])} />
                                </Pagination>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="body-wrapper-inner">
                        <Placeholder animation="glow">
                            <Placeholder className="card mb-4 siswa-card" style={{ width: "100%", height: "500px" }} />
                        </Placeholder>
                    </div>
                )}
            </div>


            {/* Modal Siswa Store */}
            <Modal show={siswaStoreShow} onHide={handleSiswaStoreClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Store Siswa</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group className="mb-3">
                        <Form.Label>Kelas</Form.Label>
                        <div className="d-flex align-items-center justify-content-center gap-3">
                            <Form.Select onChange={(e) => setKelasSelected(e.target.value)}>
                                <option value="X">X</option>
                                <option value="XI">XI</option>
                                <option value="XII">XII</option>
                            </Form.Select>
                            <Form.Select onChange={(e) => setSiswaKelasId(e.target.value)}>
                                <option value="">Select Kelas</option>
                                {kelasData?.[kelasSelected]?.map((item, index) => (
                                    <option key={index} value={item.id}>{item.nama}</option>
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
            {/* End of Modal Siswa Store */}


            {/* Modal Siswa Update */}
            <Modal show={siswaUpdateShow["status"]} onHide={handleSiswaUpdateClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Update Siswa</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group className="mb-3">
                        <Form.Label>Kelas</Form.Label>
                        <div className="d-flex align-items-center justify-content-center gap-3">
                            <Form.Select defaultValue={siswaUpdateShow["data"]?.["kelas"]?.["kelas"] || "X"} onChange={(e) => setKelasSelected(e.target.value)}>
                                <option value="X">X</option>
                                <option value="XI">XI</option>
                                <option value="XII">XII</option>
                            </Form.Select>
                            <Form.Select onChange={(e) => setSiswaKelasId(e.target.value)}>
                                <option value="">Select Kelas</option>
                                {kelasData?.[kelasSelected]?.map((item, index) => (
                                    <option key={index} value={item.id} selected={siswaUpdateShow["data"]?.["kelas"]?.["id"] === item.id}>{item.nama}</option>
                                ))}
                            </Form.Select>
                        </div>
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Nama</Form.Label>
                        <Form.Control type="text" placeholder="Enter student name" defaultValue={siswaUpdateShow["data"]?.["nama"]} onChange={(e) => setSiswaNama(e.target.value)} />
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleSiswaUpdateClose}>
                        Close
                    </Button>
                    <Button variant="primary" disabled={isLoading} onClick={() => handleSiswaUpdate(siswaUpdateShow["data"])}>
                        {isLoading && <Spinner size="sm" className="me-1" />} Save Changes
                    </Button>
                </Modal.Footer>
            </Modal>
            {/* End of Modal Siswa Update */}
        </section>
    )
}

export default PageSiswa