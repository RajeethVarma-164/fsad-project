const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");
const db = require("./db");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.post("/api/bookings", (req, res) => {
  const {
    customer_name,
    email,
    phone,
    booking_type,
    destination,
    package_name,
    travel_date,
    persons,
    price
  } = req.body;

  const sql = `
    INSERT INTO bookings
    (customer_name, email, phone, booking_type, destination, package_name, travel_date, persons, price)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      customer_name,
      email,
      phone,
      booking_type,
      destination || null,
      package_name || null,
      travel_date,
      persons || 1,
      price || 0
    ],
    (err) => {
      if (err) {
        console.error("Booking insert error:", err);
        return res.status(500).json({ message: "Failed to save booking" });
      }

      res.status(201).json({ message: "Booking saved successfully" });
    }
  );
});

app.get("/api/bookings", (req, res) => {
  const sql = "SELECT * FROM bookings ORDER BY created_at DESC";

  db.query(sql, (err, results) => {
    if (err) {
      console.error("Fetch bookings error:", err);
      return res.status(500).json({ message: "Failed to fetch bookings" });
    }

    res.json(results);
  });
});

app.delete("/api/bookings", (req, res) => {
  db.query("DELETE FROM bookings", (err) => {
    if (err) {
      console.error("Delete bookings error:", err);
      return res.status(500).json({ message: "Failed to clear booking history" });
    }

    res.json({ message: "Booking history cleared successfully" });
  });
});

app.post("/api/contact", (req, res) => {
  const { name, email, subject, message } = req.body;

  const sql = `
    INSERT INTO contacts (name, email, subject, message)
    VALUES (?, ?, ?, ?)
  `;

  db.query(sql, [name, email, subject, message], (err) => {
    if (err) {
      console.error("Contact insert error:", err);
      return res.status(500).json({ message: "Failed to send message" });
    }

    res.status(201).json({ message: "Message sent successfully" });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
