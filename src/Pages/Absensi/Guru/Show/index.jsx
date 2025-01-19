import "./AbsensiGuruShow.style.css";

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
import { Download, EyeFill, PlusLg } from "react-bootstrap-icons";

// Sweet Alert 2
import Swal from "sweetalert2";

// Function
import { isKepalaSekolah, isWaliKelas, isPiket } from "../../../../Function/checkPermission";

const PageAbsensiGuruShow = () => {
    const navigate = useNavigate();
    
    const { id_kelas } = useParams();

    const dateToday = new Date().toISOString().split('T')[0];

    const [isPageLoading, setIsPageLoading] = useState(true);
    const [isPageUpdate, setIsPageUpdate] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const [userData, setUserData] = useState([]);
    const [accessToken, setAccessToken] = useState("");

    // Kelas
    const [kelasData, setKelasData] = useState([]);

    // Guru
    const [guruData, setGuruData] = useState([]);
    
    // Absensi Guru
    const [absensiGuruData, setAbsensiGuruData] = useState([]);

    // Absensi Guru Form Data
    const [jamPembelajaranValue, setJamPembelajaranValue] = useState(null);
    const [mataPelajaranValue, setMataPelajaranValue] = useState(null);
    const [guruPengajarValue, setGuruPengajarValue] = useState(null);
    const [keteranganValue, setKeteranganValue] = useState(null);
    const [fotoKegiatanFiles, setFotoKegiatanFiles] = useState(null);

    // Absensi Guru Download
    const [tanggalAwal, setTanggalAwal] = useState(dateToday);
    const [tanggalAkhir, setTanggalAkhir] = useState(null);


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
            await axios.get(`${process.env.REACT_APP_API_URL}/api/user/index`).then((res) => {
                setGuruData(res.data.data);
            }).catch((err) => {
                setGuruData([]);
            })

            axios.defaults.headers.common['Authorization'] = `Bearer ${fetchAccessToken}`;
            axios.defaults.headers.common['Accept'] = `application/json`;
            await axios.get(`${process.env.REACT_APP_API_URL}/api/absensi/guru/show/${dateToday}/${id_kelas}`).then((res) => {
                setAbsensiGuruData(res.data.data);
                setIsLoading(false);
            }).catch((err) => {
                setAbsensiGuruData([]);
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


    const handleAbsensiGuruDateChange = async (e) => {
        setIsLoading(true);

        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        axios.defaults.headers.common['Accept'] = `application/json`;
        await axios.get(`${process.env.REACT_APP_API_URL}/api/absensi/guru/show/${e.target.value}/${id_kelas}`).then((res) => {
            setAbsensiGuruData(res.data.data);
            setIsLoading(false);
        }).catch((err) => {
            setAbsensiGuruData([]);
            setIsLoading(false);
        })
        return 1;
    }


    // Absensi Guru Store
    const [absensiGuruStoreShow, setAbsensiGuruStoreShow] = useState(false);

    const handleAbsensiGuruStoreClose = () => {
        if (isLoading && !isKepalaSekolah(userData) && !isWaliKelas(userData, kelasData) && !isPiket(userData)) return 1;

        setAbsensiGuruStoreShow(false);

        setJamPembelajaranValue(null);
        setMataPelajaranValue(null);
        setGuruPengajarValue(null);
        setKeteranganValue(null);
        return 1;
    }

    const handleAbsensiGuruStoreShow = () => {
        if (isLoading && !isKepalaSekolah(userData) && !isWaliKelas(userData, kelasData) && !isPiket(userData)) return 1;

        setAbsensiGuruStoreShow(true);
        
        setJamPembelajaranValue(null);
        setMataPelajaranValue(null);
        setGuruPengajarValue(null);
        setKeteranganValue(null);
        return 1;
    }

    const handleAbsensiGuruStore = async () => {
        if (isLoading && !isKepalaSekolah(userData) && !isWaliKelas(userData, kelasData) && !isPiket(userData)) return 1;

        const regexMataPelajaran = /^[a-zA-Z .]+$/;
        
        const fotoKegiatanFileTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        const FotoKegiatanFileSizeM = 2 * 1024 * 1024; // 2 MB

        if (jamPembelajaranValue === "" || jamPembelajaranValue?.length === 0 || jamPembelajaranValue === null || jamPembelajaranValue === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan pilih jam pembelajaran.",
                icon: "error",
            });
        } else if (jamPembelajaranValue < 1 || jamPembelajaranValue > 10) {
            return Swal.fire({
                title: "Oops!",
                text: "Jam pembelajaran harus di antara 1 sampai 10.",
                icon: "error",
            });
        } else if (mataPelajaranValue === "" || mataPelajaranValue?.length === 0 || mataPelajaranValue === null || mataPelajaranValue === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan masukkan mata pelajaran.",
                icon: "error",
            });
        } else if (mataPelajaranValue && !regexMataPelajaran.test(mataPelajaranValue)) {
            return Swal.fire({
                title: "Oops!",
                text: "Mata pelajaran hanya boleh menggunakan huruf besar, huruf kecil, titik, dan spasi.",
                icon: "error",
            });
        } else if (guruPengajarValue === "" || guruPengajarValue?.length === 0 || guruPengajarValue === null || guruPengajarValue === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan pilih guru pengajar.",
                icon: "error",
            });
        } else if (keteranganValue === "" || keteranganValue?.length === 0 || keteranganValue === null || keteranganValue === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan masukkan keterangan.",
                icon: "error",
            });
        } else if (keteranganValue !== "Masuk" && keteranganValue !== "Tidak masuk") {
            return Swal.fire({
                title: "Oops!",
                text: "Keterangan harus masuk atau tidak masuk.",
                icon: "error",
            });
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
        formData.append("jam_pembelajaran", jamPembelajaranValue);
        formData.append("mata_pelajaran", mataPelajaranValue);
        formData.append("guru_pengajar_id", guruPengajarValue);
        formData.append("keterangan", keteranganValue);
        formData.append("foto_kegiatan", fotoKegiatanFiles);

        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        axios.defaults.headers.common['Accept'] = `application/json`;
        await axios.post(`${process.env.REACT_APP_API_URL}/api/absensi/guru/store`, formData).then((res) => {
            setIsLoading(false);
            setIsPageUpdate(true);

            handleAbsensiGuruStoreClose();

            return Swal.fire({ title: "Success!", text: res.data.message, icon: "success" });
        }).catch((err) => {
            setIsLoading(false);

            if (err?.response?.data?.statusCode === 422) {
                return Swal.fire({ title: "Oops!", text:  err?.response?.data?.errors?.kelas_id || err?.response?.data?.errors?.jam_pembelajaran || err?.response?.data?.errors?.mata_pelajaran || err?.response?.data?.errors?.guru_pengajar_id || err?.response?.data?.errors?.keterangan || err?.response?.data?.errors?.foto_kegiatan, icon: "error" })
            } else if (err?.response?.data?.statusCode === 403 || err?.response?.data?.statusCode === 404 || err?.response?.data?.statusCode === 409) {
                return Swal.fire({ title: "Oops!", text: err?.response?.data?.message, icon: "error" });
            } else {
                return Swal.fire({title: "Oops!", text: "Something went wrong, please try again later.", icon: "error" });
            }
        })
        return 1;
    }
    // End of Absensi Guru Store


    // Absensi Guru Download
    const handleAbsensiGuruDownload = async () => {
        if (isLoading && !isKepalaSekolah(userData) && !isWaliKelas(userData, kelasData)) return 1;

        const regexTanggal = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[1-2][0-9]|3[0-1])$/;

        if (tanggalAwal === "" || tanggalAwal?.length === 0 || tanggalAwal === null || tanggalAwal === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silahkan masukkan tanggal awal.",
                icon: "error",
            });
        } else if (tanggalAwal && !regexTanggal.test(tanggalAwal)) {
            return Swal.fire({
                title: "Oops!",
                text: "Tanggal awal harus berisi tanggal yang valid.",
                icon: "error",
            });
        } else if (tanggalAkhir === "" || tanggalAkhir?.length === 0 || tanggalAkhir === null || tanggalAkhir === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silahkan masukkan tanggal akhir.",
                icon: "error",
            });
        } else if (tanggalAkhir && !regexTanggal.test(tanggalAkhir)) {
            return Swal.fire({
                title: "Oops!",
                text: "Tanggal akhir harus berisi tanggal yang valid.",
                icon: "error",
            });
        } else if (new Date(tanggalAkhir) < new Date(tanggalAwal)) {
            return Swal.fire({
                title: "Oops!",
                text: "Tanggal akhir tidak boleh kurang dari tanggal awal.",
                icon: "error",
            });
        }

        setIsLoading(true);

        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        axios.defaults.headers.common['Accept'] = `application/json`;
        await axios.get(`${process.env.REACT_APP_API_URL}/api/absensi/guru/download/${tanggalAwal}/${tanggalAkhir}/${kelasData?.id}`).then((res) => {
            setIsLoading(false);

            const fileUrl = `${process.env.REACT_APP_CDN_URL}/download/absensi-guru/${res.data.redirect}`;
            const fileName = fileUrl.split('/').pop();
            const link = document.createElement('a');
    
            link.href = fileUrl;
            link.download = fileName;
    
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }).catch((err) => {
            setIsLoading(false);

            if (err?.request?.status === 422) {
                return Swal.fire({ title: "Oops!", text:  err?.response?.data?.message, icon: "error" })
            } else if (err?.request?.status === 404) {
                return Swal.fire({ title: "Oops!", text:  err?.response?.data?.message, icon: "error" })
            } else {
                return Swal.fire({title: "Oops!", text: "Something went wrong, please try again later.", icon: "error" });
            }
        })
        return 1;
    }
    // End of Absensi Guru Download


    return (
        <section id="absensi-guru-show" className="absensi-guru-show">
            {/* SideBar */}
            <SideBar isActive="absensi-guru" />

            {/* NavigationBar */}
            <NavigationBar />

            <div className="body-wrapper">
                {!isPageLoading ? (
                    <div className="body-wrapper-inner">
                        <div className="card mb-4 absensi-guru-show-card">
                            <div className="card-body">
                                <div className="d-sm-flex d-block align-items-center justify-content-between mb-3">
                                    <div className="mb-3 mb-sm-0">
                                        <h5 className="card-title fw-semibold m-0 p-0">Absensi Guru {kelasData?.nama && `- ${kelasData?.nama}`}</h5>
                                    </div>
                                    <div className="d-flex align-items-center justify-content-center gap-2">
                                        <Form.Group className="w-100">
                                            <Form.Control type="date" placeholder="Search" defaultValue={dateToday} onChange={handleAbsensiGuruDateChange} />
                                        </Form.Group>
                                        {(isKepalaSekolah(userData) || isWaliKelas(userData, kelasData) || isPiket(userData)) && (
                                            <Button variant="outline-success" disabled={isLoading} onClick={handleAbsensiGuruStoreShow}>
                                                {isLoading ? <Spinner size="sm" /> : <PlusLg />}
                                            </Button>
                                        )}
                                    </div>
                                </div>
                                <Table striped bordered hover responsive className="m-0 p-0">
                                    <thead>
                                        <tr>
                                            <th>Hari / Tanggal</th>
                                            <th>Jam Pembelajaran</th>
                                            <th>Mata Pelajaran</th>
                                            <th>Guru Pengajar</th>
                                            <th>Keterangan</th>
                                            <th>Foto Kegiatan</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {absensiGuruData && absensiGuruData.length > 0 ? (
                                            absensiGuruData.map((item, index) => (
                                                <tr key={index}>
                                                    <td>{formatDateTime(item?.hari_tanggal)}</td>
                                                    <td>{item?.jam_pembelajaran}</td>
                                                    <td>{item?.mata_pelajaran}</td>
                                                    <td>{item?.guru_pengajar?.name}</td>
                                                    <td>{item?.keterangan}</td>
                                                    <td>
                                                        <div className="d-flex flex-column flex-md-row align-items-center justify-content-center gap-1">
                                                            <Link className="btn btn-outline-primary" to={`${process.env.REACT_APP_CDN_URL}/activity-photos/absensi-guru/${item?.foto_kegiatan}`} target="_blank">
                                                                <EyeFill />
                                                            </Link>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6" className="text-center">
                                                    {isLoading ? <Spinner size="sm" /> : "Tidak ada data absensi guru."}
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </Table>
                            </div>
                        </div>
                        {(isKepalaSekolah(userData) || isWaliKelas(userData, kelasData)) && (
                            <div className="card mb-4 absensi-guru-download-card">
                                <div className="card-body d-sm-flex d-block align-items-center justify-content-between">
                                    <div className="d-sm-flex d-block gap-md-3 align-items-center justify-content-center">
                                        <Form.Group className="mb-3 mb-md-0">
                                            {/* <Form.Label>Tanggal Awal</Form.Label> */}
                                            <Form.Control type="date" onChange={(e) => setTanggalAwal(e.target.value)} defaultValue={dateToday} />
                                        </Form.Group>
                                        <p className="m-0 p-0 fs-2 d-none d-md-block">-</p>
                                        <Form.Group className="mb-3 mb-md-0">
                                            {/* <Form.Label>Tanggal Akhir</Form.Label> */}
                                            <Form.Control type="date" onChange={(e) => setTanggalAkhir(e.target.value)} />
                                        </Form.Group>
                                    </div>
                                    <div>
                                        <Button variant="outline-success" className="w-100" disabled={isLoading} onClick={handleAbsensiGuruDownload}>
                                            {isLoading ? <Spinner size="sm" /> : <Download />}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="body-wrapper-inner">
                        <Placeholder animation="glow">
                            <Placeholder className="card mb-4 absensi-guru-show-card" style={{ width: "100%", height: "500px" }} />
                        </Placeholder>
                        {(isKepalaSekolah(userData) || isWaliKelas(userData, kelasData)) && (
                            <Placeholder animation="glow">
                                <Placeholder className="card mb-4 absensi-guru-show-card" style={{ width: "100%", height: "75px" }} />
                            </Placeholder>
                        )}
                    </div>
                )}
            </div>

            
            {/* Modal Absensi Guru Store */}
            <Modal show={absensiGuruStoreShow} onHide={handleAbsensiGuruStoreClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Absensi Guru - {kelasData?.nama}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group className="mb-3">
                        <Form.Label>Hari / Tanggal</Form.Label>
                        <Form.Control type="date" disabled defaultValue={dateToday} />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Jam Pembelajaran</Form.Label>
                        <Form.Select onChange={(e) => setJamPembelajaranValue(Number(e.target.value))}>
                            <option disabled selected>Select jam pembelajaran</option>
                            {Array.from({ length: 10 }, (_, index) => index + 1).filter((value) => !absensiGuruData.some((item) => item.jam_pembelajaran === value)).map((value) => (
                                <option key={value} value={value}>{value}</option>
                            ))}
                        </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Mata Pelajaran</Form.Label>
                        <Form.Control type="text" placeholder="Enter mata pelajaran" onChange={(e) => setMataPelajaranValue(e.target.value)} />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Guru Pengajar</Form.Label>
                        <Form.Select onChange={(e) => setGuruPengajarValue(e.target.value)}>
                            <option disabled selected>Select guru pengajar</option>
                            {guruData?.map((item, index) => (
                                <option key={index} value={item?.id}>{item?.name}</option>
                            ))}
                        </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Keterangan</Form.Label>
                        <Form.Select onChange={(e) => setKeteranganValue(e.target.value)}>
                            <option disabled selected>Select keterangan</option>
                            <option value="Masuk">Masuk</option>
                            <option value="Tidak masuk">Tidak masuk</option>
                        </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Foto Kegiatan</Form.Label>
                        <Form.Control type="file" accept=".jpeg, .jpg, .png" onChange={(e) => setFotoKegiatanFiles(e.target.files[0])} />
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleAbsensiGuruStoreClose}>
                        Close
                    </Button>
                    <Button variant="primary" disabled={isLoading} onClick={handleAbsensiGuruStore}>
                        {isLoading && <Spinner size="sm" className="me-1" />} Store
                    </Button>
                </Modal.Footer>
            </Modal>
            {/* End of Absensi Guru Store */}
        </section>
    )
}

export default PageAbsensiGuruShow