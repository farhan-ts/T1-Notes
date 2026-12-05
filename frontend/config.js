// Where the backend lives.
// On your own laptop -> the local backend. Anywhere else -> the EC2 server.
const isLocal =
  location.hostname === "localhost" || location.hostname === "127.0.0.1";

const API_URL = isLocal ? "http://localhost:8000" : "http://3.80.116.77:8000";
