import "./NavigationBar.style.css";

// React
import { useEffect, useState } from "react";

// React Bootstrap Icons
import { List } from "react-bootstrap-icons";

const NavigationBar = () => {
    const [usersData, setUsersData] = useState([]);
    
    useEffect(() => {
        setUsersData(JSON.parse(localStorage.getItem("usersData")));
    }, []);

    const toggleSideBar = () => {
        const sidebar = document.querySelector(".sidebar");
        sidebar.classList.toggle("active");
        return 1;
    }

    return (
        <header className="app-header">
            <nav className="navbar">
                <div className="navbar-close-button" onClick={toggleSideBar}>
                    <List size={30} />
                </div>
                <div className="navbar-user ms-auto">
                    <h6>{usersData?.name}</h6>
                    <img src={`${process.env.REACT_APP_API_URL}/storage/User_Profile.png`} alt={usersData?.name} className="rounded-circle" />
                </div>
            </nav>
        </header>
    )
}

export default NavigationBar