const express = require("express");
const router = express.Router();
const pool = require("../config/db");

router.get("/:userId",async(req,res) => {
    try{
        const {userId} = req.params;
        const result = await pool.query(
            `SELECT latitude, longitude, recorded_at FROM route_points WHERE user_id = $1 ORDER BY recorded_at ASC`,
            [userId]
        );
        res.json(result.rows);

    } catch (error){
        console.error(error);
        res.status(500).json({
            error: "Failed to retrieve route points",
        });
    }
});

module.exports = router;