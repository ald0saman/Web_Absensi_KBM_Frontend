import './Sign_In.style.css';

// Assets
import Logo from "../../../Assets/logo-smk-marisa.png"

// React Bootstrap
import { Container, Form, Button, InputGroup, Spinner } from 'react-bootstrap';

// React
import { useState } from 'react';

// Sweet Alert
import Swal from "sweetalert2";

// Axios
import axios from 'axios';

// React Router Dom
import { useNavigate } from 'react-router-dom';

// React Bootstrap Icons
import { EyeFill, EyeSlashFill } from 'react-bootstrap-icons';

const PageUserSignIn = () => {
    const navigate = useNavigate();

    const [isLoading, setIsLoading] = useState(false);

    const [usernameValue, setUsernameValue] = useState("");
    const [passwordValue, setPasswordValue] = useState("");

    const [passwordShow, setPasswordShow] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const regexUsername = /^[a-z0-9._]+$/;
        const regexPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

        if (usernameValue === "" || usernameValue.length === 0 || usernameValue === null || usernameValue === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan masukkan username.",
                icon: "error",
                showCancelButton: false,
                confirmButtonText: "Oke",
            });
        } else if (usernameValue && !regexUsername.test(usernameValue)) {
            return Swal.fire({
                title: "Oops!",
                text: "Nama pengguna hanya boleh menggunakan huruf kecil, angka, titik, dan garis bawah.",
                icon: "error",
            });
        } else if (passwordValue === "" || passwordValue.length === 0 || passwordValue === null || passwordValue === undefined) {
            return Swal.fire({
                title: "Oops!",
                text: "Silakan masukkan password.",
                icon: "error",
                showCancelButton: false,
                confirmButtonText: "Oke",
            });
        } else if (passwordValue && !regexPassword.test(passwordValue)) {
            return Swal.fire({
                title: "Oops!",
                text: "Kata sandi minimal harus memiliki 8 karakter, terdiri dari huruf besar, huruf kecil, angka, dan simbol.",
                icon: "error",
            });
        }

        setIsLoading(true);

        const formData = new FormData();
        formData.append("username", usernameValue);
        formData.append("password", passwordValue);

        axios.defaults.headers.common['Accept'] = 'application/json';
        await axios.post(`${process.env.REACT_APP_API_URL}/api/user/sign_in`, formData).then((res) => {
            setIsLoading(false);

            localStorage.setItem("accessToken", res.data.accessToken);
            localStorage.setItem("usersData", JSON.stringify(res.data.data));

            return navigate("/dashboard");
        }).catch((err) => {
            setIsLoading(false);

            if (err?.response?.data.statusCode === 422) {
                return Swal.fire({
                    title: "Oops!",
                    text: err?.response?.data.errors.username || err?.response?.data.errors.password,
                    icon: "error",
                });
            } else if (err?.response?.data.statusCode === 401) {
                return Swal.fire({
                    title: "Oops!",
                    text: err?.response?.data.message,
                    icon: "error",
                });
            } else {
                return Swal.fire({
                    title: "Oops!",
                    text: "Something went wrong, please try again later.",
                    icon: "error",
                });
            }
        })
        return 1;
    }

    return (
        <section id="sign_in" className="sign_in">
            <Container>
                <div className="card">
                    <div className="card-body">
                        <img src={Logo} alt="SMK NEGERI 1 MARISA" />
                        <p>Absensi Kegiatan Belajar Mengajar</p>

                        <Form method="POST" onSubmit={handleSubmit}>
                            <Form.Group className="mb-3" controlId="formGroupEmail">
                                <Form.Label>Username</Form.Label>
                                <Form.Control type="text" onChange={(e) => setUsernameValue(e.target.value)} />
                            </Form.Group>

                            <Form.Group className="mb-3" controlId="formGroupPassword">
                                <Form.Label>Password</Form.Label>
                                <InputGroup>
                                    <Form.Control type={passwordShow ? "text" : "password"} onChange={(e) => setPasswordValue(e.target.value)} />
                                    <InputGroup.Text onClick={(e) => setPasswordShow(!passwordShow)} style={{ cursor: "pointer" }}>
                                        {passwordShow ? <EyeFill /> : <EyeSlashFill />}
                                    </InputGroup.Text>
                                </InputGroup>
                            </Form.Group>

                            <Button type="submit" disabled={isLoading}>
                                {isLoading && <Spinner size="sm" className="me-1" />} Sign In
                            </Button>
                        </Form>
                    </div>
                </div>
            </Container>
        </section>
    )
}

export default PageUserSignIn