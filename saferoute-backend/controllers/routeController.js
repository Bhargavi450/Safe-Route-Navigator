const pool = require('../config/db');

exports.getSafetyScore = async (req, res, next) => {
  try {
    const { origin, destination, routeCoords } = req.body;
    
    // Naive mock scoring
    let dangerCount = 0;
    if (routeCoords && routeCoords.length > 0) {
      dangerCount = Math.floor(Math.random() * 5);
    }
    
    const safetyScore = 100 - (dangerCount * 10);

    res.status(200).json({ origin, destination, safety_score: Math.max(safetyScore, 0) });
  } catch (error) {
    next(error);
  }
};

exports.getDangerZones = async (req, res, next) => {
  try {
    const [reports] = await pool.query('SELECT latitude, longitude, severity FROM danger_reports WHERE verified = TRUE');
    res.status(200).json(reports);
  } catch (error) {
    next(error);
  }
};

exports.getSafePath = async (req, res, next) => {
  try {
    const { origin, destination } = req.query;
    // In a real application, we would call Google Maps API here
    
    res.status(200).json({
      safest_path: { summary: "Avoids danger zones", duration: "15 mins", route_type: "safest" },
      shortest_path: { summary: "Direct route", duration: "12 mins", route_type: "shortest" }
    });
  } catch (error) {
    next(error);
  }
};
