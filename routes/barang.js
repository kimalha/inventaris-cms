const express = require("express");
const router = express.Router();
const controller = require("../controllers/barangcontrollers");


router.get("/", controller.getAllBarang);

router.post("/", controller.addBarang);


router.put("/:id", controller.updateBarang);


router.delete("/:id", controller.deleteBarang);

module.exports = router;
