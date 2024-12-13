import "./Guru.style.css";

// SideBar
import SideBar from "../../Components/SideBar";

// NavigationBar
import NavigationBar from "../../Components/NavigationBar";

// React
import { useEffect, useState } from "react";

// React Router Dom
import { useNavigate } from "react-router-dom";

// Axios
import axios from "axios";

// Function
import { isKepalaSekolah } from "../../Function/checkPermission";

// React Bootstrap
import { Button, Spinner, Table, Pagination, Modal, Form, InputGroup, Placeholder } from "react-bootstrap";

// React Bootstrap Icons
import { EyeFill, EyeSlashFill, PencilFill, PlusLg, Search, TrashFill } from "react-bootstrap-icons";

// Sweet Alert 2
import Swal from "sweetalert2";

const PageGuru = () => {
    const navigate = useNavigate();

    const [isPageLoading, setIsPageLoading] = useState(true);
    const [isPageUpdate, setIsPageUpdate] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const [userData, setUserData] = useState([]);
    const [accessToken, setAccessToken] = useState("");

    // Guru
    const [guruData, setGuruData] = useState([]);
    const [guruCount, setGuruCount] = useState(1);
    const [guruSearch, setGuruSearch] = useState("");

    // Guru Form Data
    const [showPassword, setShowPassword] = useState(false);
    const [guruFullName, setGuruFullName] = useState("");
    const [guruUsername, setGuruUsername] = useState("");
    const [guruPassword, setGuruPassword] = useState("");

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
            await axios.get(`${process.env.REACT_APP_API_URL}/api/user/show`).then((res) => {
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

    // Guru Show
    const handleGuruShow = async (e) => {
        setGuruCount(e)

        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        axios.defaults.headers.common['Accept'] = `application/json`;
        await axios.get(`${process.env.REACT_APP_API_URL}/api/user/show?page=${e}&search=${guruSearch}`).then((res) => {
            setGuruData(res.data.data);
        }).catch((err) => {
            setGuruData([]);
        })
        return 1;
    }
    // End of Guru Show


    // Guru Search
    const handleGuruSearch = async (e) => {
        setGuruSearch(e.target.value);

        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        axios.defaults.headers.common['Accept'] = `application/json`;
        await axios.get(`${process.env.REACT_APP_API_URL}/api/user/show?page=${guruCount}&search=${e.target.value}`).then((res) => {
            setGuruData(res.data.data);
        }).catch((err) => {
            setGuruData([]);
        })
        return 1;
    }
    // End Guru Search


    // Guru Store
    const [guruStoreShow, setGuruStoreShow] = useState(false);

    const handleGuruStoreShow = () => {
        if (!isKepalaSekolah(userData)) return 1;
        
        setGuruStoreShow(true);
        setShowPassword(false);
        setGuruFullName("");
        setGuruUsername("");
        setGuruPassword("");
        return 1;
    }

    const handleGuruStoreClose = () => {
        if (!isKepalaSekolah(userData)) return 1;
        
        setGuruStoreShow(false);
        setShowPassword(false);
        setGuruFullName("");
        setGuruUsername("");
        setGuruPassword("");
        return 1;
    }

    const handleGuruStore = async () => {
        if (!isKepalaSekolah(userData)) return 1;
        
        const regexFullName = /^[a-zA-Z .]+$/;
        const regexUsername = /^[a-z0-9._]+$/;
        const regexPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

        if (guruFullName === "" || guruFullName.length === 0 || guruFullName === null || guruFullName === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan masukkan nama lengkap.",
                icon: "error",
            });
        } else if (!regexFullName.test(guruFullName)) {
            return Swal.fire({
                title: "Oops!",
                text: "Nama lengkap hanya boleh menggunakan huruf besar, huruf kecil, titik, dan spasi.",
                icon: "error",
            });
        } else if (guruUsername === "" || guruUsername.length === 0 || guruUsername === null || guruUsername === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan masukkan nama pengguna.",
                icon: "error",
            });
        } else if (!regexUsername.test(guruUsername)) {
            return Swal.fire({
                title: "Oops!",
                text: "Nama pengguna hanya boleh menggunakan huruf kecil, angka, titik, dan garis bawah.",
                icon: "error",
            });
        } else if (guruPassword === "" || guruPassword.length === 0 || guruPassword === null || guruPassword === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan masukkan kata sandi.",
                icon: "error",
            });
        } else if (!regexPassword.test(guruPassword)) {
            return Swal.fire({
                title: "Oops!",
                text: "Kata sandi minimal harus memiliki 8 karakter, terdiri dari huruf besar, huruf kecil, angka, dan simbol.",
                icon: "error",
            });
        }

        setIsLoading(true);

        const formData = new FormData();
        formData.append("name", guruFullName);
        formData.append("username", guruUsername);
        formData.append("password", guruPassword);

        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        axios.defaults.headers.common['Accept'] = `application/json`;
        await axios.post(`${process.env.REACT_APP_API_URL}/api/user/sign_up`, formData).then((res) => {
            setIsLoading(false);
            setIsPageUpdate(true);

            handleGuruStoreClose();
            
            return Swal.fire({ title: "Success!", text: res.data.message, icon: "success" });
        }).catch((err) => {
            setIsLoading(false);

            if (err.response?.data?.statusCode === 422) {
                return Swal.fire({ title: "Oops!", text: err.response.data.errors?.name || err.response.data.errors?.username || err.response.data.errors?.password, icon: "error" });
            } else {
                return Swal.fire({title: "Oops!", text: "Something went wrong, please try again later.", icon: "error" });
            }
        })
        return 1;
    }
    // End of Guru Store


    // Guru Update
    const [guruUpdateShow, setGuruUpdateShow] = useState({ status: false });

    const handleGuruUpdateClose = () => {
        if (!isKepalaSekolah(userData)) return 1;
        
        setGuruUpdateShow({ status: false });
        setShowPassword(false);
        setGuruFullName("");
        setGuruUsername("");
        setGuruPassword("");
        return 1;
    }

    const handleGuruUpdateShow = (data) => {
        if (!isKepalaSekolah(userData)) return 1;
        
        setGuruUpdateShow({ status: true, data: data });
        setShowPassword(false);
        setGuruFullName("");
        setGuruUsername("");
        setGuruPassword("");
        return 1;
    }

    const handleGuruUpdate = async (data) => {
        if (!isKepalaSekolah(userData)) return 1;
        
        const regexFullName = /^[a-zA-Z .]+$/;
        const regexUsername = /^[a-z0-9._]+$/;
        const regexPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

        if (guruFullName && !regexFullName.test(guruFullName)) {
            return Swal.fire({
                title: "Oops!",
                text: "Nama lengkap hanya boleh menggunakan huruf besar, huruf kecil, titik, dan spasi.",
                icon: "error",
            });
        } else if (guruUsername && !regexUsername.test(guruUsername)) {
            return Swal.fire({
                title: "Oops!",
                text: "Nama pengguna hanya boleh menggunakan huruf kecil, angka, titik, dan garis bawah.",
                icon: "error",
            });
        } else if (guruPassword && !regexPassword.test(guruPassword)) {
            return Swal.fire({
                title: "Oops!",
                text: "Kata sandi minimal harus memiliki 8 karakter, terdiri dari huruf besar, huruf kecil, angka, dan simbol.",
                icon: "error",
            });
        }

        setIsLoading(true);

        const formData = new FormData();
        if (guruFullName) formData.append("name", guruFullName);
        if (guruUsername) formData.append("username", guruUsername);
        if (guruPassword) formData.append("password", guruPassword);

        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        axios.defaults.headers.common['Accept'] = `application/json`;
        await axios.post(`${process.env.REACT_APP_API_URL}/api/user/update/${data?.id}`, formData).then((res) => {
            setIsLoading(false);
            setIsPageUpdate(true);
            
            handleGuruUpdateClose();
            
            return Swal.fire({ title: "Success!", text: res.data.message, icon: "success" });
        }).catch((err) => {
            setIsLoading(false);

            if (err.response?.data?.statusCode === 422) {
                return Swal.fire({ title: "Oops!", text: err.response.data.errors?.name || err.response.data.errors?.username || err.response.data.errors?.password, icon: "error" });
            } else if (err.response?.data?.statusCode === 403 || err.response?.data?.statusCode === 404) {
                return Swal.fire({ title: "Oops!", text: err.response.data.message, icon: "error" });
            } else {
                return Swal.fire({title: "Oops!", text: "Something went wrong, please try again later.", icon: "error" });
            }
        })
        return 1;
    }
    // End of Guru Update


    // Guru Destroy
    const handleGuruDestroy = async (data) => {
        if (!isKepalaSekolah(userData)) return 1;
        
        Swal.fire({
            title: "Are you sure?",
            text: `You want to delete guru '${data["name"]}'?`,
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Yes",
        }).then(async (r) => {
            if (r.isConfirmed) {
                setIsLoading(true);
                // 
                axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
                axios.defaults.headers.common['Accept'] = `application/json`;
                await axios.delete(`${process.env.REACT_APP_API_URL}/api/user/destroy/${data?.id}`).then((res) => {
                    setIsLoading(false);
                    setIsPageUpdate(true);
                    
                    return Swal.fire({ title: "Success!", text: res.data.message, icon: "success" });
                }).catch((err) => {
                    setIsLoading(false);

                    if (err.response?.data?.statusCode === 422) {
                        return Swal.fire({ title: "Oops!", text: err.response.data.errors?.name || err.response.data.errors?.username || err.response.data.errors?.password, icon: "error" });
                    } else if (err.response?.data?.statusCode === 403 || err.response?.data?.statusCode === 404) {
                        return Swal.fire({ title: "Oops!", text: err.response.data.message, icon: "error" });
                    } else {
                        return Swal.fire({title: "Oops!", text: "Something went wrong, please try again later.", icon: "error" });
                    }
                })
            }
        })
        return 1;
    }
    // End of Guru Destroy


    return (
        <section id="guru" className="guru">
            {/* SideBar */}
            <SideBar isActive="guru" />

            {/* NavigationBar */}
            <NavigationBar />

            <div className="body-wrapper">
                {!isPageLoading ? (
                    <div className="body-wrapper-inner">
                        <div className="card mb-4 guru-card">
                            <div className="card-body">
                                <div className="d-sm-flex d-block align-items-center justify-content-between mb-3">
                                    <div className="mb-3 mb-sm-0">
                                        <h5 className="card-title fw-semibold m-0 p-0">Guru</h5>
                                    </div>
                                    <div className="d-flex align-items-center justify-content-center gap-2">
                                        <InputGroup>
                                            <InputGroup.Text><Search /></InputGroup.Text>
                                            <Form.Control placeholder="Search" onChange={(e) => handleGuruSearch(e)} />
                                        </InputGroup>
                                        {isKepalaSekolah(userData) && (
                                            <Button variant="outline-success" disabled={isLoading} onClick={handleGuruStoreShow}>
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
                                            <th>Level</th>
                                            {isKepalaSekolah(userData) && <th>Aksi</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {guruData?.["data"] && guruData?.["data"]?.length > 0 ? (
                                            guruData?.["data"]?.map((item, index) => (
                                                <tr key={index}>
                                                    <td>{guruData["current_page"]*10-10+index+1}</td>
                                                    <td>{item.name}</td>
                                                    <td>{item.level}</td>
                                                    {isKepalaSekolah(userData) && (
                                                        <td>
                                                            <div className="d-flex flex-column flex-md-row align-items-center justify-content-center gap-1">
                                                                <Button variant="outline-warning" disabled={isLoading} onClick={() => handleGuruUpdateShow(item)}>
                                                                    {isLoading ? <Spinner size="sm" /> : <PencilFill />}
                                                                </Button>
                                                                <Button variant="outline-danger" disabled={isLoading} onClick={() => handleGuruDestroy(item)}>
                                                                    {isLoading ? <Spinner size="sm" /> : <TrashFill />}
                                                                </Button>
                                                            </div>
                                                        </td>
                                                    )}
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={isKepalaSekolah(userData) ? 4 : 3} className="text-center">Tidak ada data guru.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </Table>
                                <Pagination className="d-flex align-items-center justify-content-center mt-3 mb-0">
                                    <Pagination.First onClick={() => handleGuruShow(1)} />
                                    <Pagination.Prev onClick={() => guruCount > 1 && handleGuruShow(guruData["current_page"] - 1)} />
                                    <Pagination.Item disabled>{guruData["current_page"]} / {guruData["last_page"]}</Pagination.Item>
                                    <Pagination.Next onClick={() => guruCount < guruData["last_page"] && handleGuruShow(guruData["current_page"] + 1)} />
                                    <Pagination.Last onClick={() => handleGuruShow(guruData["last_page"])} />
                                </Pagination>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="body-wrapper-inner">
                        <Placeholder animation="glow">
                            <Placeholder className="card mb-4 guru-card" style={{ width: "100%", height: "500px" }} />
                        </Placeholder>
                    </div>
                )}
            </div>


            {/* Modal Guru Store */}
            <Modal show={guruStoreShow} onHide={handleGuruStoreClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Store Guru</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group className="mb-3">
                        <Form.Label>Nama Lengkap</Form.Label>
                        <Form.Control type="text" placeholder="Enter full name" onChange={(e) => setGuruFullName(e.target.value)} />
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Nama Pengguna</Form.Label>
                        <Form.Control type="text" placeholder="Enter username" onChange={(e) => setGuruUsername(e.target.value)} />
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Kata Sandi</Form.Label>
                        <InputGroup>
                            <Form.Control type={showPassword ? "text" : "password"} placeholder="Enter password" onChange={(e) => setGuruPassword(e.target.value)} />
                            <InputGroup.Text style={{ cursor: "pointer" }} onClick={() => setShowPassword(!showPassword)}>
                                {showPassword ? <EyeFill /> : <EyeSlashFill />}
                            </InputGroup.Text>
                        </InputGroup>
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleGuruStoreClose}>
                        Close
                    </Button>
                    <Button variant="primary" disabled={isLoading} onClick={handleGuruStore}>
                        {isLoading && <Spinner size="sm" className="me-1" />} Store
                    </Button>
                </Modal.Footer>
            </Modal>
            {/* End of Modal Guru Store */}


            {/* Modal Guru Update */}
            <Modal show={guruUpdateShow["status"]} onHide={handleGuruUpdateClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Update Guru</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group className="mb-3">
                        <Form.Label>Nama Lengkap</Form.Label>
                        <Form.Control type="text" placeholder="Enter full name" defaultValue={guruUpdateShow?.["data"]?.["name"]} onChange={(e) => setGuruFullName(e.target.value)} />
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Nama Pengguna</Form.Label>
                        <Form.Control type="text" placeholder="Enter username" defaultValue={guruUpdateShow?.["data"]?.["username"]} onChange={(e) => setGuruUsername(e.target.value)} />
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Kata Sandi</Form.Label>
                        <InputGroup>
                            <Form.Control type={showPassword ? "text" : "password"} placeholder="Enter password (Change)" onChange={(e) => setGuruPassword(e.target.value)} />
                            <InputGroup.Text style={{ cursor: "pointer" }} onClick={() => setShowPassword(!showPassword)}>
                                {showPassword ? <EyeFill /> : <EyeSlashFill />}
                            </InputGroup.Text>
                        </InputGroup>
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleGuruUpdateClose}>
                        Close
                    </Button>
                    <Button variant="primary" disabled={isLoading} onClick={() => handleGuruUpdate(guruUpdateShow?.["data"])}>
                        {isLoading && <Spinner size="sm" className="me-1" />} Save Changes
                    </Button>
                </Modal.Footer>
            </Modal>
            {/* End of Modal Guru Update */}
        </section>
    )
}

export default PageGuru