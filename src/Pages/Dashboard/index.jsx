import "./Dashboard.style.css";

// React
import { useEffect, useMemo, useState } from "react";

// React Router Dom
import { useNavigate } from "react-router-dom";

// SideBar
import SideBar from "../../Components/SideBar";

// NavigationBar
import NavigationBar from "../../Components/NavigationBar";

// Axios
import axios from "axios";

// React Bootstrap
import { Button, Table, Modal, Form, Spinner, Placeholder } from 'react-bootstrap';

// React Bootstrap Icons
import { Backpack, People, PlusLg, PencilFill, TrashFill } from "react-bootstrap-icons";

// Sweet Alert 2
import Swal from "sweetalert2";

// Function
import { isKepalaSekolah } from "../../Function/checkPermission";

const PageDashboard = () => {
    const navigate = useNavigate();

    const dateToday = new Date().toISOString().split('T')[0];

    const [today, setToday] = useState(new Date().getDay());
    const todayList = useMemo(() => ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"], []);

    const [isPageLoading, setIsPageLoading] = useState(true);
    const [isPageUpdate, setIsPageUpdate] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const [userData, setUserData] = useState([]);
    const [accessToken, setAccessToken] = useState("");

    // Piket
    const [piketData, setPiketData] = useState([]);

    // Piket Form Data
    const [piketInputHari, setPiketInputHari] = useState(todayList[today]);
    const [piketInputUsersID, setPiketInputUsersID] = useState("");
    const [piketInputLevel, setPiketInputLevel] = useState("");

    // Users
    const [guruData, setGuruData] = useState([]);

    // Siswa
    const [siswaData, setSiswaData] = useState([]);

    // Guru Leaderboard
    const [guruLeaderboard, setGuruLeaderboard] = useState([]);
    const [guruLeaderboardDate, setGuruLeaderboardDate] = useState(dateToday);

    // Siswa Leaderbpard
    const [siswaLeaderboard, setSiswaLeaderboard] = useState([]);
    const [siswaLeaderboardDate, setSiswaLeaderboardDate] = useState(dateToday);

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
            await axios.get(`${process.env.REACT_APP_API_URL}/api/piket/index`).then((res) => {
                setPiketData(res.data.data);
            }).catch((err) => {
                setPiketData([]);
            })

            axios.defaults.headers.common['Authorization'] = `Bearer ${fetchAccessToken}`;
            axios.defaults.headers.common['Accept'] = `application/json`;
            await axios.get(`${process.env.REACT_APP_API_URL}/api/user/index`).then((res) => {
                setGuruData(res.data.data);
            }).catch((err) => {
                setGuruData([]);
            })

            axios.defaults.headers.common['Authorization'] = `Bearer ${fetchAccessToken}`;
            axios.defaults.headers.common['Accept'] = `application/json`;
            await axios.get(`${process.env.REACT_APP_API_URL}/api/siswa/index`).then((res) => {
                setSiswaData(res.data.data);
            }).catch((err) => {
                setSiswaData([]);
            })

            axios.defaults.headers.common['Authorization'] = `Bearer ${fetchAccessToken}`;
            axios.defaults.headers.common['Accept'] = `application/json`;
            await axios.get(`${process.env.REACT_APP_API_URL}/api/absensi/guru/leaderboard/${dateToday}`).then((res) => {
                setGuruLeaderboard(res.data.data);
            }).catch((err) => {
                setGuruLeaderboard([]);
            })

            axios.defaults.headers.common['Authorization'] = `Bearer ${fetchAccessToken}`;
            axios.defaults.headers.common['Accept'] = `application/json`;
            await axios.get(`${process.env.REACT_APP_API_URL}/api/absensi/siswa/leaderboard/${dateToday}`).then((res) => {
                setSiswaLeaderboard(res.data.data);
            }).catch((err) => {
                setSiswaLeaderboard([]);
            })

            await setIsPageLoading(false);
            return 1;
        }

        fetchData(localStorage.getItem("accessToken"));
        setIsPageUpdate(false);
    }, [isPageUpdate, navigate, dateToday]);


    // Piket Store
    const [piketStoreShow, setPiketStoreShow] = useState(false);

    const handlePiketStoreClose = () => {
        if (!isKepalaSekolah(userData)) return 1;

        setPiketInputHari(todayList[today]);
        setPiketInputUsersID("");
        setPiketInputLevel("");
        setPiketStoreShow(false);
        return 1;
    }

    const handlePiketStoreShow = () => {
        if (!isKepalaSekolah(userData)) return 1;

        setPiketInputHari(todayList[today]);
        setPiketInputUsersID("");
        setPiketInputLevel("");
        setPiketStoreShow(true);
        return 1;
    }

    const handlePiketStore = async () => {
        if (!isKepalaSekolah(userData)) return 1;

        if (!todayList.includes(piketInputHari)) {
            return Swal.fire({ 
                title: "Oops!", 
                text: "Hari yang dimasukkan tidak valid.", 
                icon: "error" 
            });
        } else if (piketInputUsersID === "" || piketInputUsersID.length === 0 || piketInputUsersID === null || piketInputUsersID === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan pilih guru.",
                icon: "error"
            });
        } else if (piketInputLevel === "" || piketInputLevel.length === 0 || piketInputLevel === null || piketInputLevel === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan pilih level.",
                icon: "error"
            })
        } else if (piketInputLevel !== "Anggota" && piketInputLevel !== "Koordinator") {
            return Swal.fire({
                title: "Oops!",
                text: "Level yang dimasukkan tidak valid.",
                icon: "error"
            });
        }

        setIsLoading(true);

        const formData = new FormData();
        formData.append("hari", piketInputHari);
        formData.append("users_id", Number(piketInputUsersID));
        formData.append("level", piketInputLevel);

        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        axios.defaults.headers.common['Accept'] = `application/json`;
        await axios.post(`${process.env.REACT_APP_API_URL}/api/piket/store`, formData).then((res) => {
            setIsLoading(false);
            setIsPageUpdate(true);

            handlePiketStoreClose();

            return Swal.fire({ title: "Success!", text: res.data.message, icon: "success" });
        }).catch((err) => {
            setIsLoading(false);

            if (err.response.data.statusCode === 403 || err.response.data.statusCode === 409) {
                return Swal.fire({ title: "Oops!", text: err.response.data.message, icon: "error" });
            } else if (err.response.data.statusCode === 422) {
                return Swal.fire({ title: "Oops!", text: err.response.data.errors?.hari || err.response.data.errors?.users_id || err.response.data.errors?.level, icon: "error" });
            } else {
                return Swal.fire({title: "Oops!", text: "Something went wrong, please try again later.", icon: "error" });
            }
        })
        return 1;
    }
    // End of Piket Store


    // Piket Update
    const [piketUpdateShow, setPiketUpdateShow] = useState({ status: false });

    const handlePiketUpdateClose = () => {
        if (!isKepalaSekolah(userData)) return 1;

        setPiketInputHari(todayList[today]);
        setPiketInputUsersID("");
        setPiketInputLevel("");
        setPiketUpdateShow({ status: false });
        return 1;
    }

    const handlePiketUpdateShow = (data) => {
        if (!isKepalaSekolah(userData)) return 1;

        setPiketInputHari(todayList[today]);
        setPiketInputUsersID("");
        setPiketInputLevel("");
        setPiketUpdateShow({ status: true, data: data });
        return 1;
    }

    const handlePiketUpdate = async (piket_id) => {
        if (!isKepalaSekolah(userData)) return 1;

        if (piketInputHari && !todayList.includes(piketInputHari)) {
            return Swal.fire({
                title: "Oops!",
                text: "Hari yang dimasukkan tidak valid.",
                icon: "error"
            });
        } else if (piketInputLevel && piketInputLevel !== "Anggota" && piketInputLevel !== "Koordinator") {
            return Swal.fire({
                title: "Oops!",
                text: "Level yang dimasukkan tidak valid.",
                icon: "error"
            });
        }

        setIsLoading(true);

        const formData = new FormData();
        if (piketInputHari) formData.append("hari", piketInputHari);
        if (piketInputLevel) formData.append("level", piketInputLevel);

        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        axios.defaults.headers.common['Accept'] = `application/json`;
        await axios.post(`${process.env.REACT_APP_API_URL}/api/piket/update/${piket_id}`, formData).then((res) => {
            setIsLoading(false);
            setIsPageUpdate(true);

            handlePiketUpdateClose();
            
            return Swal.fire({ title: "Success!", text: res.data.message, icon: "success" });
        }).catch((err) => {
            setIsLoading(false);

            if (err.response.data.statusCode === 403 || err.response.data.statusCode === 404 || err.response.data.statusCode === 409) {
                return Swal.fire({ title: "Oops!", text: err.response.data.message, icon: "error" });
            } else if (err.response.data.statusCode === 422) {
                return Swal.fire({ title: "Oops!", text: err.response.data.errors?.hari || err.response.data.errors?.users_id || err.response.data.errors?.level, icon: "error" });
            } else {
                return Swal.fire({title: "Oops!", text: "Something went wrong, please try again later.", icon: "error" });
            }
        })
        return 1;
    }
    // End of Piket Update


    // Piket Destroy
    const handlePiketDestroy = async (data) => {
        if (!isKepalaSekolah(userData)) return 1;

        Swal.fire({
            title: "Are you sure?",
            text: `Anda ingin menghapus piket '${data["users"]["name"]}'?`,
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Yes",
        }).then(async (r) => {
            if (r.isConfirmed) {
                setIsLoading(true);
                // 
                axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
                axios.defaults.headers.common['Accept'] = `application/json`;
                await axios.delete(`${process.env.REACT_APP_API_URL}/api/piket/destroy/${data["id"]}`).then((res) => {
                    setIsLoading(false);
                    setIsPageUpdate(true);

                    return Swal.fire({ title: "Success!", text: res.data.message, icon: "success" });
                }).catch((err) => {
                    setIsLoading(false);
                    
                    if (err.response.data.statusCode === 404) {
                        return Swal.fire({ title: "Oops!", text: err.response.data.message, icon: "error" });
                    } else {
                        return Swal.fire({title: "Oops!", text: "Something went wrong, please try again later.", icon: "error" });
                    }
                })
            }
        })
        return 1;
    }
    // End of Piket Destroy


    // Guru Leaderboard Change
    const handleGuruLeaderboardChange = async (e) => {
        setGuruLeaderboardDate(e.target.value);
        setGuruLeaderboard([]);

        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        axios.defaults.headers.common['Accept'] = `application/json`;
        await axios.get(`${process.env.REACT_APP_API_URL}/api/absensi/guru/leaderboard/${e.target.value}`).then((res) => {
            setGuruLeaderboard(res.data.data);
        }).catch((err) => {
            setGuruLeaderboard([]);
        })
        return 1;
    }
    // End of Guru Leaderboard Change


    // Siswa Leaderboard Change
    const handleSiswaLeaderboardChange = async (e) => {
        setSiswaLeaderboardDate(e.target.value);
        setSiswaLeaderboard([]);

        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        axios.defaults.headers.common['Accept'] = `application/json`;    
        await axios.get(`${process.env.REACT_APP_API_URL}/api/absensi/siswa/leaderboard/${e.target.value}`).then((res) => {
            setSiswaLeaderboard(res.data.data);
        }).catch((err) => {
            setSiswaLeaderboard([]);
        })
    }
    // End of Siswa Leaderboard Change


    return (
        <section id="dashboard" className="dashboard">
            {/* SideBar */}
            <SideBar isActive="dashboard" />

            {/* NavigationBar */}
            <NavigationBar />

            <div className="body-wrapper">
                {!isPageLoading ? (
                    <div className="body-wrapper-inner">
                        <div className="row">
                            <div className="col-lg-8">
                                <div className="card mb-4 jadwal-piket">
                                    <div className="card-body">
                                        <div className="d-sm-flex d-block align-items-center justify-content-between mb-3">
                                            <div className="mb-3 mb-sm-0">
                                                <h5 className="card-title fw-semibold m-0 p-0">Jadwal Piket</h5>
                                            </div>
                                            <div className="d-flex align-items-center justify-content-center gap-2">
                                                <select className="form-select" onChange={(e) => setToday(e.target.value)}>
                                                    <option value="0" selected={todayList[today] === "Minggu"}>Minggu</option>
                                                    <option value="1" selected={todayList[today] === "Senin"}>Senin</option>
                                                    <option value="2" selected={todayList[today] === "Selasa"}>Selasa</option>
                                                    <option value="3" selected={todayList[today] === "Rabu"}>Rabu</option>
                                                    <option value="4" selected={todayList[today] === "Kamis"}>Kamis</option>
                                                    <option value="5" selected={todayList[today] === "Jumat"}>Jumat</option>
                                                    <option value="6" selected={todayList[today] === "Sabtu"}>Sabtu</option>
                                                </select>
                                                {isKepalaSekolah(userData) && (
                                                    <Button variant="outline-success" disabled={isLoading} onClick={handlePiketStoreShow}>
                                                        {isLoading ? <Spinner size="sm" /> : <PlusLg />}
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                        <Table striped bordered hover responsive className="m-0 p-0">
                                            <thead>
                                                <tr>
                                                    <th>#</th>
                                                    <th>Name</th>
                                                    <th>Level</th>
                                                    {isKepalaSekolah(userData) && <th>Action</th>}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {piketData[todayList[today]] && piketData[todayList[today]].length > 0 ? (
                                                    piketData[todayList[today]]?.map((item, index) => (
                                                        <tr key={index}>
                                                            <td>{index + 1}</td>
                                                            <td>{item.users.name}</td>
                                                            <td>{item.level}</td>
                                                            {isKepalaSekolah(userData) && (
                                                                <td>
                                                                    <div className="d-flex flex-column flex-md-row align-items-center justify-content-center gap-1">
                                                                        <Button variant="outline-warning" disabled={isLoading} onClick={() => handlePiketUpdateShow(item)}>
                                                                            {isLoading ? <Spinner size="sm" /> : <PencilFill />}
                                                                        </Button>
                                                                        <Button variant="outline-danger" disabled={isLoading} onClick={() => handlePiketDestroy(item)}>
                                                                            {isLoading ? <Spinner size="sm" /> : <TrashFill />}
                                                                        </Button>
                                                                    </div>
                                                                </td>
                                                            )}
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="4" className="text-center">Tidak ada data piket.</td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </Table>
                                    </div>
                                </div>
                            </div>
                            <div className="col-lg-4">
                                <div className="card mb-4 total-guru">
                                    <div className="card-body">
                                        <div className="d-flex align-items-center justify-content-between w-100">
                                            <div className="d-flex align-items-center gap-3">
                                                <div className="icon">
                                                    <People size={30} color="#fff" />
                                                </div>
                                                <div className="text">
                                                    <h5>Jumlah Guru</h5>
                                                </div>
                                            </div>
                                        </div>
                                        <h1>{guruData.length || 0}</h1>
                                    </div>
                                </div>
                                <div className="card mb-4 total-siswa">
                                    <div className="card-body">
                                        <div className="d-flex align-items-center justify-content-between w-100">
                                            <div className="d-flex align-items-center gap-3">
                                                <div className="icon">
                                                    <Backpack size={30} color="#fff" />
                                                </div>
                                                <div className="text">
                                                    <h5>Jumlah Siswa</h5>
                                                </div>
                                            </div>
                                        </div>
                                        <h1>{siswaData.total || 0}</h1>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="row">
                            <div className="col-lg-6">
                                <div className="card mb-4 leaderboard">
                                    <div className="card-body">
                                        <div className="d-sm-flex d-block align-items-center justify-content-between mb-3">
                                            <div className="mb-3 mb-sm-0">
                                                <h5 className="card-title fw-semibold m-0 p-0">Guru Paling Rajin</h5>
                                            </div>
                                            <div className="d-flex align-items-center justify-content-center gap-2">
                                                <Form.Group className="w-100">
                                                    <Form.Control type="date" placeholder="Search" defaultValue={guruLeaderboardDate} onChange={handleGuruLeaderboardChange} />
                                                </Form.Group>
                                            </div>
                                        </div>
                                        <Table striped bordered hover responsive className="m-0 p-0">
                                            <thead>
                                                <tr>
                                                    <th>#</th>
                                                    <th style={{ minWidth: "220px" }}>Name</th>
                                                    <th style={{ minWidth: "75px" }}>Masuk</th>
                                                    <th style={{ minWidth: "120px"}}>Tidak Masuk</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {guruLeaderboard?.map((item, index) => (
                                                    <tr key={index}>
                                                        <td>{index + 1}</td>
                                                        <td>{item?.guru_pengajar_name}</td>
                                                        <td>{item?.keterangan_masuk}</td>
                                                        <td>{item?.keterangan_tidak_masuk}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </Table>
                                    </div>
                                </div>
                            </div>
                            <div className="col-lg-6">
                                <div className="card mb-4 leaderboard">
                                    <div className="card-body">
                                        <div className="d-sm-flex d-block align-items-center justify-content-between mb-3">
                                            <div className="mb-3 mb-sm-0">
                                                <h5 className="card-title fw-semibold m-0 p-0">Siswa Paling Rajin</h5>
                                            </div>
                                            <div className="d-flex align-items-center justify-content-center gap-2">
                                                <Form.Group className="w-100">
                                                    <Form.Control type="date" placeholder="Search" defaultValue={siswaLeaderboardDate} onChange={handleSiswaLeaderboardChange} />
                                                </Form.Group>
                                            </div>
                                        </div>
                                        <Table striped bordered hover responsive className="m-0 p-0">
                                            <thead>
                                                <tr>
                                                    <th>#</th>
                                                    <th style={{ minWidth: "220px" }}>Name</th>
                                                    <th style={{ minWidth: "75px" }}>Hadir</th>
                                                    <th style={{ minWidth: "75px" }}>Sakit</th>
                                                    <th style={{ minWidth: "75px" }}>Izin</th>
                                                    <th style={{ minWidth: "120px" }}>Tanpa kabar</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {siswaLeaderboard?.map((item, index) => (
                                                    <tr key={index}>
                                                        <td>{index + 1}</td>
                                                        <td>{item?.siswas_nama}</td>
                                                        <td>{item?.keterangan_hadir}</td>
                                                        <td>{item?.keterangan_sakit}</td>
                                                        <td>{item?.keterangan_izin}</td>
                                                        <td>{item?.keterangan_tanpa_kabar}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </Table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="body-wrapper-inner">
                        <div className="row">
                            <div className="col-lg-8">
                                <Placeholder animation="glow">
                                    <Placeholder className="card mb-4 jadwal-piket" style={{ width: "100%", height: "308px" }} />
                                </Placeholder>
                            </div>
                            <div className="col-lg-4">
                                <Placeholder animation="glow">
                                    <Placeholder className="card mb-4 total-guru" style={{ width: "100%", height: "142px" }} />
                                </Placeholder>
                                <Placeholder animation="glow">
                                    <Placeholder className="card mb-4 total-siswa" style={{ width: "100%", height: "142px" }} />
                                </Placeholder>
                            </div>
                        </div>
                        <div className="row">
                            <div className="col-lg-6">
                                <Placeholder animation="glow">
                                    <Placeholder className="card mb-4 leaderboard" style={{ width: "100%", height: "308px" }} />
                                </Placeholder>
                            </div>
                            <div className="col-lg-6">
                                <Placeholder animation="glow">
                                    <Placeholder className="card mb-4 leaderboard" style={{ width: "100%", height: "308px" }} />
                                </Placeholder>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal Store Piket */}
            <Modal show={piketStoreShow} onHide={handlePiketStoreClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Store Piket</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group className="mb-2" controlId="hariControl">
                        <Form.Label>Hari</Form.Label>
                        <Form.Select aria-label="selectHari" onChange={(e) => setPiketInputHari(e.target.value)}>
                            <option value="Minggu" selected={todayList[today] === "Minggu"}>Minggu</option>
                            <option value="Senin" selected={todayList[today] === "Senin"}>Senin</option>
                            <option value="Selasa" selected={todayList[today] === "Selasa"}>Selasa</option>
                            <option value="Rabu" selected={todayList[today] === "Rabu"}>Rabu</option>
                            <option value="Kamis" selected={todayList[today] === "Kamis"}>Kamis</option>
                            <option value="Jumat" selected={todayList[today] === "Jumat"}>Jumat</option>
                            <option value="Sabtu" selected={todayList[today] === "Sabtu"}>Sabtu</option>
                        </Form.Select>
                    </Form.Group>
                    <Form.Group className="mt-1 mb-1" controlId="nameControl">
                        <Form.Label>Guru</Form.Label>
                        <Form.Select aria-label="selectName" onChange={(e) => setPiketInputUsersID(e.target.value)}>
                            <option disabled selected>Select Guru</option>
                            {guruData?.map((item, index) => (
                                <option key={index} value={item.id}>{item.name}</option>
                            ))}
                        </Form.Select>
                    </Form.Group>
                    <Form.Group className="mt-2" controlId="levelControl">
                        <Form.Label>Level</Form.Label>
                        <Form.Select aria-label="selectHari" onChange={(e) => setPiketInputLevel(e.target.value)}>
                            <option disabled selected>Select Level</option>
                            <option value="Anggota">Anggota</option>
                            <option value="Koordinator">Koordinator</option>
                        </Form.Select>
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handlePiketStoreClose}>
                        Close
                    </Button>
                    <Button variant="primary" disabled={isLoading} onClick={handlePiketStore}>
                        {isLoading && <Spinner size="sm" className="me-1" />} Store
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* Modal Update Piket */}
            <Modal show={piketUpdateShow["status"]} onHide={handlePiketUpdateClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Update Piket</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group className="mb-2" controlId="hariControl">
                        <Form.Label>Hari</Form.Label>
                        <Form.Select aria-label="selectHari" onChange={(e) => setPiketInputHari(e.target.value)}>
                            <option value="Minggu" selected={piketUpdateShow["data"]?.hari === "Minggu"}>Minggu</option>
                            <option value="Senin" selected={piketUpdateShow["data"]?.hari === "Senin"}>Senin</option>
                            <option value="Selasa" selected={piketUpdateShow["data"]?.hari === "Selasa"}>Selasa</option>
                            <option value="Rabu" selected={piketUpdateShow["data"]?.hari === "Rabu"}>Rabu</option>
                            <option value="Kamis" selected={piketUpdateShow["data"]?.hari === "Kamis"}>Kamis</option>
                            <option value="Jumat" selected={piketUpdateShow["data"]?.hari === "Jumat"}>Jumat</option>
                            <option value="Sabtu" selected={piketUpdateShow["data"]?.hari === "Sabtu"}>Sabtu</option>
                        </Form.Select>
                    </Form.Group>
                    <Form.Group className="mt-1 mb-1" controlId="nameControl">
                        <Form.Label>Guru</Form.Label>
                        <Form.Select aria-label="selectName" disabled onChange={(e) => setPiketInputUsersID(e.target.value)}>
                            <option disabled>Select Guru</option>
                            {guruData?.map((item, index) => (
                                <option key={index} value={item.id} selected={piketUpdateShow["data"]?.users?.id === item.id}>{item.name}</option>
                            ))}
                        </Form.Select>
                    </Form.Group>
                    <Form.Group className="mt-2" controlId="levelControl">
                        <Form.Label>Level</Form.Label>
                        <Form.Select aria-label="selectHari" onChange={(e) => setPiketInputLevel(e.target.value)}>
                            <option disabled>Select Level</option>
                            <option value="Anggota" selected={piketUpdateShow["data"]?.level === "Anggota"}>Anggota</option>
                            <option value="Koordinator" selected={piketUpdateShow["data"]?.level === "Koordinator"}>Koordinator</option>
                        </Form.Select>
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handlePiketUpdateClose}>
                        Close
                    </Button>
                    <Button variant="primary" disabled={isLoading} onClick={() => handlePiketUpdate(piketUpdateShow["data"]?.id)}>
                        {isLoading && <Spinner size="sm" className="me-1" />} Save Changes
                    </Button>
                </Modal.Footer>
            </Modal>
        </section>
    )
}

export default PageDashboard