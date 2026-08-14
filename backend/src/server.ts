import http from "http"
import app from "./app";

const server = http.createServer(app)

const PORT = 9000;

server.listen(PORT, () => { 
    console.log(`Server is running on port: ${PORT}`)
    console.log ("Press Ctrl+C to exit server")
})

server.on("error", (err) => {
    console.error(err)
    console.error("Server Error:", err.message)
    process.exit(1)
 })