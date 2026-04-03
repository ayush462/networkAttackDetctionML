const express = require("express");
const { exec } = require("child_process");

const router = express.Router();

router.get("/analyze", (req, res) => {
  exec("python ../python_engine/main.py", (err, stdout) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(JSON.parse(stdout));
  });
});

module.exports = router;
