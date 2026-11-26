const express = require("express");
const cors = require("cors");

const app = express();

app.set("query parser", "extended");

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

const productRoutes = require("./routes/productRoutes");

app.use("/products", productRoutes);

app.get("/health", (req, res) => {
    return res.status(200).json({
        status: "ok"
    });
});

const errorHandler = require("./middlewares/errorHandler");

app.use(errorHandler);

module.exports = app;