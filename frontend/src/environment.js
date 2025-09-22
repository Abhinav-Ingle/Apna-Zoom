let IS_PROD = true;
const server = IS_PROD ?
    "https://apnacollegebackend.onrender.com" :

    "http://localhost:8000"

// export const API_URL = "http://localhost:8000/api/v1";
// export const API_URL = "http://10.72.51.169:8000/api/v1";
// export const API_URL = "http://192.168.137.1:8000/api/v1";

export const API_URL = "http://10.189.126.169:8000/api/v1";

export default server;