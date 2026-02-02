
const express = require("express");
const path = require("path");
const redis = require("redis");
const client = redis.createClient();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

client.on("error", (err) => console.log("Redis Client Error", err));

// Adiciona os motoristas fixos ao Redis
async function seedDrivers() {
  await client.connect();
  await client.del("drivers");
  await client.geoAdd("drivers", [
    { longitude: -40.122571, latitude: -20.18839, member: "DriverA" },
    { longitude: -40.122550, latitude: -20.213508, member: "DriverB" },
    { longitude: -40.122100, latitude: -20.122195, member: "DriverC" },
  ]);
}

seedDrivers();

const DEFAULT_RADIUS = 10; // distance

app.use("/static", express.static(path.join(__dirname, "views")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});

app.get("/api/drivers", async (req, res) => {
  const latitude = parseFloat(req.query.lat);
  const longitude = parseFloat(req.query.lng);
  const radius = parseFloat(req.query.dist) || DEFAULT_RADIUS;
  if (isNaN(latitude) || isNaN(longitude)) {
    return res.json({ drivers: [] });
  }
    try {
      const results = await client.geoSearchWith('drivers', { longitude, latitude }, {
        radius: radius,
        unit: "km",
      }, [
        'WITHHASH',  // Include raw geohash in results
        'WITHCOORD',  // Include coordinates in results
        'WITHDIST'    // Include distance from center in results
      ], {
        SORT: 'ASC',   // Sort by nearest first
        COUNT: 5,       // Limit to 5 results
      });
    const drivers = results.map(r => ({
      member: r.member,
      distance: parseFloat(r.distance),
      longitude: parseFloat(r.coordinates.longitude),
      latitude: parseFloat(r.coordinates.latitude),
    }));
    res.json({ drivers });
  } catch (e) {
    res.json({ drivers: [] });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
