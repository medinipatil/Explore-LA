const express = require("express");
const http = require("http");
const cors = require("cors");
const {Server} = require("socket.io");

const pool = require("./config/db");

const app = express();
const routeRoutes = require("./routes/routeRoutes");

app.use(
    cors({
        origin: "http://localhost:5173",
    }) 
);
app.use(express.json());
app.use("/api/routes", routeRoutes);
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"],
    }
});
io.on("connection", (socket) => {
    console.log("User connected: ", socket.id);
    socket.on("location-update", async (data)=>{
        try{
            const {userId, latitude, longitude} = data;
            console.log("Location received:",{
                userId,
                latitude,
                longitude
            });
            await pool.query(
                `INSERT INTO route_points
                (user_id, latitude, longitude, location)
                VALUES (
                    $1, 
                    $2, 
                    $3,
                    ST_SetSRID(
                        ST_MakePoint($3, $2), 
                        4326 
                    )
                )`,
                [userId, latitude, longitude]
            );
            io.emit("location-update", {
                userId,
                latitude,
                longitude
            });
        } catch (error) {
            console.error("Error saving location:", error);
        }
    });
    socket.on("disconnect", () => {
        console.log("User disconnected: ", socket.id);
    });
});

app.get("/" , (req, res) => {
    res.send("Explore LA Backend is running ");
});

server.listen(5000, () => {
    console.log("Server running on http://localhost:5000");
});

