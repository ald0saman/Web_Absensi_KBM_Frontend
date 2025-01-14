import "./AbsensiSiswaShow.style.css";

// SideBar
import SideBar from "../../../../Components/SideBar";

// NavigationBar
import NavigationBar from "../../../../Components/NavigationBar";

// React Bootstrap
import { Table, Form, Spinner, Button, Modal, Placeholder } from "react-bootstrap";

// React Router Dom
import { useNavigate, useParams, Link } from "react-router-dom";

// React
import { useEffect, useState } from "react";

// Axios
import axios from "axios";

// Date Fns
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

// React Bootstrap Icons
import { EyeFill, PlusLg } from "react-bootstrap-icons";

// Sweet Alert 2
import Swal from "sweetalert2";

// Function
import { isKepalaSekolah, isWaliKelas, isPiket } from "../../../../Function/checkPermission";

const PageAbsensiSiswaShow = () => {
    const navigate = useNavigate();
    
    const { id_kelas } = useParams();

    const dateToday = new Date().toISOString().split('T')[0];
    const [jamPembelajaran, setJamPembelajaran] = useState(1);

    const [isPageLoading, setIsPageLoading] = useState(true);
    const [isPageUpdate, setIsPageUpdate] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const [userData, setUserData] = useState([]);
    const [accessToken, setAccessToken] = useState("");

    // Kelas
    const [kelasData, setKelasData] = useState([]);

    // Absensi Siswa
    const [absensiSiswaData, setAbsensiSiswaData] = useState([]);

    // Absensi Siswa Form Data
    const [absensiSiswaFormData, setAbsensiSiswaFormData] = useState([]);
    const [fotoKegiatanFiles, setFotoKegiatanFiles] = useState(null);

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
            await axios.get(`${process.env.REACT_APP_API_URL}/api/absensi/siswa/show/${dateToday}/${id_kelas}`).then((res) => {
                setAbsensiSiswaData(res.data.data);
                setIsLoading(false);
            }).catch((err) => {
                setAbsensiSiswaData([]);
                setIsLoading(false);
            })

            await setIsPageLoading(false);
            return 1;
        };

        fetchData(localStorage.getItem("accessToken"));
        setIsPageUpdate(false);
    }, [isPageUpdate, navigate, dateToday, id_kelas]);


    function formatDateTime(dateString) {
        const parsedDate = parseISO(dateString);
        return format(parsedDate, "EEEE, dd MMMM yyyy", { locale: id });
    }


    const handleAbsensiSiswaDateChange = async (e) => {
        setIsLoading(true);

        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        axios.defaults.headers.common['Accept'] = `application/json`;
        await axios.get(`${process.env.REACT_APP_API_URL}/api/absensi/siswa/show/${e.target.value}/${id_kelas}`).then((res) => {
            setAbsensiSiswaData(res.data.data);
            setIsLoading(false);
        }).catch((err) => {
            setAbsensiSiswaData([]);
            setIsLoading(false);
        })
        return 1;
    }


    const handleAbsensiSiswaKeteranganChange = (siswas_id, keterangan) => {
        if (absensiSiswaData[jamPembelajaran] && !isKepalaSekolah(userData)) return 1;

        const updatedFormData = absensiSiswaFormData.map((item) =>
            item.siswas_id === siswas_id ? { ...item, keterangan } : item
        );
    
        const isExisting = absensiSiswaFormData.some(item => item.siswas_id === siswas_id);
    
        const formData = isExisting
            ? updatedFormData
            : [...absensiSiswaFormData, { siswas_id, keterangan }];
    
        setAbsensiSiswaFormData(formData);
        return 1;
    };


    // Absensi Siswa Store
    const [absensiSiswaStore, setAbsensiSiswaStore] = useState(false);

    const handleAbsensiSiswaStoreClose = () => {
        if (absensiSiswaData[jamPembelajaran] || (!isKepalaSekolah(userData) && !isWaliKelas(userData, kelasData) && !isPiket(userData))) return 1;

        setAbsensiSiswaStore(false);
        setAbsensiSiswaFormData([]);
        return 1;
    }

    const handleAbsensiSiswaStoreShow = () => {
        if (absensiSiswaData[jamPembelajaran] || (!isKepalaSekolah(userData) && !isWaliKelas(userData, kelasData) && !isPiket(userData))) return 1;

        setAbsensiSiswaStore(true);
        setAbsensiSiswaFormData([]);
        return 1;
    }

    const handleAbsensiSiswaStore = async () => {
        if (absensiSiswaData[jamPembelajaran] || (!isKepalaSekolah(userData) && !isWaliKelas(userData, kelasData) && !isPiket(userData))) return 1;

        const fotoKegiatanFileTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        const FotoKegiatanFileSizeM = 2 * 1024 * 1024; // 2 MB

        if (absensiSiswaFormData && absensiSiswaFormData?.length !== kelasData?.siswa?.length) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan masukkan data absensi terlebih dahulu!",
                icon: "error",
            });
        } else if (absensiSiswaFormData && absensiSiswaFormData?.length === kelasData?.siswa?.length) {
            const checkInvalid = absensiSiswaFormData.some((item, index) => {
                if (item?.keterangan === "" || item?.keterangan?.length === 0 || item?.keterangan === null || item?.keterangan === undefined) {
                    Swal.fire({
                        title: "Oops!",
                        text: `${index + 1}. Keterangan tidak boleh kosong!`,
                        icon: "error",
                    });
                    return true;
                } 
                if (!["Hadir", "Sakit", "Izin", "Tanpa kabar"].includes(item?.keterangan)) {
                    Swal.fire({
                        title: "Oops!",
                        text: `${index + 1}. Keterangan yang dimasukkan tidak valid!`,
                        icon: "error",
                    });
                    return true;
                }

                return false;
            });
        
            if (checkInvalid) return 1;
        } else if (fotoKegiatanFiles === "" || fotoKegiatanFiles?.length === 0 || fotoKegiatanFiles === null || fotoKegiatanFiles === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan masukkan foto kegiatan.",
                icon: "error",
            });
        } else if (!fotoKegiatanFileTypes.includes(fotoKegiatanFiles.type)) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan masukkan foto kegiatan dengan format jpeg, jpg, atau png.",
                icon: "error",
            });
        } else if (fotoKegiatanFiles.size > FotoKegiatanFileSizeM) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan masukkan foto kegiatan dengan ukuran maksimal 2 MB.",
                icon: "error",
            });
        }
        

        setIsLoading(true);

        const formData = new FormData();
        formData.append("kelas_id", kelasData?.id);
        formData.append("jam_pembelajaran", jamPembelajaran);
        formData.append("foto_kegiatan", fotoKegiatanFiles);
        
        absensiSiswaFormData.forEach((item, index) => {
            formData.append(`absensi[${index}][siswas_id]`, item.siswas_id);
            formData.append(`absensi[${index}][keterangan]`, item.keterangan);
        });

        axios.defaults.headers.common['Authorization'] = `Bearer ${localStorage.getItem("accessToken")}`;
        axios.defaults.headers.common['Accept'] = `application/json`;
        await axios.post(`${process.env.REACT_APP_API_URL}/api/absensi/siswa/store`, formData).then((res) => {           
            setIsLoading(false);
            setIsPageUpdate(true);
            
            handleAbsensiSiswaStoreClose();
            
            return Swal.fire({ title: "Success!", text: res.data.message, icon: "success" });
        }).catch((err) => {
            setIsLoading(false);

            if (err?.response?.data?.statusCode === 422) {
                for (const [field, messages] of Object.entries(err?.response?.data?.errors)) {
                    if (field.startsWith("absensi") && messages[0]) {
                        return Swal.fire({ title: "Oops!", text: messages[0], icon: "error" });
                    }
                }

                return Swal.fire({ title: "Oops!", text: err?.response?.data?.errors?.kelas_id || err?.response?.data?.errors?.jam_pembelajaran || err?.response?.data?.errors?.absensi || err?.response?.data?.errors?.foto_kegiatan, icon: "error" });
            } else if (err?.response?.data?.statusCode === 403 || err?.response?.data?.statusCode === 404 || err?.response?.data?.statusCode === 409) {
                return Swal.fire({ title: "Oops!", text: err?.response?.data?.message, icon: "error" });
            } else {
                return Swal.fire({title: "Oops!", text: "Something went wrong, please try again later.", icon: "error" });
            }
        })
        return 1;
    }
    // End of Absensi Siswa Store


    return (
        <section id="absensi-siswa-show" className="absensi-siswa-show">
            {/* SideBar */}
            <SideBar isActive="absensi-siswa" />

            {/* NavigationBar */}
            <NavigationBar />

            <div className="body-wrapper">
                {!isPageLoading ? (
                    <div className="body-wrapper-inner">
                        <div className="card mb-4 absensi-siswa-show-card">
                            <div className="card-body">
                                <div className="d-sm-flex d-block align-items-center justify-content-between mb-3">
                                    <div className="mb-3 mb-sm-0">
                                        <h5 className="card-title fw-semibold m-0 p-0">Absensi Siswa {kelasData?.nama && `- ${kelasData?.nama}`}</h5>
                                    </div>
                                    <div className="d-flex align-items-center justify-content-center gap-2">
                                        <Form.Group className="w-100">
                                            <Form.Control type="date" placeholder="Search" defaultValue={dateToday} onChange={handleAbsensiSiswaDateChange} />
                                        </Form.Group>
                                        <Form.Group className="w-100">
                                            <Form.Select defaultValue={jamPembelajaran} onChange={(e) => setJamPembelajaran(e.target.value)}>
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
                                        </Form.Group>
                                        {absensiSiswaData[jamPembelajaran] && absensiSiswaData[jamPembelajaran].length > 0 ? (
                                            <Link className="btn btn-outline-primary" to={`${process.env.REACT_APP_API_URL}/storage/activity-photos/absensi-siswa/${absensiSiswaData[jamPembelajaran][0]?.foto_kegiatan}`} target="_blank">
                                                {isLoading ? <Spinner size="sm" /> : <EyeFill />}
                                            </Link>
                                        ) : ((isKepalaSekolah(userData) || isWaliKelas(userData, kelasData) || isPiket(userData)) && (
                                            <Button variant="outline-success" disabled={isLoading || absensiSiswaData[jamPembelajaran]} onClick={handleAbsensiSiswaStoreShow}>
                                                {isLoading ? <Spinner size="sm" /> : <PlusLg />}
                                            </Button>
                                        ))}
                                    </div>
                                </div>
                                <Table striped bordered hover responsive className="m-0 p-0">
                                    <thead>
                                        <tr>
                                            <th>Hari / Tanggal</th>
                                            <th>Jam Pembelajaran</th>
                                            <th>Nama</th>
                                            <th>Keterangan</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {absensiSiswaData[jamPembelajaran] && absensiSiswaData[jamPembelajaran].length > 0 ? (
                                            absensiSiswaData[jamPembelajaran].map((item, index) => (
                                                <tr key={index}>
                                                    <td>{formatDateTime(item?.hari_tanggal)}</td>
                                                    <td>{item?.jam_pembelajaran}</td>
                                                    <td>{item?.siswas?.nama}</td>
                                                    <td>{item?.keterangan}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5" className="text-center">
                                                    {isLoading ? <Spinner size="sm" /> : "Tidak ada data absensi siswa."}
                                                </td>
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
                            <Placeholder className="card mb-4 absensi-siswa-show-card" style={{ width: "100%", height: "500px" }} />
                        </Placeholder>
                    </div>
                )}
            </div>

            
            {/* Modal Absensi Siswa Store */}
            <Modal show={absensiSiswaStore} onHide={handleAbsensiSiswaStoreClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Absensi Siswa - {kelasData?.nama}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {kelasData?.["siswa"]?.map((item, index) => (
                        <Form.Group key={index} className="d-flex align-items-center justify-content-center gap-2 mt-3 mb-3">
                            <Form.Control style={{ width: "40px"}} type="text" readOnly defaultValue={index + 1 + "."} />
                            <Form.Control type="text" readOnly defaultValue={item?.nama} />
                            <Form.Select style={{ width: "150px"}} onChange={(e) => handleAbsensiSiswaKeteranganChange(item?.id, e.target.value)}>
                                <option value="" disabled selected>Keterangan</option>
                                <option value="Hadir">Hadir</option>
                                <option value="Sakit">Sakit</option>
                                <option value="Izin">Izin</option>
                                <option value="Tanpa kabar">Tanpa kabar</option>
                            </Form.Select>
                        </Form.Group>
                    ))}

                    <Form.Group className="mb-3">
                        <Form.Label>Foto Kegiatan</Form.Label>
                        <Form.Control type="file" accept=".jpeg, .jpg, .png" onChange={(e) => setFotoKegiatanFiles(e.target.files[0])} />
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleAbsensiSiswaStoreClose}>
                        Close
                    </Button>
                    <Button variant="primary" disabled={isLoading} onClick={handleAbsensiSiswaStore}>
                        {isLoading && <Spinner size="sm" className="me-1" />} Store
                    </Button>
                </Modal.Footer>
            </Modal>
            {/* End of Modal Absensi Siswa Store */}
        </section>
    )
}

export default PageAbsensiSiswaShow