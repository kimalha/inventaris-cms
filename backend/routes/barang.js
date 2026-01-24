const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const controller = require("../controllers/barangcontrollers");

// =======================
// ROUTE BARANG (ROLE BASED)
// =======================

router.get("/", authMiddleware, controller.getAllBarang);

router.post(
    "/",
    authMiddleware,
    roleMiddleware("admin"),
    controller.addBarang
);

router.put(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    controller.updateBarang
);

router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    controller.deleteBarang
);

module.exports = router;
