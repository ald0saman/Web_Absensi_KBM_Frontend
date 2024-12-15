export const isKepalaSekolah = (users) => {
    if (users["level"] === "Kepala Sekolah") return true;
    else return false;
}

export const isKepalaProgramKeahlian = (users, programKeahlian) => {
    let programKeahlianUsersId = null;

    if (programKeahlian?.users) programKeahlianUsersId = programKeahlian?.users.id;
    else programKeahlianUsersId = programKeahlian?.users_id;

    if (users["level"] === "Kepala Program Keahlian" && programKeahlianUsersId === users["id"]) return true;
    else return false;
}

export const isWaliKelas = (users, kelas) => {
    let kelasUsersId = null;

    if (kelas?.users) kelasUsersId = kelas?.users.id;
    else kelasUsersId = kelas?.users_id;

    if (users["level"] === "Wali Kelas" && kelasUsersId === users["id"]) return true;
    else return false;
}

export const isGuru = (users) => {
    if (users["level"] === "Guru") return true;
    else return false;
}

export const isPiket = (users) => {
    if (users?.["isPiket"] === true) return true;
    else return false;
}
