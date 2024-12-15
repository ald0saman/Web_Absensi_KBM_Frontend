import "./ProgramKeahlian.style.css";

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
import { Button, Spinner, Table, Modal, Form, Placeholder } from "react-bootstrap";

// React Bootstrap Icons
import { PencilFill, PlusLg, TrashFill } from "react-bootstrap-icons";

// Function
import { isKepalaSekolah, isKepalaProgramKeahlian, isGuru } from "../../Function/checkPermission";

// Sweet Alert 2
import Swal from "sweetalert2";

const PageProgramKeahlian = () => {
    const navigate = useNavigate();

    const [isPageLoading, setIsPageLoading] = useState(true);
    const [isPageUpdate, setIsPageUpdate] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const [userData, setUserData] = useState([]);
    const [accessToken, setAccessToken] = useState("");

    // Guru
    const [guruData, setGuruData] = useState([]);
    
    // Program Keahlian
    const [programKeahlianData, setProgramKeahlianData] = useState([]);
    
    // Program Keahlian Form Data
    const [programKeahlianName, setProgramKeahlianName] = useState("");
    const [programKeahlianAlias, setProgramKeahlianAlias] = useState("");
    const [programKeahlianKepala, setProgramKeahlianKepala] = useState("");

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
        }

        fetchData(localStorage.getItem("accessToken"));
        setIsPageUpdate(false);
    }, [isPageUpdate, navigate]);


    // Program Keahlian Store
    const [programKeahlianStoreShow, setProgramKeahlianStoreShow] = useState(false);

    const handleProgramKeahlianStoreClose = () => {
        if (!isKepalaSekolah(userData)) return 1;

        setProgramKeahlianStoreShow(false);
        setProgramKeahlianName("");
        setProgramKeahlianAlias("");
        setProgramKeahlianKepala("");
        return 1;
    };
    
    const handleProgramKeahlianStoreShow = () => {
        if (!isKepalaSekolah(userData)) return 1;

        setProgramKeahlianStoreShow(true);
        setProgramKeahlianName("");
        setProgramKeahlianAlias("");
        setProgramKeahlianKepala("");
        return 1;
    };

    const handleProgramKeahlianStore = async () => {
        if (!isKepalaSekolah(userData)) return 1;

        const regexProgramKeahlianName = /^[a-zA-Z .]+$/;
        const regexProgramKeahlianAlias = /^[a-zA-Z .]+$/;

        if (programKeahlianName === "" || programKeahlianName?.length === 0 || programKeahlianName === null || programKeahlianName === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan masukkan program keahlian nama.",
                icon: "error",
            });
        } else if (programKeahlianName && !regexProgramKeahlianName.test(programKeahlianName)) {
            return Swal.fire({
                title: "Oops!",
                text: "Program keahlian nama hanya boleh menggunakan huruf besar, huruf kecil, titik, dan spasi.",
                icon: "error",
            });
        } else if (programKeahlianAlias === "" || programKeahlianAlias?.length === 0 || programKeahlianAlias === null || programKeahlianAlias === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan masukkan program keahlian alias.",
                icon: "error",
            });
        } else if (programKeahlianAlias && !regexProgramKeahlianAlias.test(programKeahlianAlias)) {
            return Swal.fire({
                title: "Oops!",
                text: "Program keahlian alias hanya boleh menggunakan huruf besar, huruf kecil, titik, dan spasi.",
                icon: "error",
            });
        } 

        setIsLoading(true);

        const formData = new FormData();
        formData.append("name", programKeahlianName);
        formData.append("alias", programKeahlianAlias);
        if (programKeahlianKepala) formData.append("users_id", programKeahlianKepala);

        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        axios.defaults.headers.common['Accept'] = `application/json`;
        await axios.post(`${process.env.REACT_APP_API_URL}/api/program_keahlian/store`, formData).then((res) => {
            setIsLoading(false);
            setIsPageUpdate(true);
            
            handleProgramKeahlianStoreClose();

            return Swal.fire({ title: "Success!", text: res.data.message, icon: "success" });
        }).catch((err) => {
            setIsLoading(false);

            if (err.response?.data?.statusCode === 403 || err.response?.data?.statusCode === 404 || err.response?.data?.statusCode === 409) {
                return Swal.fire({ title: "Oops!", text: err.response?.data?.message, icon: "error" });
            } else if (err.response?.data?.statusCode === 422) {
                return Swal.fire({ title: "Oops!", text: err.response?.data?.errors?.name || err.response?.data?.errors?.alias || err.response?.data?.errors?.users_id, icon: "error" });
            } else {
                return Swal.fire({title: "Oops!", text: "Something went wrong, please try again later.", icon: "error" });
            }
        })
        return 1;
    }
    // End of Program Keahlian Store


    // Program Keahlian Update
    const [programKeahlianUpdateShow, setProgramKeahlianUpdateShow] = useState({ status: false });

    const handleProgramKeahlianUpdateClose = () => {
        if (!isKepalaSekolah(userData) && !isKepalaProgramKeahlian(userData, programKeahlianData.find(item => item?.users?.id === userData?.id))) return 1;

        setProgramKeahlianUpdateShow({ status: false });
        setProgramKeahlianName("");
        setProgramKeahlianAlias("");
        setProgramKeahlianKepala("");
        return 1;
    };

    const handleProgramKeahlianUpdateShow = (data) => {
        if (!isKepalaSekolah(userData) && !isKepalaProgramKeahlian(userData, programKeahlianData.find(item => item?.users?.id === userData?.id))) return 1;

        setProgramKeahlianUpdateShow({ status: true, data: data });
        setProgramKeahlianName("");
        setProgramKeahlianAlias("");
        setProgramKeahlianKepala("");
        return 1;
    };

    const handleProgramKeahlianUpdate = async (data) => {
        if (!isKepalaSekolah(userData) && !isKepalaProgramKeahlian(userData, programKeahlianData.find(item => item?.users?.id === userData?.id))) return 1;

        const regexProgramKeahlianName = /^[a-zA-Z .]+$/;
        const regexProgramKeahlianAlias = /^[a-zA-Z .]+$/;

        if (programKeahlianName && !regexProgramKeahlianName.test(programKeahlianName)) {
            return Swal.fire({
                title: "Oops!",
                text: "Program keahlian nama hanya boleh menggunakan huruf besar, huruf kecil, titik, dan spasi.",
                icon: "error",
            });
        } else if (programKeahlianAlias && !regexProgramKeahlianAlias.test(programKeahlianAlias)) {
            return Swal.fire({
                title: "Oops!",
                text: "Program keahlian alias hanya boleh menggunakan huruf besar, huruf kecil, titik, dan spasi.",
                icon: "error",
            });
        } 

        setIsLoading(true);

        const formData = new FormData();
        if (programKeahlianName) formData.append("name", programKeahlianName);
        if (programKeahlianAlias) formData.append("alias", programKeahlianAlias);
        if (programKeahlianKepala && isKepalaSekolah(userData)) formData.append("users_id", programKeahlianKepala);

        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        axios.defaults.headers.common['Accept'] = `application/json`;
        await axios.post(`${process.env.REACT_APP_API_URL}/api/program_keahlian/update/${data?.id}`, formData).then((res) => {
            setIsLoading(false);
            setIsPageUpdate(true);
            
            handleProgramKeahlianUpdateClose();

            return Swal.fire({ title: "Success!", text: res.data.message, icon: "success" });
        }).catch((err) => {
            setIsLoading(false);

            if (err.response?.data?.statusCode === 403 || err.response?.data?.statusCode === 404 || err.response?.data?.statusCode === 409) {
                return Swal.fire({ title: "Oops!", text: err.response?.data?.message, icon: "error" });
            } else if (err.response?.data?.statusCode === 422) {
                return Swal.fire({ title: "Oops!", text: err.response?.data?.errors?.name || err.response?.data?.errors?.alias || err.response?.data?.errors?.users_id, icon: "error" });
            } else {
                return Swal.fire({title: "Oops!", text: "Something went wrong, please try again later.", icon: "error" });
            }
        })
        return 1;
    }
    // End of Program Keahlian Update


    // Program Keahlian Destroy
    const handleProgramKeahlianDestroy = async (data) => {
        if (!isKepalaSekolah(userData)) return 1;
        
        Swal.fire({
            title: "Are you sure?",
            text: `Anda ingin menghapus program keahlian '${data["name"]}'?`,
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Yes",
        }).then(async (r) => {
            if (r.isConfirmed) {
                setIsLoading(true);
                // 
                axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
                axios.defaults.headers.common['Accept'] = `application/json`;
                await axios.delete(`${process.env.REACT_APP_API_URL}/api/program_keahlian/destroy/${data["id"]}`).then((res) => {                    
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
    // End of Program Keahlian Destroy


    return (
        <section id="program-keahlian" className="program-keahlian">
            {/* SideBar */}
            <SideBar isActive="program-keahlian" />

            {/* NavigationBar */}
            <NavigationBar />
            
            <div className="body-wrapper">
                {!isPageLoading ? (
                    <div className="body-wrapper-inner">
                        <div className="card mb-4 program-keahlian-card">
                            <div className="card-body">
                                <div className="d-flex align-items-center justify-content-between mb-3">
                                    <div>
                                        <h5 className="card-title fw-semibold m-0 p-0">Program Keahlian</h5>
                                    </div>
                                    <div>
                                        {isKepalaSekolah(userData) && (
                                            <Button variant="outline-success" disabled={isLoading} onClick={handleProgramKeahlianStoreShow}>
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
                                            <th>Alias</th>
                                            <th>Kepala Program Keahlian</th>
                                            {(isKepalaSekolah(userData) || isKepalaProgramKeahlian(userData, programKeahlianData.find(item => item?.users?.id === userData?.id))) && <th>Aksi</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {programKeahlianData && programKeahlianData?.length > 0 ? (
                                            programKeahlianData?.map((item, index) => (
                                                <tr key={index}>
                                                    <td>{index + 1}</td>
                                                    <td>{item.name}</td>
                                                    <td>{item.alias}</td>
                                                    <td>{item.users?.name || "-"}</td>
                                                    {(isKepalaSekolah(userData) || isKepalaProgramKeahlian(userData, item)) ? (
                                                        <td>
                                                            <div className="d-flex flex-column flex-md-row align-items-center justify-content-center gap-1">
                                                                <Button variant="outline-warning" disabled={isLoading} onClick={() => handleProgramKeahlianUpdateShow(item)}>
                                                                    {isLoading ? <Spinner size="sm" /> : <PencilFill />}
                                                                </Button>
                                                                {isKepalaSekolah(userData) && (
                                                                    <Button variant="outline-danger" disabled={isLoading} onClick={() => handleProgramKeahlianDestroy(item)}>
                                                                        {isLoading ? <Spinner size="sm" /> : <TrashFill />}
                                                                    </Button>
                                                                )}
                                                            </div>
                                                        </td>
                                                    ) : (isKepalaProgramKeahlian(userData, programKeahlianData.find(item => item?.users?.id === userData?.id)) && (
                                                        <td>
                                                            <div className="d-flex flex-column flex-md-row align-items-center justify-content-center gap-1">
                                                                -
                                                            </div>
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={(isKepalaSekolah(userData) || isKepalaProgramKeahlian(userData, programKeahlianData.find(item => item?.users?.id === userData?.id))) ? 5 : 4} className="text-center">Tidak ada data program keahlian.</td>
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
                            <Placeholder className="card mb-4 program-keahlian-card" style={{ width: "100%", height: "500px" }} />
                        </Placeholder>
                    </div>
                )}
            </div>

            {/* Modal Store Program Keahlian */}
            <Modal show={programKeahlianStoreShow} onHide={handleProgramKeahlianStoreClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Store Program Keahlian</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group className="mb-3">
                        <Form.Label>Nama</Form.Label>
                        <Form.Control type="text" placeholder="Enter name" onChange={(e) => setProgramKeahlianName(e.target.value)} />
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Alias</Form.Label>
                        <Form.Control type="text" placeholder="Enter alias" onChange={(e) => setProgramKeahlianAlias(e.target.value)} />
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Kepala Program Keahlian</Form.Label>
                        <Form.Select onChange={(e) => setProgramKeahlianKepala(e.target.value)}>
                            <option disabled selected>Select Kepala Program Keahlian</option>
                            {guruData?.map((item, index) => isGuru(item) && (
                                <option key={index} value={item.id}>{item.name}</option>
                            ))}
                        </Form.Select>
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleProgramKeahlianStoreClose}>
                        Close
                    </Button>
                    <Button variant="primary" disabled={isLoading} onClick={handleProgramKeahlianStore}>
                        {isLoading && <Spinner size="sm" className="me-1" />} Store
                    </Button>
                </Modal.Footer>
            </Modal>
            {/* End of Modal Store Program Keahlian */}
            

            {/* Modal Update Program Keahlian */}
            <Modal show={programKeahlianUpdateShow["status"]} onHide={handleProgramKeahlianUpdateClose}>
                <Modal.Header closeButton>
                    <Modal.Title>{programKeahlianUpdateShow["data"]?.name}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group className="mb-3">
                        <Form.Label>Nama</Form.Label>
                        <Form.Control type="text" placeholder="Enter name" defaultValue={programKeahlianUpdateShow["data"]?.name} onChange={(e) => setProgramKeahlianName(e.target.value)} />
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Alias</Form.Label>
                        <Form.Control type="text" placeholder="Enter alias" defaultValue={programKeahlianUpdateShow["data"]?.alias} onChange={(e) => setProgramKeahlianAlias(e.target.value)} />
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Kepala Program Keahlian</Form.Label>
                        <Form.Select disabled={!isKepalaSekolah(userData)} onChange={(e) => setProgramKeahlianKepala(e.target.value)}>
                            <option value="0" selected>Select Kepala Program Keahlian</option>
                            {guruData?.map((item, index) => (item.id === programKeahlianUpdateShow["data"]?.users?.id || isGuru(item)) && (
                                <option key={index} value={item.id} selected={item.id === programKeahlianUpdateShow["data"]?.users?.id}>{item.name}</option>
                            ))}
                        </Form.Select>
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleProgramKeahlianUpdateClose}>
                        Close
                    </Button>
                    <Button variant="primary" disabled={isLoading} onClick={() => handleProgramKeahlianUpdate(programKeahlianUpdateShow["data"])}>
                        {isLoading && <Spinner size="sm" className="me-1" />} Save Changes
                    </Button>
                </Modal.Footer>
            </Modal>
            {/* End of Modal Update Program Keahlian */}
        </section>
    )
}

export default PageProgramKeahlian