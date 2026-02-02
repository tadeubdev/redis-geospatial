
const express = require("express");
const path = require("path");
const redis = require("redis");
const client = redis.createClient();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

client.connect();
client.on("error", (err) => console.log("Redis Client Error", err));

async function seedDriversNextToLocation(lng, lat) {
  // Generate a random number of drivers (5-10) near the given location
  const total = Math.floor(Math.random() * 6) + 5;
  const drivers = [];
  for (let i = 0; i < total; i++) {
    // 2 a 5 km radius
    const radius = Math.random() * 3 + 2;
    const angle = Math.random() * 2 * Math.PI;
    const randomLng = lng + (radius / 111) * Math.cos(angle); // Approx conversion km to degrees
    const randomLat = lat + (radius / 111) * Math.sin(angle);
    drivers.push({
      longitude: randomLng,
      latitude: randomLat,
      member: 'Driver_' + Math.floor(Math.random() * 10000),
    });
  }
  console.log({ drivers });
  await client.geoAdd("drivers", drivers);
}

const DEFAULT_RADIUS = 10; // distance
let driversGeneratedForLocation = {};

app.use("/static", express.static(path.join(__dirname, "views")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});

app.get("/api/drivers", async (req, res) => {
  const latitude = parseFloat(req.query.lat);
  const longitude = parseFloat(req.query.lng);
  const radius = parseFloat(req.query.dist) || DEFAULT_RADIUS;
  if (isNaN(latitude) || isNaN(longitude)) {
    console.log("Invalid latitude or longitude:", req.query.lat, req.query.lng);
    return res.json({ drivers: [] });
  }
  try {
    if (!driversGeneratedForLocation[`${latitude},${longitude}`]) {
      console.log("Seeding new drivers for location:", latitude, longitude);
      await client.del("drivers");
      driversGeneratedForLocation[`${latitude},${longitude}`] = true;
      await seedDriversNextToLocation(longitude, latitude);
    }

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
    console.error("Error fetching drivers:", e);
    res.json({ drivers: [] });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, async () => {
  client.on("connect", async () => {
    console.log("Conectado ao Redis");
    await client.del("drivers");
  });
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
